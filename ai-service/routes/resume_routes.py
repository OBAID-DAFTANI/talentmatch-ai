from fastapi import APIRouter, UploadFile, File, HTTPException
from utils.resume_parser import parse_resume

router = APIRouter()


@router.post("/parse-resume")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        result = parse_resume(file_bytes, file.filename)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Resume parsing failed: {str(e)}")
