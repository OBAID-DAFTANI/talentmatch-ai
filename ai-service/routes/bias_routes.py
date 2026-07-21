from fastapi import APIRouter, HTTPException
from models.schemas import BiasAuditRequest
from utils.bias_audit import audit_shortlisting_bias

router = APIRouter()


@router.post("/bias-audit")
async def bias_audit_endpoint(payload: BiasAuditRequest):
    try:
        result = audit_shortlisting_bias(payload.applications)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Bias audit failed: {str(e)}")
