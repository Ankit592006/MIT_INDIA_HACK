import os
import sys

# Add the parent directory (backend) to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.aws_service import delete_from_s3, transcribe_audio_file, upload_to_s3
import json
import asyncio
from dotenv import load_dotenv

# Load AWS credentials
load_dotenv()

async def run_manual_transcription():
    # 1. Define local file and get extension
    local_file_path = "dummy_data/rec-3.mp3"
    
    if not os.path.exists(local_file_path):
        print(f"Error: Could not find {local_file_path}")
        return

    print(f"Found audio file: {local_file_path}")
    
    file_extension = local_file_path.split(".")[-1]
    unique_filename = f"manual_test_rec1.{file_extension}"

    print(f"Uploading {local_file_path} to S3...")
    
    try:
        # 2. Upload to S3
        with open(local_file_path, "rb") as audio_file:
            s3_uri = upload_to_s3(audio_file, unique_filename)
        
        print(f"Successfully uploaded to: {s3_uri}")
        print("Starting AWS Transcribe job... (This may take a few minutes)")

        # 3. Transcribe
        transcript_text = transcribe_audio_file(s3_uri, file_extension)

        print("\n--- TRANSCRIPTION RESULT ---")
        print(transcript_text)
        print("----------------------------\n")

        # 4. Save to JSON
        output_file = "dummy_data/transcript_output.json"
        with open(output_file, "w") as f:
            json.dump({"transcript": transcript_text}, f, indent=4)
        
        print(f"Transcript saved to {output_file}")

    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        # 5. Clean up S3
        print(f"Cleaning up {unique_filename} from S3...")
        try:
            delete_from_s3(unique_filename)
            print("Cleanup complete.")
        except Exception as e:
            print(f"Cleanup failed: {e}")

if __name__ == "__main__":
    asyncio.run(run_manual_transcription())
