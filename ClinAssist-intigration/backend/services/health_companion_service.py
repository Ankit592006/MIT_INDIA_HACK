import google.generativeai as genai
from typing import Dict, Any, List
from config import settings
from prompts import HEALTH_COMPANION_PROMPT

class HealthCompanionService:
    def __init__(self):
        if not settings.is_configured:
            raise ValueError("GEMINI_API_KEY not configured")
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel(settings.GEMINI_MODEL)
        self.chat_sessions = {}
    
    def get_or_create_chat(self, patient_id: str):
        """Get existing chat session or create new one for patient"""
        if patient_id not in self.chat_sessions:
            self.chat_sessions[patient_id] = self.model.start_chat(
                history=[
                    {
                        "role": "user",
                        "parts": [HEALTH_COMPANION_PROMPT]
                    },
                    {
                        "role": "model",
                        "parts": ["Hello! I'm your Health Companion, here to help you understand medical terms, provide health tips, and support your wellness journey. How can I assist you today? 😊"]
                    }
                ]
            )
        return self.chat_sessions[patient_id]
    
    def chat(self, patient_id: str, message: str, patient_context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Chat with health companion
        
        Args:
            patient_id: Unique patient identifier
            message: User's message
            patient_context: Optional patient health data for context
            
        Returns:
            Response dictionary with success status and message
        """
        try:
            chat = self.get_or_create_chat(patient_id)
            
            # Add patient context if provided
            context_message = message
            if patient_context:
                context_info = self._format_patient_context(patient_context)
                if context_info:
                    context_message = f"[Patient Context: {context_info}]\n\nUser Question: {message}"
            
            response = chat.send_message(
                context_message,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.7,
                    top_p=0.95,
                    top_k=40,
                    max_output_tokens=1024,
                )
            )
            
            return {
                "success": True,
                "message": response.text.strip(),
                "timestamp": None
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": f"Chat error: {str(e)}",
                "message": "I'm having trouble responding right now. Please try again in a moment."
            }
    
    def get_daily_health_tip(self, patient_context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Generate a personalized daily health tip
        
        Args:
            patient_context: Optional patient health data for personalization
            
        Returns:
            Health tip dictionary
        """
        try:
            context_info = ""
            if patient_context:
                context_info = self._format_patient_context(patient_context)
            
            prompt = f"""Generate a friendly, actionable daily health tip. 
            {f'Consider this patient context: {context_info}' if context_info else ''}
            
            Make it:
            - Short and easy to remember
            - Practical and actionable
            - Encouraging and positive
            - Related to general wellness (nutrition, exercise, mental health, sleep, hydration, etc.)
            
            Format: Just the tip itself, 2-3 sentences max, with an emoji."""
            
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.8,
                    top_p=0.95,
                    max_output_tokens=256,
                )
            )
            
            return {
                "success": True,
                "tip": response.text.strip()
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "tip": "Stay hydrated! Aim for 8 glasses of water throughout the day. Your body will thank you! 💧"
            }
    
    def explain_medical_term(self, term: str) -> Dict[str, Any]:
        """
        Explain a medical term in simple language
        
        Args:
            term: Medical term to explain
            
        Returns:
            Explanation dictionary
        """
        try:
            prompt = f"""Explain the medical term "{term}" in simple, easy-to-understand language.
            
            Include:
            1. What it means in everyday language
            2. Why it matters
            3. A simple analogy if helpful
            
            Keep it friendly, clear, and under 150 words."""
            
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.5,
                    top_p=0.95,
                    max_output_tokens=512,
                )
            )
            
            return {
                "success": True,
                "term": term,
                "explanation": response.text.strip()
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "explanation": f"I'm having trouble explaining '{term}' right now. Please ask your doctor for clarification."
            }
    
    def _format_patient_context(self, context: Dict[str, Any]) -> str:
        """Format patient context for AI"""
        parts = []
        
        if context.get('conditions'):
            parts.append(f"Conditions: {', '.join(context['conditions'])}")
        
        if context.get('medications'):
            parts.append(f"Medications: {', '.join(context['medications'])}")
        
        if context.get('age'):
            parts.append(f"Age: {context['age']}")
        
        return "; ".join(parts) if parts else ""
    
    def clear_chat_history(self, patient_id: str):
        """Clear chat history for a patient"""
        if patient_id in self.chat_sessions:
            del self.chat_sessions[patient_id]
