import os
import time
import uuid
import boto3
import requests
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

# Initialize AWS clients
s3_client = boto3.client(
    "s3",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION")
)

transcribe_client = boto3.client(
    "transcribe",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION")
)

BUCKET_NAME = os.getenv("AWS_S3_BUCKET_NAME")

def upload_to_s3(file_obj, filename: str) -> str:
    """Uploads a file to S3 and returns the S3 URI."""
    if not BUCKET_NAME:
        raise HTTPException(status_code=500, detail="AWS_S3_BUCKET_NAME environment variable not set")
    
    s3_client.upload_fileobj(file_obj, BUCKET_NAME, filename)
    return f"s3://{BUCKET_NAME}/{filename}"

def delete_from_s3(filename: str):
    """Deletes a file from S3."""
    if BUCKET_NAME:
        s3_client.delete_object(Bucket=BUCKET_NAME, Key=filename)

def transcribe_audio_file(s3_uri: str, file_extension: str) -> str:
    """Starts a transcription job and polls for the result, returning the transcript text with speaker labels."""
    job_name = f"transcribe_job_{uuid.uuid4()}"
    media_format = file_extension if file_extension in ['mp3', 'mp4', 'wav', 'flac', 'ogg', 'amr', 'webm'] else 'mp3'
    
    transcribe_client.start_transcription_job(
        TranscriptionJobName=job_name,
        Media={'MediaFileUri': s3_uri},
        MediaFormat=media_format,
        LanguageCode='en-US',  # Change to auto-detect if needed
        Settings={
            'ShowSpeakerLabels': True,
            'MaxSpeakerLabels': 2  # Allows up to 2 speakers
        }
    )

    # Poll for completion
    while True:
        status = transcribe_client.get_transcription_job(TranscriptionJobName=job_name)
        job_status = status['TranscriptionJob']['TranscriptionJobStatus']
        
        if job_status in ['COMPLETED', 'FAILED']:
            break
        time.sleep(5)  # Wait 5 seconds before checking again

    if job_status == 'FAILED':
        raise HTTPException(status_code=500, detail="Transcription job failed")

    # Get transcription result
    transcript_uri = status['TranscriptionJob']['Transcript']['TranscriptFileUri']
    response = requests.get(transcript_uri)
    transcript_data = response.json()
    
    # Process speaker labels
    items = transcript_data['results']['items']
    
    # Check if speaker labels are present in the response
    if 'speaker_labels' in transcript_data['results']:
        segments = transcript_data['results']['speaker_labels']['segments']
        
        speaker_mapping = {}
        # Create a mapping of start_time -> speaker_label
        for segment in segments:
            for item in segment['items']:
                if 'start_time' in item:
                    speaker_mapping[item['start_time']] = segment['speaker_label']
        
        formatted_transcript = []
        current_speaker = None
        current_utterance = []

        for item in items:
            if item['type'] == 'pronunciation':
                start_time = item['start_time']
                content = item['alternatives'][0]['content']
                speaker = speaker_mapping.get(start_time, "spk_unknown")

                if current_speaker != speaker:
                    if current_speaker is not None:
                        formatted_transcript.append(f"[{current_speaker}]: {' '.join(current_utterance)}")
                    current_speaker = speaker
                    current_utterance = [content]
                else:
                    current_utterance.append(content)
                    
            elif item['type'] == 'punctuation':
                content = item['alternatives'][0]['content']
                if current_utterance:
                    # Attach punctuation to the last word without a space
                    current_utterance[-1] += content

        # Append the very last utterance
        if current_speaker is not None:
            formatted_transcript.append(f"[{current_speaker}]: {' '.join(current_utterance)}")

        return "\n".join(formatted_transcript)
    else:
        # Fallback if speaker diarization somehow failed or isn't included
        return transcript_data['results']['transcripts'][0]['transcript']
