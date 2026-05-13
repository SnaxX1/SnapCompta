import os
from google import genai
from google.genai import types
from pypdf import PdfReader
from PIL import Image
import json
import logging
from datetime import datetime
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
MODEL_ID = "gemini-flash-latest"

def process_invoice_with_gemini(file_path: str) -> dict:
    try:
        with open(file_path, "rb") as f:
            file_data = f.read()
    except Exception as e:
        logger.error(f"Error reading file {file_path}: {e}")
        return get_fallback_data(str(e))
    
    if not file_data:
        logger.warning(f"File {file_path} is empty.")
        return get_fallback_data("File is empty")

    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        mime_type = "application/pdf"
    elif ext in [".jpg", ".jpeg"]:
        mime_type = "image/jpeg"
    elif ext == ".png":
        mime_type = "image/png"
    elif ext == ".xlsx":
        mime_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        mime_type = "application/octet-stream"
    
    prompt = """
    Analyze this document (Tunisian invoice/bank statement) and return JSON:
    - supplier_name: e.g., BIAT, STEG, etc.
    - date: YYYY-MM-DD
    - invoice_no: reference number or statement ID.
    - tax_id: Matricule Fiscal or MF.
    - description: purpose of payment.
    - ht_amount: net amount (HT or Net).
    - vat_amount: taxes (TVA).
    - total_amount: final total (TTC or Total).
    - category: Choose best from [ACHATS, AMORTISSEMENT, BANQUE, DECLARATION MENSUELLE, JURIDIQUE, LEASING, RH, VENTE].
    
    IMPORTANT: Return every field. Use 0.0 for missing amounts.
    """

    try:
        logger.info(f"Sending {file_path} to Gemini 1.5 Flash (New SDK)...")
        
        response = client.models.generate_content(
            model=MODEL_ID,
            contents=[
                prompt,
                types.Part.from_bytes(data=file_data, mime_type=mime_type)
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )
        
        if not response or not response.text:
            raise ValueError("Empty response from Gemini")

        try:
            data = json.loads(response.text)
            
            if isinstance(data, list):
                logger.warning("Gemini returned a list, taking the first element.")
                data = data[0] if len(data) > 0 else get_fallback_data("Empty list returned")
            
            logger.info(f"Successfully parsed JSON: {data}")
            return data
            
        except json.JSONDecodeError as e:
            logger.error(f"JSON Decode Error: {e}. Raw text: {response.text}")
            return get_fallback_data(f"Invalid JSON: {str(e)}")

    except Exception as e:
        logger.error(f"Gemini API Error: {str(e)}")
        return get_fallback_data(str(e))

def get_fallback_data(error_msg: str = None) -> dict:
    logger.warning(f"Using fallback data. Reason: {error_msg}")
    
    display_error = "Manual entry required"
    if error_msg:
        if "429" in error_msg:
            display_error = "Gemini API Rate Limit Exceeded (429). Please try again later."
        elif "RESOURCE_EXHAUSTED" in error_msg:
            display_error = "Gemini API Quota Exhausted. Check your billing/usage."
        else:
            display_error = f"Extraction Failed: {error_msg[:100]}"

    return {
        "supplier_name": "Extraction Failed",
        "date": datetime.utcnow().strftime("%Y-%m-%d"),
        "invoice_no": "N/A",
        "tax_id": "Not found",
        "description": display_error,
        "total_amount": 0.0,
        "ht_amount": 0.0,
        "vat_amount": 0.0,
        "category": "ACHATS"
    }


def suggest_accounting_entries(parsed_data: dict, supplier_pattern: dict = None) -> list:
    from ..main import safe_float

    entries = []
    total = safe_float(parsed_data.get("total_amount", 0))
    ht = safe_float(parsed_data.get("ht_amount", 0))
    vat = safe_float(parsed_data.get("vat_amount", 0))
    stamp = safe_float(parsed_data.get("tax_stamp", 0))
    supplier = str(parsed_data.get("supplier_name", "Inconnu"))
    
    supplier_account = supplier_pattern.get("suggested_account") if supplier_pattern else "401000"
    entries.append({
        "account_code": supplier_account,
        "account_label": f"Fournisseur {supplier}",
        "credit": total,
        "debit": 0
    })
    
    if vat > 0:
        entries.append({
            "account_code": "436600",
            "account_label": "TVA Déductible",
            "debit": vat,
            "credit": 0
        })

    if stamp > 0:
        entries.append({
            "account_code": "665400",
            "account_label": "Timbre Fiscal",
            "debit": stamp,
            "credit": 0
        })
    
    expense_account = "606000"
    if "telecom" in supplier.lower() or "ooredoo" in supplier.lower() or "orange" in supplier.lower():
        expense_account = "626100"
    
    entries.append({
        "account_code": expense_account,
        "account_label": parsed_data.get("description", "Achat"),
        "debit": ht,
        "credit": 0
    })
    
    return entries
