"""
Example test script for the Medical Entity Recognition Engine
"""

import requests
import json

# API endpoint
BASE_URL = "http://localhost:8000"

# Sample consultation transcript
SAMPLE_TRANSCRIPT = """
Doctor: Good morning. What brings you in today?

Patient: I've had a fever for the past 3 days. It started gradually and has been getting worse.

Doctor: What was your temperature?

Patient: It was 101 degrees Fahrenheit yesterday when I checked at home.

Doctor: Any other symptoms? Cough, chest pain?

Patient: No cough. No chest pain either. But I do have a headache since yesterday.

Doctor: Let me check your vitals. Your blood pressure is 140 over 90, heart rate is 88 beats per minute.

Patient: Is that bad?

Doctor: Your BP is slightly elevated. Are you on any medications?

Patient: Yes, I take metformin daily for my diabetes. I've had diabetes for about 5 years now.

Doctor: Any allergies?

Patient: I'm allergic to penicillin. It gives me a rash.

Doctor: Based on your symptoms, I suspect you have a viral infection. Let's run some tests to confirm.
"""

def test_health_check():
    """Test the health endpoint"""
    response = requests.get(f"{BASE_URL}/health")
    print("Health Check:")
    print(json.dumps(response.json(), indent=2))
    print("\n" + "="*50 + "\n")

def test_extract_emr():
    """Test the EMR extraction endpoint"""
    payload = {
        "transcript": SAMPLE_TRANSCRIPT
    }
    
    response = requests.post(
        f"{BASE_URL}/api/v1/extract-emr",
        json=payload
    )
    
    print("EMR Extraction Result:")
    print(json.dumps(response.json(), indent=2))
    print("\n" + "="*50 + "\n")

if __name__ == "__main__":
    print("Testing Smart EMR & Diagnostic Assistant API\n")
    print("="*50 + "\n")
    
    try:
        test_health_check()
        test_extract_emr()
        print("✓ All tests completed successfully!")
    except requests.exceptions.ConnectionError:
        print("✗ Error: Could not connect to API. Make sure the server is running.")
        print("  Run: uvicorn main:app --reload")
    except Exception as e:
        print(f"✗ Error: {str(e)}")
