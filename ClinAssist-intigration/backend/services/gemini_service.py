import google.generativeai as genai
import json
import re
from typing import Dict, Any
from config import settings
from prompts import SYSTEM_PROMPT_CLINICAL_NLP_V2

class GeminiService:
    def __init__(self):
        if not settings.is_configured:
            raise ValueError("GEMINI_API_KEY not configured")
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel(settings.GEMINI_MODEL)
    
    def extract_medical_entities(self, transcript: str) -> Dict[str, Any]:
        """
        Extract structured medical entities from raw transcript using Gemini 1.5 Flash.
        
        Args:
            transcript: Raw consultation transcript
            
        Returns:
            Structured EMR data as dictionary
        """
        try:
            # Construct the full prompt
            full_prompt = f"{SYSTEM_PROMPT_CLINICAL_NLP_V2}\n\n---TRANSCRIPT---\n{transcript}\n\n---OUTPUT---"
            
            # Generate response
            response = self.model.generate_content(
                full_prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.1,  # Low temperature for consistency
                    top_p=0.95,
                    top_k=40,
                    max_output_tokens=8192,
                )
            )
            
            # Extract text response
            raw_text = response.text.strip()
            
            # Clean the response (remove markdown code blocks if present)
            cleaned_text = self._clean_json_response(raw_text)
            
            # Parse JSON
            structured_data = json.loads(cleaned_text)
            
            return {
                "success": True,
                "data": structured_data,
                "raw_response": raw_text
            }
            
        except json.JSONDecodeError as e:
            return {
                "success": False,
                "error": f"JSON parsing error: {str(e)}",
                "raw_response": raw_text if 'raw_text' in locals() else None
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Extraction error: {str(e)}",
                "raw_response": None
            }

    def extract_transcribe_insights(self, transcript: str) -> Dict[str, Any]:
        """
        Extract symptoms and diseases from a raw transcript.
        """
        try:
            prompt = (
                "Analyze the following medical transcript. "
                "Extract any respected symptoms and diseases. "
                "Output MUST be strict JSON with the following shape:\n"
                "{\n"
                "  \"symptoms\": [\"symptom1\", \"symptom2\"],\n"
                "  \"diseases\": [\"disease1\", \"disease2\"]\n"
                "}\n\n"
                f"---TRANSCRIPT---\n{transcript}\n\n---JSON OUTPUT---"
            )
            
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.1,
                    top_p=0.95
                )
            )
            
            raw_text = response.text.strip()
            cleaned_text = self._clean_json_response(raw_text)
            structured_data = json.loads(cleaned_text)
            
            return {
                "success": True,
                "data": structured_data
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def _clean_json_response(self, text: str) -> str:
        """
        Clean the LLM response to extract pure JSON.
        Removes markdown code blocks, extra whitespace, etc.
        """
        # Remove markdown code blocks
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        
        # Remove any leading/trailing whitespace
        text = text.strip()
        
        # Find JSON object boundaries
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        
        if start_idx != -1 and end_idx != -1:
            text = text[start_idx:end_idx + 1]
        
        return text
