from sqlalchemy import Column, Integer, String, Text, DateTime, Float
from datetime import datetime
from database import Base

class HCP(Base):
    __tablename__ = "hcps"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True)
    specialty = Column(String(255))
    contact_email = Column(String(255))
    created_at = Column(DateTime, default=datetime.utcnow)

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String(255), index=True)
    interaction_type = Column(String(50))
    date = Column(String(10))
    time = Column(String(10))
    attendees = Column(Text)  # JSON string
    topics_discussed = Column(Text)
    materials_shared = Column(Text)  # JSON string
    samples_distributed = Column(Text)  # JSON string
    sentiment = Column(String(20))
    outcomes = Column(Text)
    follow_up_actions = Column(Text)  # JSON string
    ai_generated_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    user_message = Column(Text)
    assistant_response = Column(Text)
    interaction_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
