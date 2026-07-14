from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import json
from datetime import datetime

from database import engine, get_db, Base
from models import Interaction as InteractionModel, Message as MessageModel
from schemas import InteractionCreate, Interaction, ChatRequest, ChatResponse
from groq_agent import groq_agent
from config import CORS_ORIGINS

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="HCP Interaction Logger API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "message": "HCP Interaction Logger API",
        "version": "1.0.0",
        "status": "running"
    }

@app.post("/api/interactions", response_model=Interaction)
def create_interaction(
    interaction: InteractionCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new HCP interaction log
    """
    try:
        # Generate AI summary using Groq
        interaction_dict = interaction.dict()
        ai_summary = groq_agent.generate_summary(interaction_dict)
        
        # Create database record
        db_interaction = InteractionModel(
            hcp_name=interaction.hcp_name,
            interaction_type=interaction.interaction_type,
            date=interaction.date,
            time=interaction.time,
            attendees=json.dumps(interaction.attendees),
            topics_discussed=interaction.topics_discussed,
            materials_shared=json.dumps(interaction.materials_shared),
            samples_distributed=json.dumps(interaction.samples_distributed),
            sentiment=interaction.sentiment,
            outcomes=interaction.outcomes,
            follow_up_actions=json.dumps(interaction.follow_up_actions),
            ai_generated_summary=ai_summary,
        )
        
        db.add(db_interaction)
        db.commit()
        db.refresh(db_interaction)
        
        return db_interaction
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/interactions")
def get_interactions(db: Session = Depends(get_db)):
    """
    Get all HCP interactions
    """
    interactions = db.query(InteractionModel).all()
    return interactions

@app.get("/api/interactions/{interaction_id}", response_model=Interaction)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """
    Get a specific interaction
    """
    interaction = db.query(InteractionModel).filter(
        InteractionModel.id == interaction_id
    ).first()
    
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    return interaction

@app.post("/api/chat", response_model=ChatResponse)
def chat_with_agent(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Chat with the AI agent to log interactions conversationally
    """
    try:
        # Try to extract structured data from the message
        extracted_data = groq_agent.extract_interaction_data(request.message)
        
        # Generate conversational response
        response_text = groq_agent.chat_response(request.message)
        
        # Store message in database
        db_message = MessageModel(
            user_message=request.message,
            assistant_response=response_text,
        )
        db.add(db_message)
        db.commit()
        
        return ChatResponse(
            response=response_text,
            extracted_data=extracted_data,
            success=True
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/chat/log-from-summary")
def log_from_chat_summary(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    """
    Extract interaction data from chat and automatically log it
    """
    try:
        extracted_data = groq_agent.extract_interaction_data(request.message)
        
        # Create interaction from extracted data
        if extracted_data and extracted_data.get("hcp_name"):
            interaction_create = InteractionCreate(
                hcp_name=extracted_data.get("hcp_name", ""),
                interaction_type=extracted_data.get("interaction_type", "Meeting"),
                date=extracted_data.get("date", datetime.now().strftime("%Y-%m-%d")),
                time=extracted_data.get("time", ""),
                attendees=extracted_data.get("attendees", []),
                topics_discussed=extracted_data.get("topics_discussed", ""),
                materials_shared=extracted_data.get("materials_shared", []),
                samples_distributed=extracted_data.get("samples_distributed", []),
                sentiment=extracted_data.get("sentiment", "Positive"),
                outcomes=extracted_data.get("outcomes", ""),
                follow_up_actions=extracted_data.get("follow_up_actions", []),
            )
            
            db_interaction = InteractionModel(
                hcp_name=interaction_create.hcp_name,
                interaction_type=interaction_create.interaction_type,
                date=interaction_create.date,
                time=interaction_create.time,
                attendees=json.dumps(interaction_create.attendees),
                topics_discussed=interaction_create.topics_discussed,
                materials_shared=json.dumps(interaction_create.materials_shared),
                samples_distributed=json.dumps(interaction_create.samples_distributed),
                sentiment=interaction_create.sentiment,
                outcomes=interaction_create.outcomes,
                follow_up_actions=json.dumps(interaction_create.follow_up_actions),
            )
            
            db.add(db_interaction)
            db.commit()
            db.refresh(db_interaction)
            
            return {
                "success": True,
                "message": "Interaction logged successfully from chat",
                "interaction_id": db_interaction.id
            }
        else:
            return {
                "success": False,
                "message": "Could not extract HCP name from message"
            }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
