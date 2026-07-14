from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class HCPBase(BaseModel):
    name: str
    specialty: Optional[str] = None
    contact_email: Optional[str] = None

class HCPCreate(HCPBase):
    pass

class HCP(HCPBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class InteractionBase(BaseModel):
    hcp_name: str
    interaction_type: str
    date: str
    time: str
    attendees: List[str] = []
    topics_discussed: str
    materials_shared: List[str] = []
    samples_distributed: List[str] = []
    sentiment: str
    outcomes: str
    follow_up_actions: List[str] = []

class InteractionCreate(InteractionBase):
    pass

class Interaction(InteractionBase):
    id: int
    ai_generated_summary: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    extracted_data: Optional[dict] = None
    success: bool
