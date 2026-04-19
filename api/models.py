from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Integer, Numeric, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import enum

Base = declarative_base()

# Enum definitions
class AgentStatus(enum.Enum):
    IDLE = "idle"
    RUNNING = "running"
    STOPPED = "stopped"
    ERROR = "error"

class TaskStatus(enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

# SQLAlchemy Models
class Workspace(Base):
    __tablename__ = "workspaces"
    
    id = Column(String, primary_key=True, index=True)
    plan = Column(String, nullable=False)
    seats = Column(Integer, default=1)
    credits = Column(Numeric(10, 2), default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    agents = relationship("Agent", back_populates="workspace")

class Agent(Base):
    __tablename__ = "agents"
    
    id = Column(String, primary_key=True, index=True)
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=False)
    prompt = Column(Text, nullable=False)
    status = Column(Enum(AgentStatus), default=AgentStatus.IDLE)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    workspace = relationship("Workspace", back_populates="agents")
    tasks = relationship("Task", back_populates="agent", order_by="desc(Task.created_at)")

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(String, primary_key=True, index=True)
    agent_id = Column(String, ForeignKey("agents.id"), nullable=False)
    anthropic_job_id = Column(String, nullable=True)
    status = Column(Enum(TaskStatus), default=TaskStatus.PENDING)
    result_json = Column(JSON, nullable=True)
    cost = Column(Numeric(10, 4), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    agent = relationship("Agent", back_populates="tasks")

# Pydantic Models
class AgentCreate(BaseModel):
    prompt: str = Field(..., max_length=2000, description="Prompt must be 2000 characters or less")

class AgentResponse(BaseModel):
    id: str
    workspace_id: str
    prompt: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class TaskResponse(BaseModel):
    id: str
    agent_id: str
    anthropic_job_id: Optional[str] = None
    status: str
    result_json: Optional[dict] = None
    cost: Optional[float] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class TaskListResponse(BaseModel):
    tasks: List[TaskResponse]
    total: int
    page: int
    per_page: int

class WorkspaceBillingResponse(BaseModel):
    current_seats: int
    usage_sku: str
    credits_remaining: float
    plan: str