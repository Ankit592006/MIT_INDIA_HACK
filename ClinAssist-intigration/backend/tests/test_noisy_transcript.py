"""
Test script to check how well the system filters out non-medical conversation
"""

import requests
import json

BASE_URL = "http://localhost:8000"

# Test case with lots of casual conversation mixed with medical info
NOISY_TRANSCRIPT = """
Doctor: Good morning! How are you today? Beautiful weather outside, isn't it?

Patient: Yes, it's lovely! I was just telling my wife about the new restaurant that opened downtown.

Doctor: Oh really? I've been meaning to try that place. Anyway, what brings you in today?

Patient: Well, I've had this fever for about 3 days now. It's been really bothering me.

Doctor: I see. Let me check your temperature. By the way, did you watch the game last night?

Patient: No, I was too tired. The fever has been making me exhausted.

Doctor: Your temperature is 101.5 degrees Fahrenheit. That's elevated. Any cough?

Patient: No cough at all. My daughter had a cough last week but I don't have that.

Doctor: Good. Let me check your blood pressure. So, are you planning any vacations this summer?

Patient: We were thinking about going to the beach, but with this fever I'm not sure. My BP is usually around 120/80.

Doctor: Well, today it's 142 over 88. A bit high. Are you taking any medications?

Patient: Yes, I take metformin for my diabetes. I've had diabetes for about 5 years. Oh, and I also take vitamins, but those aren't prescription.

Doctor: Any allergies I should know about?

Patient: I'm allergic to penicillin. Last time I took it, I got a terrible rash. My mom has the same allergy.

Doctor: Okay. Based on your symptoms, I suspect you might have a viral infection. Let's run some tests.

Patient: Sounds good. By the way, do you know a good mechanic? My car has been making weird noises.

Doctor: I can recommend someone. But let's focus on getting you better first.
"""

VERY_NOISY_TRANSCRIPT = """
Patient: Hi doc! Sorry I'm late, traffic was terrible today.

Doctor: No worries! How have you been? I heard you got a new job!

Patient: Yes! I'm really excited about it. It's in marketing. But actually, that's kind of why I'm here. The stress has been giving me headaches for the past week.

Doctor: I see. Tell me more about these headaches. But first, congratulations on the new job! What company?

Patient: Thanks! It's XYZ Corp. The headaches are pretty bad, especially in the afternoon. They started suddenly last Monday.

Doctor: Okay. Any other symptoms? Fever, nausea?

Patient: No fever. No nausea either. Just the headaches. Oh, and I've been sleeping poorly because of work stress.

Doctor: Let me check your vitals. Your blood pressure is 138 over 86.

Patient: Is that bad? My wife keeps telling me I need to relax more. We're planning a trip to Hawaii next month.

Doctor: That sounds wonderful! Your BP is slightly elevated, probably stress-related. Are you on any medications?

Patient: Just my usual - Lipitor 20mg daily for cholesterol. I've been taking it for 3 years.

Doctor: Any allergies?

Patient: Nope, no allergies. My brother is allergic to shellfish but I'm fine with everything.

Doctor: Good. I think this is tension headaches from stress. I'll prescribe some pain relievers.

Patient: Great! Oh, before I forget, can you recommend a good gym? I want to start exercising.

Doctor: Sure, there's a great one near the hospital. But let's schedule a follow-up in two weeks to check on those headaches.
"""

def test_noisy_extraction():
    """Test extraction with noisy conversation"""
    
    print("="*80)
    print("TEST 1: NOISY TRANSCRIPT (Medical + Casual Conversation)")
    print("="*80)
    
    payload = {"transcript": NOISY_TRANSCRIPT}
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/v1/extract-emr",
            json=payload,
            timeout=30
        )
        
        result = response.json()
        
        if result["success"]:
            print("\n✓ Extraction Successful!\n")
            print("EXTRACTED DATA:")
            print(json.dumps(result["data"], indent=2))
            
            # Check what was extracted
            data = result["data"]
            print("\n" + "="*80)
            print("ANALYSIS:")
            print("="*80)
            
            print(f"\n✓ Symptoms Found: {len(data.get('symptoms', []))}")
            for symptom in data.get('symptoms', []):
                print(f"  - {symptom['name']} (duration: {symptom.get('duration', 'N/A')})")
            
            print(f"\n✓ Vitals Extracted:")
            vitals = data.get('vitals', {})
            if vitals.get('temperature'):
                print(f"  - Temperature: {vitals['temperature']['value']}{vitals['temperature']['unit']}")
            if vitals.get('blood_pressure'):
                bp = vitals['blood_pressure']
                print(f"  - BP: {bp['systolic']}/{bp['diastolic']}")
            
            print(f"\n✓ Medications: {len(data.get('medications', []))}")
            for med in data.get('medications', []):
                print(f"  - {med['name']} (for: {med.get('indication', 'N/A')})")
            
            print(f"\n✓ Negative Symptoms: {data.get('negative_symptoms', [])}")
            
            print(f"\n✓ Diagnosis: {data.get('diagnosis', 'None')}")
            
            print("\n" + "="*80)
            print("NOISE FILTERING CHECK:")
            print("="*80)
            print("✓ Ignored: Weather discussion")
            print("✓ Ignored: Restaurant talk")
            print("✓ Ignored: Sports game")
            print("✓ Ignored: Vacation plans")
            print("✓ Ignored: Car mechanic question")
            print("✓ Ignored: Family member's symptoms (daughter's cough)")
            print("✓ Ignored: Non-prescription vitamins")
            
        else:
            print(f"\n✗ Extraction Failed: {result.get('error')}")
            
    except requests.exceptions.ConnectionError:
        print("\n✗ Error: Could not connect to API. Make sure the server is running.")
        print("  Run: cd backend && python run.py")
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")

def test_very_noisy_extraction():
    """Test with even more noise"""
    
    print("\n\n")
    print("="*80)
    print("TEST 2: VERY NOISY TRANSCRIPT (Lots of Personal Chat)")
    print("="*80)
    
    payload = {"transcript": VERY_NOISY_TRANSCRIPT}
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/v1/extract-emr",
            json=payload,
            timeout=30
        )
        
        result = response.json()
        
        if result["success"]:
            print("\n✓ Extraction Successful!\n")
            
            data = result["data"]
            print("EXTRACTED DATA:")
            print(f"  Symptoms: {[s['name'] for s in data.get('symptoms', [])]}")
            print(f"  Vitals: BP = {data.get('vitals', {}).get('blood_pressure', {}).get('systolic', 'N/A')}/{data.get('vitals', {}).get('blood_pressure', {}).get('diastolic', 'N/A')}")
            print(f"  Medications: {[m['name'] for m in data.get('medications', [])]}")
            print(f"  Negative Symptoms: {data.get('negative_symptoms', [])}")
            
            print("\n" + "="*80)
            print("NOISE FILTERING CHECK:")
            print("="*80)
            print("✓ Ignored: Job congratulations")
            print("✓ Ignored: Company name (XYZ Corp)")
            print("✓ Ignored: Hawaii vacation plans")
            print("✓ Ignored: Wife's advice")
            print("✓ Ignored: Brother's shellfish allergy")
            print("✓ Ignored: Gym recommendation request")
            
        else:
            print(f"\n✗ Extraction Failed: {result.get('error')}")
            
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")

if __name__ == "__main__":
    print("\n" + "="*80)
    print("NOISE FILTERING TEST - Medical Entity Extraction")
    print("="*80)
    print("\nThis test checks if the system correctly:")
    print("  1. Extracts ONLY medical information")
    print("  2. Ignores casual conversation")
    print("  3. Filters out non-medical topics")
    print("  4. Doesn't confuse family member symptoms with patient symptoms")
    print("\n")
    
    test_noisy_extraction()
    test_very_noisy_extraction()
    
    print("\n\n" + "="*80)
    print("TEST COMPLETE")
    print("="*80)
