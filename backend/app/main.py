from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.responses import StreamingResponse, FileResponse
from sqlmodel import Session, select, in_
from sqlalchemy.orm import selectinload
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import os
import json
import shutil
import logging
import uuid
import asyncio
import time
import io
import pandas as pd
import re
import traceback

from .database import engine, create_db_and_tables, get_session
from .models import User, Invoice, AccountingEntry, SupplierPattern, ExtractedData
from .services.ocr_service import process_invoice_with_gemini, suggest_accounting_entries
from .services import auth_service

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def safe_float(val):
    if val is None: return 0.0
    if isinstance(val, (int, float)): return float(val)
    try:
        s = str(val).upper().replace('TND', '').replace('DT', '').replace(' ', '').strip()
        if ',' in s and '.' not in s:
            s = s.replace(',', '.')
        s = re.sub(r'[^\d.,-]', '', s)
        
        if ',' in s and '.' in s:
            if s.find(',') > s.find('.'):
                s = s.replace('.', '').replace(',', '.')
            else:
                s = s.replace(',', '')
        elif ',' in s:
            s = s.replace(',', '.')
            
        return float(s)
    except Exception as e:
        logger.warning(f"Failed to parse float from {val}: {e}")
        return 0.0

app = FastAPI(title="SnapCompta API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

@app.get("/")
def read_root():
    return {"message": "Welcome to SnapCompta API"}

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str

async def get_current_user(token: str = Depends(oauth2_scheme), session: Session = Depends(get_session)):
    payload = auth_service.decode_access_token(token)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    email: str = payload.get("sub")
    if email is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = session.exec(select(User).where(User.email == email)).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@app.post("/auth/signup", response_model=Token)
def signup(user_data: UserCreate, session: Session = Depends(get_session)):
    existing_user = session.exec(select(User).where(User.email == user_data.email)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = auth_service.get_password_hash(user_data.password)
    new_user = User(email=user_data.email, hashed_password=hashed_pw, full_name=user_data.full_name)
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    
    access_token = auth_service.create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == form_data.username)).first()
    if not user or not auth_service.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = auth_service.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/invoices", response_model=List[Invoice])
def get_invoices(session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    invoices = session.exec(
        select(Invoice)
        .where(Invoice.owner_id == current_user.id)
        .options(selectinload(Invoice.extracted_data))
    ).all()
    return invoices

@app.get("/invoices/{invoice_id}", response_model=Invoice)
def get_invoice(invoice_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    invoice = session.exec(
        select(Invoice)
        .where(Invoice.id == invoice_id)
        .where(Invoice.owner_id == current_user.id)
        .options(selectinload(Invoice.extracted_data))
    ).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice

@app.post("/upload")
async def upload_invoice(
    file: UploadFile = File(...), 
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    temp_dir = os.path.join("uploads", "temp")
    if not os.path.exists(temp_dir):
        os.makedirs(temp_dir)
    
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    temp_path = os.path.join(temp_dir, unique_filename)
    
    with open(temp_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    invoice = Invoice(
        pdf_path=temp_path, 
        original_filename=file.filename,
        owner_id=current_user.id,
        status="processing"
    )
    session.add(invoice)
    session.commit()
    session.refresh(invoice)
    
    try:
        start_time = time.time()
        logger.info(f"Starting AI extraction for {file.filename}...")
        
        parsed_data = await asyncio.to_thread(process_invoice_with_gemini, temp_path)
        
        logger.info(f"AI extraction completed in {time.time() - start_time:.2f} seconds")
        
        if not isinstance(parsed_data, dict):
            logger.warning(f"AI returned unexpected type {type(parsed_data)}, forcing fallback.")
            parsed_data = {}
        
        ht = safe_float(parsed_data.get("ht_amount", parsed_data.get("ht", 0)))
        vat = safe_float(parsed_data.get("vat_amount", parsed_data.get("vat", 0)))
        total = safe_float(parsed_data.get("total_amount", parsed_data.get("total", 0)))
        
        if ht == 0 and total > 0 and vat == 0:
            ht = total

        extracted = ExtractedData(
            invoice_id=invoice.id,
            ht_amount=ht,
            vat_amount=vat,
            total_amount=total,
            confidence_score=0.95,
            extracted_json=json.dumps(parsed_data)
        )
        session.add(extracted)
        
        entries_data = suggest_accounting_entries(parsed_data)
        for entry_item in entries_data:
            entry = AccountingEntry(
                invoice_id=invoice.id,
                account_code=entry_item["account_code"],
                account_label=entry_item["account_label"],
                debit=entry_item["debit"],
                credit=entry_item["credit"],
                journal="ACHATS"
            )
            session.add(entry)
        
        CATEGORIES = ["ACHATS", "AMORTISSEMENT", "BANQUE", "DECLARATION MENSUELLE", "JURIDIQUE", "LEASING", "RH", "VENTE"]
        category = parsed_data.get("category", "ACHATS").upper()
        if category not in CATEGORIES:
            category = "ACHATS"
        
        now = datetime.utcnow()
        final_dir = os.path.join("uploads", category, str(now.year), f"{now.month:02d}")
        if not os.path.exists(final_dir):
            os.makedirs(final_dir)
        
        final_filename = f"{datetime.utcnow().strftime('%H%M%S')}_{file.filename}"
        final_path = os.path.join(final_dir, final_filename)
        
        shutil.move(temp_path, final_path)
        
        invoice.supplier_name = parsed_data.get("supplier_name", "Unknown")
        invoice.tax_id = parsed_data.get("tax_id")
        invoice.invoice_no = parsed_data.get("invoice_no")
        invoice.category = category
        invoice.pdf_path = final_path
        invoice.status = "processed"
        
        inv_date_str = parsed_data.get("date")
        if inv_date_str:
            try:
                if "-" in inv_date_str:
                    invoice.invoice_date = datetime.strptime(inv_date_str[:10], "%Y-%m-%d")
                elif "/" in inv_date_str:
                    invoice.invoice_date = datetime.strptime(inv_date_str, "%d/%m/%Y")
            except Exception as e:
                logger.warning(f"Could not parse date {inv_date_str}: {e}")
        
        session.add(invoice)
        session.commit()
        session.refresh(invoice)
        
        final_invoice = session.exec(
            select(Invoice)
            .where(Invoice.id == invoice.id)
            .options(selectinload(Invoice.extracted_data))
        ).first()
        
        logger.info(f"Invoice {invoice.id} processed successfully. Return data prepared.")
        return final_invoice
        
    except Exception as e:
        if os.path.exists(temp_path):
            os.remove(temp_path)
            
        invoice.status = "error"
        session.add(invoice)
        session.commit()
        logger.error(f"CRITICAL ERROR during upload: {e}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/invoices/{invoice_id}/export")
def export_invoice_excel(invoice_id: int, session: Session = Depends(get_session)):
    invoice = session.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    
    statement = select(AccountingEntry).where(AccountingEntry.invoice_id == invoice_id)
    entries = session.exec(statement).all()
    
    if not entries:
        raise HTTPException(status_code=404, detail="No entries found for this invoice")
    
    data = []
    for entry in entries:
        data.append({
            "Date": invoice.invoice_date.strftime("%Y-%m-%d") if invoice.invoice_date else datetime.utcnow().strftime("%Y-%m-%d"),
            "Journal": entry.journal,
            "Compte": entry.account_code,
            "Libellé": entry.account_label,
            "Débit": entry.debit,
            "Crédit": entry.credit
        })
    
    df = pd.DataFrame(data)
    
    output = io.BytesIO()
    try:
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Ecritures')
    except Exception as e:
        logger.error(f"Excel generation error: {e}")
        raise HTTPException(status_code=500, detail="Error generating Excel file")
    
    output.seek(0)
    
    filename_supplier = (invoice.supplier_name or "Invoice").replace(" ", "_").replace("/", "-")
    timestamp = datetime.utcnow().strftime("%H%M%S")
    filename = f"Export_SnapCompta_ID{invoice_id}_{filename_supplier}_{timestamp}.xlsx"
    
    logger.info(f"Exporting Excel for invoice {invoice_id} to file {filename}")
    
    headers = {
        'Content-Disposition': f'attachment; filename="{filename}"'
    }
    
    return StreamingResponse(output, headers=headers, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

@app.get("/invoices/{invoice_id}/pdf")
def get_invoice_pdf(invoice_id: int, session: Session = Depends(get_session)):
    invoice = session.get(Invoice, invoice_id)
    if not invoice or not invoice.pdf_path:
        raise HTTPException(status_code=404, detail="Invoice PDF not found")
    
    if not os.path.exists(invoice.pdf_path):
        raise HTTPException(status_code=404, detail="File missing on server")
        
    return FileResponse(invoice.pdf_path, filename=os.path.basename(invoice.pdf_path))

@app.get("/invoices/export_all/excel")
def export_all_invoices_excel(session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    invoices = session.exec(select(Invoice).where(Invoice.owner_id == current_user.id)).all()
    if not invoices:
        raise HTTPException(status_code=404, detail="No invoices found to export")
    
    invoice_ids = [inv.id for inv in invoices]
    
    statement = select(AccountingEntry).where(AccountingEntry.invoice_id.in_(invoice_ids))
    entries = session.exec(statement).all()
    
    if not entries:
        raise HTTPException(status_code=404, detail="No accounting entries found to export")
    
    invoice_date_map = {inv.id: inv.invoice_date.strftime("%Y-%m-%d") if inv.invoice_date else datetime.utcnow().strftime("%Y-%m-%d") for inv in invoices}
    
    data = []
    for entry in entries:
        data.append({
            "Date": invoice_date_map.get(entry.invoice_id, datetime.utcnow().strftime("%Y-%m-%d")),
            "Journal": entry.journal,
            "Compte": entry.account_code,
            "Libellé": entry.account_label,
            "Débit": entry.debit,
            "Crédit": entry.credit
        })
    
    df = pd.DataFrame(data)
    output = io.BytesIO()
    try:
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='All_Ecritures')
    except Exception as e:
        logger.error(f"Global Excel generation error: {e}")
        raise HTTPException(status_code=500, detail="Error generating global Excel file")
    
    output.seek(0)
    
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"Export_All_SnapCompta_{timestamp}.xlsx"
    
    headers = {
        'Content-Disposition': f'attachment; filename="{filename}"'
    }
    
    return StreamingResponse(output, headers=headers, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
