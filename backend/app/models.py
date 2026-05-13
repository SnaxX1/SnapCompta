from datetime import datetime
from typing import List, Optional
from sqlmodel import Field, Relationship, SQLModel, create_engine

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    full_name: Optional[str] = None
    hashed_password: str
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    invoices: List["Invoice"] = Relationship(back_populates="owner")

class Invoice(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    owner_id: Optional[int] = Field(default=None, foreign_key="user.id")
    supplier_name: Optional[str] = None
    tax_id: Optional[str] = None
    invoice_no: Optional[str] = None
    original_filename: Optional[str] = None
    invoice_date: Optional[datetime] = None
    pdf_path: str
    status: str = "pending"
    category: Optional[str] = "ACHATS"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    owner: Optional[User] = Relationship(back_populates="invoices")
    extracted_data: "ExtractedData" = Relationship(back_populates="invoice")
    entries: List["AccountingEntry"] = Relationship(back_populates="invoice")

class ExtractedData(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    invoice_id: int = Field(foreign_key="invoice.id")
    ht_amount: Optional[float] = 0.0
    vat_amount: Optional[float] = 0.0
    total_amount: Optional[float] = 0.0
    confidence_score: float = 0.0
    extracted_json: str
    
    invoice: Invoice = Relationship(back_populates="extracted_data")

class AccountingEntry(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    invoice_id: int = Field(foreign_key="invoice.id")
    account_code: str
    account_label: str
    debit: float = 0.0
    credit: float = 0.0
    journal: str = "ACHATS"
    validated: bool = False
    
    invoice: Invoice = Relationship(back_populates="entries")

class SupplierPattern(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    supplier_name: str = Field(index=True)
    suggested_account: str
    confidence: float
    usage_count: int = 1

class Correction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    invoice_id: int = Field(foreign_key="invoice.id")
    old_account: str
    new_account: str
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
