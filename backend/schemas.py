from pydantic import BaseModel
from typing import Optional


class PersonSummary(BaseModel):
    name: Optional[str] = None
    height: Optional[str] = None
    weight: Optional[str] = None
    work: Optional[str] = None
    education: Optional[str] = None


class SummaryResponse(BaseModel):
    success: bool
    data: Optional[PersonSummary] = None
    error: Optional[str] = None
