from groq import Groq
from config import GROQ_API_KEY
import json
from typing import Dict, Any

class GroqAgent:
    def __init__(self):
        self.client = Groq(api_key=GROQ_API_KEY)
        self.model = "gemma2-9b-it"
        self.conversation_history = []

    def extract_interaction_data(self, user_message: str) -> Dict[str, Any]:
        """
        Use Groq with LangGraph-like logic to extract interaction data from natural language
        """
        prompt = f"""You are an AI assistant helping to log healthcare professional (HCP) interactions.
        
User message: {user_message}

Please extract and provide the following information in JSON format:
- hcp_name: The name of the healthcare professional
- interaction_type: Type of interaction (Meeting, Call, Email, Conference, Workshop)
- date: Date of interaction (YYYY-MM-DD format, use today if not mentioned)
- time: Time of interaction (HH:MM AM/PM format)
- attendees: List of people who attended
- topics_discussed: Key topics discussed
- materials_shared: List of materials shared
- samples_distributed: List of samples distributed
- sentiment: Sentiment (Positive, Neutral, or Negative)
- outcomes: Key outcomes

Return ONLY valid JSON, no additional text.
If information is not provided, use empty strings or empty arrays."""

        try:
            message = self.client.messages.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=1024,
            )
            
            response_text = message.content[0].text
            
            # Try to parse JSON
            try:
                extracted_data = json.loads(response_text)
            except json.JSONDecodeError:
                # Fallback if JSON parsing fails
                extracted_data = {
                    "hcp_name": "",
                    "interaction_type": "Meeting",
                    "date": "",
                    "time": "",
                    "attendees": [],
                    "topics_discussed": user_message,
                    "materials_shared": [],
                    "samples_distributed": [],
                    "sentiment": "Positive",
                    "outcomes": "",
                }
            
            return extracted_data
        except Exception as e:
            print(f"Error in Groq API call: {e}")
            return {}

    def generate_summary(self, interaction_data: Dict[str, Any]) -> str:
        """
        Generate a natural language summary of the interaction
        """
        data_str = json.dumps(interaction_data, indent=2)
        
        prompt = f"""Based on the following HCP interaction data, generate a professional summary:

{data_str}

Generate a concise, professional summary that captures the key points of the interaction."""

        try:
            message = self.client.messages.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.5,
                max_tokens=512,
            )
            
            return message.content[0].text
        except Exception as e:
            print(f"Error generating summary: {e}")
            return ""

    def chat_response(self, user_message: str) -> str:
        """
        Generate a conversational response
        """
        self.conversation_history.append({
            "role": "user",
            "content": user_message
        })

        system_prompt = """You are a helpful AI assistant for logging HCP interactions. 
You help users document their interactions with healthcare professionals in a structured way.
Provide clear, supportive responses and ask clarifying questions if needed.
Keep responses concise and professional."""

        try:
            message = self.client.messages.create(
                model=self.model,
                system=system_prompt,
                messages=self.conversation_history[-10:],  # Keep last 10 messages for context
                temperature=0.7,
                max_tokens=512,
            )
            
            assistant_response = message.content[0].text
            self.conversation_history.append({
                "role": "assistant",
                "content": assistant_response
            })
            
            return assistant_response
        except Exception as e:
            print(f"Error in chat: {e}")
            return "I apologize, but I encountered an error. Please try again."

# Initialize Groq agent
groq_agent = GroqAgent()
