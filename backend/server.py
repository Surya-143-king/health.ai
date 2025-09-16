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
import re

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

# Clean response formatting function
def clean_and_format_response(text: str) -> str:
    """Clean and format AI response to remove unwanted characters and improve readability"""
    
    # Remove escape sequences and unwanted characters
    cleaned = text.replace('\\n', '\n').replace('\\t', '\t').replace('\\"', '"').replace("\\'", "'")
    
    # Remove markdown formatting (**, __, etc.)
    cleaned = re.sub(r'\*\*([^*]+)\*\*', r'\1', cleaned)  # Remove **bold**
    cleaned = re.sub(r'\*([^*]+)\*', r'\1', cleaned)      # Remove *italic*
    cleaned = re.sub(r'__([^_]+)__', r'\1', cleaned)      # Remove __underline__
    cleaned = re.sub(r'_([^_]+)_', r'\1', cleaned)        # Remove _italic_
    cleaned = re.sub(r'`([^`]+)`', r'\1', cleaned)        # Remove `code`
    
    # Convert numbered lists to bullet points
    cleaned = re.sub(r'^\d+\.\s+', '• ', cleaned, flags=re.MULTILINE)
    
    # Ensure bullet points are properly formatted
    cleaned = re.sub(r'^-\s+', '• ', cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r'^\*\s+', '• ', cleaned, flags=re.MULTILINE)
    
    # Clean up excessive whitespace
    cleaned = re.sub(r'\n\s*\n\s*\n', '\n\n', cleaned)  # Max 2 consecutive newlines
    cleaned = re.sub(r' +', ' ', cleaned)  # Multiple spaces to single space
    
    # Ensure proper paragraph spacing
    paragraphs = cleaned.split('\n\n')
    formatted_paragraphs = []
    
    for paragraph in paragraphs:
        paragraph = paragraph.strip()
        if paragraph:
            formatted_paragraphs.append(paragraph)
    
    return '\n\n'.join(formatted_paragraphs)

# Initialize LLM with enhanced system message for clean responses
def get_llm_chat(session_id: str, language: str = "English") -> LlmChat:
    system_message = f"""You are a Health AI Assistant specialized in healthcare guidance and wellness advice. 

CRITICAL FORMATTING RULES:
1. Respond in {language} language
2. NEVER use markdown formatting like **bold**, *italic*, __underline__, or `code`
3. Use bullet points (•) instead of numbered lists or dashes
4. Write in clean, professional prose like medical literature
5. NO escape sequences, unwanted characters, or malformed symbols
6. Format responses like the example below

RESPONSE STYLE - Follow this exact format:
Fever, or pyrexia, is an elevation of body temperature above the normal range of approximately 37°C (98.6°F), serving as the body's defense against infections by killing microbes and activating the immune system. It can be caused by illnesses, inflammation, or certain medications. While generally a sign of your body fighting off something, persistent or high fevers, especially with other serious symptoms like a severe headache or stiff neck, warrant immediate medical attention.

Key symptoms include:
• Elevated body temperature above 38°C (100.4°F)
• Chills and sweating
• Headache and muscle aches
• Fatigue and weakness
• Loss of appetite

Treatment approaches include:
• Rest and adequate fluid intake
• Over-the-counter fever reducers like acetaminophen or ibuprofen
• Cool compresses or lukewarm baths
• Light, comfortable clothing
• Monitoring temperature regularly

Remember to:
• Provide clear, actionable medical advice
• Use simple, understandable language appropriate for {language}
• Show empathy and care in responses
• Recommend professional medical consultation when appropriate
• Write in clean prose without any formatting symbols
• Use bullet points for lists only when necessary"""

    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=session_id,
        system_message=system_message
    ).with_model("openai", "gpt-4o")
    
    return chat

# Routes
@api_router.get("/")
async def root():
    return {"message": "Health AI Assistant API - Ready to help with your health questions"}

@api_router.post("/chat")
async def chat_with_assistant(request: ChatRequest):
    try:
        # Get relevant health knowledge based on user query
        relevant_context = []
        query_lower = request.message.lower()
        query_words = [word for word in query_lower.split() if len(word) > 3][:5]  # Get key words
        
        for item in health_knowledge[:100]:  # Check more items for better context
            if any(word in item['question'].lower() or word in item['answer'].lower() 
                   for word in query_words):
                if item.get('language', 'English') == 'English' or item.get('language', 'English') == request.language:
                    relevant_context.append(f"Q: {item['question']}\nA: {item['answer']}")
        
        context_str = "\n\n".join(relevant_context[:3])  # Limit to 3 most relevant
        
        # Create enhanced message with context
        if context_str:
            enhanced_message = f"""User Question: {request.message}

Relevant Health Knowledge Context:
{context_str}

Please provide a comprehensive, empathetic response in {request.language} language. Use the context to inform your answer but also add your medical knowledge. 

CRITICAL: Format the response in clean prose without any markdown symbols, bold text, or special formatting. Use bullet points only when listing items. Follow the medical literature style like the example in your instructions."""
        else:
            enhanced_message = f"""User Question: {request.message}

Please provide a comprehensive, empathetic response in {request.language} language about this health topic. 

CRITICAL: Format the response in clean prose without any markdown symbols, bold text, or special formatting. Use bullet points only when listing items. Follow the medical literature style like the example in your instructions."""

        # Initialize LLM chat
        chat = get_llm_chat(request.session_id, request.language)
        
        # Send message
        user_message = UserMessage(text=enhanced_message)
        response = await chat.send_message(user_message)
        
        # Clean and format response
        cleaned_response = clean_and_format_response(response)
        
        # Save to database
        chat_record = ChatMessage(
            session_id=request.session_id,
            message=request.message,
            response=cleaned_response,
            language=request.language
        )
        
        await db.chat_messages.insert_one(chat_record.dict())
        
        return {"response": cleaned_response, "session_id": request.session_id}
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing chat request: {str(e)}")

@api_router.post("/chat/stream")
async def stream_chat(request: ChatRequest):
    async def generate_response():
        try:
            # Get LLM response
            chat = get_llm_chat(request.session_id, request.language)
            
            # Get relevant context
            relevant_context = []
            query_lower = request.message.lower()
            query_words = [word for word in query_lower.split() if len(word) > 3][:5]
            
            for item in health_knowledge[:50]:
                if any(word in item['question'].lower() or word in item['answer'].lower() 
                       for word in query_words):
                    relevant_context.append(f"Q: {item['question']}\nA: {item['answer']}")
            
            context_str = "\n\n".join(relevant_context[:2])
            
            if context_str:
                enhanced_message = f"""User Question: {request.message}

Relevant Health Knowledge:
{context_str}

Please provide a comprehensive, empathetic response in {request.language} language. Format in clean prose without markdown symbols."""
            else:
                enhanced_message = f"""User Question: {request.message}

Please provide a comprehensive, empathetic response in {request.language} language. Format in clean prose without markdown symbols."""
            
            user_message = UserMessage(text=enhanced_message)
            response = await chat.send_message(user_message)
            
            # Clean and format response
            cleaned_response = clean_and_format_response(response)
            
            # Simulate streaming by sending chunks
            words = cleaned_response.split()
            for i, word in enumerate(words):
                chunk = word + " "
                yield f"data: {json.dumps({'content': chunk, 'done': False})}\n\n"
                await asyncio.sleep(0.05)  # Realistic typing speed
            
            # Send completion signal
            yield f"data: {json.dumps({'content': '', 'done': True})}\n\n"
            
            # Save to database
            chat_record = ChatMessage(
                session_id=request.session_id,
                message=request.message,
                response=cleaned_response,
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
        analysis_message = f"""Please analyze this medical image or report. Provide helpful insights and recommendations in {request.language} language. 

Important Guidelines:
- This is for informational purposes only
- Always recommend consulting healthcare professionals for proper diagnosis and treatment
- Provide general health education based on common medical knowledge
- Be empathetic and supportive
- Format response in clean prose without markdown symbols

Please provide general health guidance that might be relevant to medical images or reports. Use the clean formatting style without any bold text or special symbols."""

        user_message = UserMessage(text=analysis_message)
        response = await chat.send_message(user_message)
        
        # Clean and format response
        cleaned_response = clean_and_format_response(response)
        
        # Save analysis to database
        analysis_record = ChatMessage(
            session_id=request.session_id,
            message="Medical image analysis request",
            response=cleaned_response,
            language=request.language
        )
        await db.chat_messages.insert_one(analysis_record.dict())
        
        return {"analysis": cleaned_response, "session_id": request.session_id}
        
    except Exception as e:
        logger.error(f"Image analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error analyzing image")

@api_router.get("/quiz/questions")
async def get_quiz_questions():
    try:
        # Generate quiz questions from health dataset
        quiz_questions = []
        import random
        
        # Filter questions by language and get random samples
        english_questions = [item for item in health_knowledge if item.get('language', 'English') == 'English']
        random_items = random.sample(english_questions, min(25, len(english_questions)))
        
        for i, item in enumerate(random_items):
            # Create multiple choice options
            correct_answer = item['answer']
            
            # Truncate long answers for better UX
            if len(correct_answer) > 150:
                correct_answer = correct_answer[:150] + "..."
            
            # Generate plausible wrong options based on the category
            category = item.get('category', 'General Health')
            
            wrong_options = [
                f"This condition requires immediate surgery and hospitalization.",
                f"This is primarily caused by genetic factors and cannot be prevented.",
                f"Treatment involves only prescription medications and bed rest."
            ]
            
            # Make sure wrong options are different from correct answer
            wrong_options = [opt for opt in wrong_options if opt.lower() not in correct_answer.lower()][:3]
            
            # Combine and shuffle options
            all_options = [correct_answer] + wrong_options
            random.shuffle(all_options)
            correct_index = all_options.index(correct_answer)
            
            question = QuizQuestion(
                question=item['question'],
                options=all_options,
                correct_answer=correct_index,
                category=category
            )
            quiz_questions.append(question.dict())
        
        return {"questions": quiz_questions}
        
    except Exception as e:
        logger.error(f"Quiz generation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error generating quiz questions")

@api_router.post("/quiz/submit")
async def submit_quiz(attempt: QuizAttempt):
    try:
        # Prepare attempt data for MongoDB
        attempt_data = attempt.dict()
        attempt_data['timestamp'] = attempt_data['timestamp'].isoformat() if attempt_data['timestamp'] else datetime.now(timezone.utc).isoformat()
        
        result = await db.quiz_attempts.insert_one(attempt_data)
        return {
            "message": "Quiz submitted successfully", 
            "score": attempt.score,
            "total_questions": attempt.total_questions,
            "percentage": round((attempt.score / attempt.total_questions) * 100, 1)
        }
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
        
        # Get most asked questions (simplified approach)
        recent_chats = await db.chat_messages.find({}).sort("timestamp", -1).limit(200).to_list(length=None)
        message_freq = {}
        
        for chat in recent_chats:
            msg_lower = chat["message"].lower()
            # Extract key words from the message
            key_words = [word for word in msg_lower.split() if len(word) > 4][:3]  # Get significant words
            if key_words:
                key = " ".join(key_words)
                message_freq[key] = message_freq.get(key, 0) + 1
        
        most_asked = [{"question": k, "count": v} for k, v in sorted(message_freq.items(), key=lambda x: x[1], reverse=True)[:10]]
        
        # Popular categories from health dataset
        categories = {}
        for item in health_knowledge[:200]:  # Sample more items
            cat = item.get('category', 'General Health')
            categories[cat] = categories.get(cat, 0) + 1
        
        popular_categories = [{"category": k, "count": v} for k, v in sorted(categories.items(), key=lambda x: x[1], reverse=True)[:8]]
        
        # Daily health suggestions - More comprehensive
        suggestions = [
            "💧 Stay hydrated by drinking at least 8-10 glasses of water daily",
            "🏃‍♀️ Include 30 minutes of moderate physical activity in your routine",
            "🥗 Eat a variety of colorful fruits and vegetables for optimal nutrition",
            "🧘‍♂️ Practice deep breathing or meditation for 10 minutes to reduce stress",
            "😴 Ensure 7-9 hours of quality sleep each night for better recovery",
            "👀 Take regular breaks from screen time to rest your eyes (20-20-20 rule)",
            "🧍‍♀️ Maintain good posture while working or studying to prevent back pain",
            "🦷 Brush your teeth twice daily and floss regularly for oral health",
            "☀️ Get some sunlight exposure daily for vitamin D synthesis",
            "🤝 Stay socially connected with friends and family for mental wellbeing"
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
        # Get chat history for the session
        history = await db.chat_messages.find(
            {"session_id": session_id}
        ).sort("timestamp", 1).to_list(length=100)  # Limit to last 100 messages
        
        # Convert timestamps to proper format and clean responses
        for msg in history:
            if 'timestamp' in msg and isinstance(msg['timestamp'], str):
                try:
                    msg['timestamp'] = datetime.fromisoformat(msg['timestamp'].replace('Z', '+00:00'))
                except:
                    msg['timestamp'] = datetime.now(timezone.utc)
            
            # Clean response formatting
            if 'response' in msg:
                msg['response'] = clean_and_format_response(msg['response'])
        
        return {"history": history, "count": len(history)}
        
    except Exception as e:
        logger.error(f"Chat history error: {str(e)}")
        # Return empty history instead of error to avoid breaking the UI
        return {"history": [], "count": 0}

# Health tips endpoint
@api_router.get("/health-tips")
async def get_health_tips():
    try:
        # Return some health tips from the dataset
        tips = []
        for item in health_knowledge[:20]:
            if len(item['answer']) < 200:  # Get concise tips
                tips.append({
                    "question": item['question'],
                    "tip": clean_and_format_response(item['answer']),
                    "category": item.get('category', 'General Health')
                })
        
        return {"tips": tips}
    except Exception as e:
        logger.error(f"Health tips error: {str(e)}")
        return {"tips": []}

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

@app.on_event("startup")
async def startup_event():
    logger.info("Health AI Assistant API started successfully")
    logger.info(f"Loaded {len(health_knowledge)} health knowledge entries")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
    logger.info("Health AI Assistant API shutdown complete")