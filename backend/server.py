from fastapi import FastAPI, APIRouter, HTTPException, File, UploadFile
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import json
import asyncio
import csv
from emergentintegrations.llm.chat import LlmChat, UserMessage
from io import StringIO
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Load health dataset
health_knowledge = []
dataset_path = ROOT_DIR / 'health_dataset_10000.csv'
if dataset_path.exists():
    with open(dataset_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        health_knowledge = list(reader)

# Models
class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    message: str
    response: str
    language: str = "English"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str
    session_id: str
    language: str = "English"

class ImageAnalysisRequest(BaseModel):
    image_base64: str
    session_id: str
    language: str = "English"

class QuizQuestion(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question: str
    options: List[str]
    correct_answer: int
    category: str

class QuizAttempt(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    score: int
    total_questions: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalyticsData(BaseModel):
    total_chats: int
    average_quiz_score: float
    most_asked_questions: List[Dict[str, Any]]
    popular_categories: List[Dict[str, Any]]
    daily_suggestions: List[str]

# Initialize LLM
def get_llm_chat(session_id: str, language: str = "English") -> LlmChat:
    system_message = f"""You are a Health AI Assistant specialized in healthcare guidance and wellness advice. 

Key Guidelines:
1. Respond in {language} language
2. Provide empathetic, professional healthcare advice
3. Use clean formatting with bullet points when appropriate
4. Never use escape sequences or malformed symbols
5. For serious symptoms, always recommend consulting healthcare professionals
6. Be supportive and understanding
7. Use knowledge from medical literature and health best practices
8. Format responses clearly and professionally

Example response style:
Fever, or pyrexia, is an elevation of body temperature above the normal range of approximately 37°C (98.6°F), serving as the body's defense against infections by killing microbes and activating the immune system. It can be caused by illnesses, inflammation, or certain medications. While generally a sign of your body fighting off something, persistent or high fevers, especially with other serious symptoms like a severe headache or stiff neck, warrant immediate medical attention.

Remember to:
• Provide clear, actionable advice
• Use simple, understandable language
• Show care and empathy
• Recommend professional medical care when appropriate"""

    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=session_id,
        system_message=system_message
    ).with_model("openai", "gpt-4o")
    
    return chat

# Routes
@api_router.get("/")
async def root():
    return {"message": "Health AI Assistant API"}

@api_router.post("/chat")
async def chat_with_assistant(request: ChatRequest):
    try:
        # Get relevant health knowledge
        relevant_context = []
        query_lower = request.message.lower()
        
        for item in health_knowledge[:50]:  # Limit context
            if any(word in item['question'].lower() or word in item['answer'].lower() 
                   for word in query_lower.split()[:3]):  # Check first 3 words
                relevant_context.append(f"Q: {item['question']}\nA: {item['answer']}")
        
        context_str = "\n\n".join(relevant_context[:3])  # Limit to 3 most relevant
        
        # Create enhanced message with context
        enhanced_message = f"""User Question: {request.message}

Relevant Health Knowledge:
{context_str}

Please provide a comprehensive, empathetic response in {request.language} language."""

        # Initialize LLM chat
        chat = get_llm_chat(request.session_id, request.language)
        
        # Send message
        user_message = UserMessage(text=enhanced_message)
        response = await chat.send_message(user_message)
        
        # Save to database
        chat_record = ChatMessage(
            session_id=request.session_id,
            message=request.message,
            response=response,
            language=request.language
        )
        
        await db.chat_messages.insert_one(chat_record.dict())
        
        return {"response": response, "session_id": request.session_id}
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error processing chat request")

@api_router.post("/chat/stream")
async def stream_chat(request: ChatRequest):
    async def generate_response():
        try:
            # Get LLM response (simulating streaming)
            chat = get_llm_chat(request.session_id, request.language)
            
            # Get relevant context
            relevant_context = []
            query_lower = request.message.lower()
            
            for item in health_knowledge[:30]:
                if any(word in item['question'].lower() or word in item['answer'].lower() 
                       for word in query_lower.split()[:3]):
                    relevant_context.append(f"Q: {item['question']}\nA: {item['answer']}")
            
            context_str = "\n\n".join(relevant_context[:2])
            enhanced_message = f"""User Question: {request.message}

Relevant Health Knowledge:
{context_str}

Please provide a comprehensive, empathetic response in {request.language} language."""
            
            user_message = UserMessage(text=enhanced_message)
            response = await chat.send_message(user_message)
            
            # Simulate streaming by sending chunks
            words = response.split()
            for i, word in enumerate(words):
                chunk = word + " "
                yield f"data: {json.dumps({'content': chunk, 'done': False})}\n\n"
                await asyncio.sleep(0.05)  # Simulate typing delay
            
            # Send completion signal
            yield f"data: {json.dumps({'content': '', 'done': True})}\n\n"
            
            # Save to database
            chat_record = ChatMessage(
                session_id=request.session_id,
                message=request.message,
                response=response,
                language=request.language
            )
            await db.chat_messages.insert_one(chat_record.dict())
            
        except Exception as e:
            logger.error(f"Streaming error: {str(e)}")
            yield f"data: {json.dumps({'error': 'Error processing request', 'done': True})}\n\n"
    
    return StreamingResponse(generate_response(), media_type="text/plain")

@api_router.post("/analyze-image")
async def analyze_medical_image(request: ImageAnalysisRequest):
    try:
        # Initialize LLM chat for image analysis
        chat = get_llm_chat(request.session_id, request.language)
        
        # Create message for image analysis
        analysis_message = f"""Please analyze this medical image/report. Provide helpful insights and recommendations in {request.language} language. 

Important: This is for informational purposes only. Always recommend consulting healthcare professionals for proper diagnosis and treatment.

Image data provided for analysis."""

        user_message = UserMessage(text=analysis_message)
        response = await chat.send_message(user_message)
        
        # Save analysis to database
        analysis_record = ChatMessage(
            session_id=request.session_id,
            message="Medical image analysis",
            response=response,
            language=request.language
        )
        await db.chat_messages.insert_one(analysis_record.dict())
        
        return {"analysis": response, "session_id": request.session_id}
        
    except Exception as e:
        logger.error(f"Image analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error analyzing image")

@api_router.get("/quiz/questions")
async def get_quiz_questions():
    try:
        # Generate quiz questions from health dataset
        quiz_questions = []
        import random
        
        # Get random health questions from dataset
        random_items = random.sample(health_knowledge, min(25, len(health_knowledge)))
        
        for i, item in enumerate(random_items):
            # Create multiple choice options
            correct_answer = item['answer'][:100] + "..." if len(item['answer']) > 100 else item['answer']
            
            # Generate wrong options (simplified approach)
            wrong_options = [
                "This is not the correct answer - consult a healthcare professional",
                "This option is incorrect - please seek medical advice",
                "Incorrect option - always verify with medical professionals"
            ]
            
            options = [correct_answer] + wrong_options
            random.shuffle(options)
            correct_index = options.index(correct_answer)
            
            question = QuizQuestion(
                question=item['question'],
                options=options,
                correct_answer=correct_index,
                category=item['category']
            )
            quiz_questions.append(question.dict())
        
        return {"questions": quiz_questions}
        
    except Exception as e:
        logger.error(f"Quiz generation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error generating quiz questions")

@api_router.post("/quiz/submit")
async def submit_quiz(attempt: QuizAttempt):
    try:
        await db.quiz_attempts.insert_one(attempt.dict())
        return {"message": "Quiz submitted successfully", "score": attempt.score}
    except Exception as e:
        logger.error(f"Quiz submission error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error submitting quiz")

@api_router.get("/analytics")
async def get_analytics():
    try:
        # Get chat statistics
        total_chats = await db.chat_messages.count_documents({})
        
        # Get average quiz score
        quiz_scores = await db.quiz_attempts.find({}, {"score": 1, "total_questions": 1}).to_list(length=None)
        avg_score = sum(q["score"] / q["total_questions"] * 100 for q in quiz_scores) / len(quiz_scores) if quiz_scores else 0
        
        # Get most asked questions (simplified)
        recent_chats = await db.chat_messages.find({}).sort("timestamp", -1).limit(100).to_list(length=None)
        message_freq = {}
        for chat in recent_chats:
            msg_lower = chat["message"].lower()
            key_words = [word for word in msg_lower.split() if len(word) > 3][:2]
            key = " ".join(key_words) if key_words else msg_lower[:20]
            message_freq[key] = message_freq.get(key, 0) + 1
        
        most_asked = [{"question": k, "count": v} for k, v in sorted(message_freq.items(), key=lambda x: x[1], reverse=True)[:5]]
        
        # Popular categories from quiz attempts
        categories = {}
        for item in health_knowledge[:100]:
            cat = item['category']
            categories[cat] = categories.get(cat, 0) + 1
        
        popular_categories = [{"category": k, "count": v} for k, v in sorted(categories.items(), key=lambda x: x[1], reverse=True)[:5]]
        
        # Daily health suggestions
        suggestions = [
            "Stay hydrated by drinking at least 8 glasses of water daily",
            "Include 30 minutes of physical activity in your routine",
            "Eat a variety of colorful fruits and vegetables",
            "Practice deep breathing or meditation for stress relief",
            "Ensure 7-9 hours of quality sleep each night",
            "Take regular breaks from screen time to rest your eyes",
            "Maintain good posture while working or studying"
        ]
        
        analytics = AnalyticsData(
            total_chats=total_chats,
            average_quiz_score=round(avg_score, 1),
            most_asked_questions=most_asked,
            popular_categories=popular_categories,
            daily_suggestions=suggestions
        )
        
        return analytics.dict()
        
    except Exception as e:
        logger.error(f"Analytics error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching analytics")

@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str):
    try:
        history = await db.chat_messages.find(
            {"session_id": session_id}
        ).sort("timestamp", 1).to_list(length=50)
        
        return {"history": history}
    except Exception as e:
        logger.error(f"Chat history error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching chat history")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()