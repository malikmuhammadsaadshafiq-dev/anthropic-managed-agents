from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Workspace, WorkspaceBillingResponse
from auth import get_current_workspace_id

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/workspace/billing", response_model=WorkspaceBillingResponse)
async def get_workspace_billing(
    workspace_id: str = Depends(get_current_workspace_id),
    db: Session = Depends(get_db)
):
    """Get current billing information for the workspace."""
    workspace = db.query(Workspace).filter(Workspace.id == workspace_id).first()
    
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    
    # Determine SKU based on plan
    sku_mapping = {
        "free": "anthropic-agent-free",
        "starter": "anthropic-agent-starter",
        "pro": "anthropic-agent-pro",
        "enterprise": "anthropic-agent-enterprise"
    }
    
    usage_sku = sku_mapping.get(workspace.plan, "anthropic-agent-unknown")
    
    return WorkspaceBillingResponse(
        current_seats=workspace.seats,
        usage_sku=usage_sku,
        credits_remaining=float(workspace.credits),
        plan=workspace.plan
    )