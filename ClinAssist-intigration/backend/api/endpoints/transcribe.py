import uuid
import os
from fastapi import APIRouter, UploadFile, File, HTTPException
from services.aws_service import upload_to_s3, transcribe_audio_file, delete_from_s3, BUCKET_NAME
from services.gemini_service import GeminiService
from schemas.emr_schemas import TranscriptRequest

router = APIRouter()

@router.post("/upload-image/")
async def upload_image(file: UploadFile = File(...)):
    # Generate unique filename
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    try:
        # Upload directly to S3 bucket
        s3_uri = upload_to_s3(file.file, unique_filename)
        region = os.getenv("AWS_REGION", "eu-north-1")
        # Build public https access link
        public_url = f"https://{BUCKET_NAME}.s3.{region}.amazonaws.com/{unique_filename}"
        return {"photoUrl": public_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/transcribe/")
async def transcribe_audio(file: UploadFile = File(...)):
    # Generate a unique file name for S3
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"

    try:
        # Upload file to S3
        s3_uri = upload_to_s3(file.file, unique_filename)
        
        # Start transcription job and get text
        transcript_text = transcribe_audio_file(s3_uri, file_extension)

        # Clean up S3
        delete_from_s3(unique_filename)

        return {"transcript": transcript_text}

    except Exception as e:
        # Attempt to clean up even if it fails later
        try:
            delete_from_s3(unique_filename)
        except Exception:
            pass
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/transcribe_insights/")
async def get_transcribe_insights(request: TranscriptRequest):
    """
    Directly extracts symptoms and diseases from a provided transcript text 
    using a dedicated Gemini prompt.
    """
    try:
        gemini_service = GeminiService()
        result = gemini_service.extract_transcribe_insights(request.transcript)
        
        if not result["success"]:
            raise HTTPException(status_code=500, detail=result.get("error"))
            
        return {"insights": result["data"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))