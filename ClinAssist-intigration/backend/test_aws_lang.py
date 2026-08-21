import uuid
import boto3
import os
from dotenv import load_dotenv

load_dotenv()

transcribe_client = boto3.client(
    "transcribe",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION")
)

try:
    job_name = f"test_lang_id_{uuid.uuid4()}"
    transcribe_client.start_transcription_job(
        TranscriptionJobName=job_name,
        Media={'MediaFileUri': f"s3://{os.getenv('AWS_S3_BUCKET_NAME')}/manual_test_rec1.mp3"},
        MediaFormat='mp3',
        IdentifyLanguage=True,
        LanguageOptions=['en-US', 'hi-IN', 'mr-IN'],
        Settings={
            'ShowSpeakerLabels': True,
            'MaxSpeakerLabels': 2
        }
    )
    print("Success")
except Exception as e:
    with open("error.txt", "w") as f:
        f.write(str(e))
