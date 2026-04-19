import uuid
from datetime import datetime
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from database import SessionLocal
from models import Agent, Task, AgentCreate, AgentResponse, TaskResponse, TaskListResponse
from auth import get_current_workspace_id

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/agents", response_model=AgentResponse)
async def create_agent(
    agent_data: AgentCreate,
    workspace_id: str = Depends(get_current_workspace_id),
    db: Session = Depends(get_db)
):
    """Create a new agent with validated prompt."""
    if len(agent_data.prompt) > 2000:
        raise HTTPException(status_code=400, detail="Prompt must be 2000 characters or less")
    
    agent_id = str(uuid.uuid4())
    db_agent = Agent(
        id=agent_id,
        workspace_id=workspace_id,
        prompt=agent_data.prompt,
        status="idle"
    )
    db.add(db_agent)
    db.commit()
    db.refresh(db_agent)
    
    return AgentResponse.from_orm(db_agent)

@router.post("/agents/{agent_id}/start", response_model=dict)
async def start_agent(
    agent_id: str,
    workspace_id: str = Depends(get_current_workspace_id),
    db: Session = Depends(get_db)
):
    """Start an agent by calling Anthropic Managed Agents API."""
    agent = db.query(Agent).filter(
        Agent.id == agent_id,
        Agent.workspace_id == workspace_id
    ).first()
    
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    if agent.status.value == "running":
        raise HTTPException(status_code=400, detail="Agent is already running")
    
    # Create task record
    task_id = str(uuid.uuid4())
    db_task = Task(
        id=task_id,
        agent_id=agent_id,
        anthropic_job_id=None,  # Will be populated by anthropic
        status="pending"
    )
    db.add(db_task)
    db.commit()
    
    # Call Anthropic Managed Agents (mock for now)
    try:
        async with httpx.AsyncClient() as client:
            # Placeholder for actual Anthropic API call
            response = await client.post(
                "https://api.anthropic.com/v1/managed-agents",
                headers={"Authorization": f"Bearer {os.getenv('ANTHROPIC_API_KEY')}"},
                json={
                    "prompt": agent.prompt,
                    "job_id": task_id
                }
            )
            
            if response.status_code == 200:
                anthropic_job_id = response.json().get("job_id")
                db_task.anthropic_job_id = anthropic_job_id
                agent.status = "running"
                db.commit()
                
                return {
                    "message": "Agent started successfully",
                    "task_id": task_id,
                    "anthropic_job_id": anthropic_job_id
                }
            else:
                db_task.status = "failed"
                agent.status = "error"
                db.commit()
                raise HTTPException(status_code=500, detail="Failed to start agent")
                
    except Exception as e:
        db_task.status = "failed"
        agent.status = "error"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Failed to start agent: {str(e)}")

@router.patch("/agents/{agent_id}/stop", response_model=dict)
async def stop_agent(
    agent_id: str,
    workspace_id: str = Depends(get_current_workspace_id),
    db: Session = Depends(get_db)
):
    """Stop a running agent."""
    agent = db.query(Agent).filter(
        Agent.id == agent_id,
        Agent.workspace_id == workspace_id
    ).first()
    
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    if agent.status.value != "running":
        raise HTTPException(status_code=400, detail="Agent is not running")
    
    # Get the running task
    running_task = db.query(Task).filter(
        Task.agent_id == agent_id,
        Task.status == "in_progress"
    ).first()
    
    if running_task and running_task.anthropic_job_id:
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"https://api.anthropic.com/v1/managed-agents/{running_task.anthropic_job_id}/cancel",
                    headers={"Authorization": f"Bearer {os.getenv('ANTHROPIC_API_KEY')}"}
                )
                
                if response.status_code == 200:
                    running_task.status = "cancelled"
                    agent.status = "stopped"
                    db.commit()
                    return {"message": "Agent stopped successfully"}
                else:
                    raise HTTPException(status_code=500, detail="Failed to stop agent")
                    
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to stop agent: {str(e)}")
    
    # Update status if no running task found
    agent.status = "stopped"
    db.commit()
    return {"message": "Agent stopped"}

@router.get("/agents", response_model=List[AgentResponse])
async def list_agents(
    workspace_id: str = Depends(get_current_workspace_id),
    db: Session = Depends(get_db)
):
    """List all agents for the current workspace with runtime status."""
    agents = db.query(Agent).filter(Agent.workspace_id == workspace_id).all()
    return [AgentResponse.from_orm(agent) for agent in agents]

@router.get("/agents/{agent_id}/tasks", response_model=TaskListResponse)
async def get_agent_tasks(
    agent_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    workspace_id: str = Depends(get_current_workspace_id),
    db: Session = Depends(get_db)
):
    """Get paginated tasks/log entries for a specific agent."""
    agent = db.query(Agent).filter(
        Agent.id == agent_id,
        Agent.workspace_id == workspace_id
    ).first()
    
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    offset = (page - 1) * per_page
    
    tasks = db.query(Task).filter(Task.agent_id == agent_id).order_by(
        Task.created_at.desc()
    ).offset(offset).limit(per_page).all()
    
    total = db.query(Task).filter(Task.agent_id == agent_id).count()
    
    return TaskListResponse(
        tasks=[TaskResponse.from_orm(task) for task in tasks],
        total=total,
        page=page,
        per_page=per_page
    )