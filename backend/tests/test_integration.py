import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.models.user import User
from app.models.agent import Agent
from app.models.task import Task
from app.models.credit import Credit
from app.auth import create_access_token

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def test_user():
    db = TestingSessionLocal()
    user = User(email="test@example.com", hashed_password="hashed")
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Add credits
    credit = Credit(user_id=user.id, amount=100)
    db.add(credit)
    db.commit()
    
    yield user
    db.close()

@pytest.fixture
def auth_headers(test_user):
    token = create_access_token({"sub": str(test_user.id)})
    return {"Authorization": f"Bearer {token}"}

class TestIntegration:
    
    @patch('app.services.anthropic_service.AnthropicClient')
    def test_start_agent_returns_201_with_queued_status(self, mock_anthropic, client, auth_headers, test_user):
        """Test that /start returns 201 with job_ref and QUEUED status"""
        # Mock Anthropic client
        mock_client = MagicMock()
        mock_client.start_agent.return_value = ("test-job-ref", "QUEUED")
        mock_anthropic.return_value = mock_client
        
        payload = {
            "prompt": "Process monthly bookkeeping",
            "agent_type": "bookkeeping"
        }
        
        response = client.post("/api/agents/start", json=payload, headers=auth_headers)
        
        assert response.status_code == 201
        data = response.json()
        assert "job_ref" in data
        assert data["job_ref"] == "test-job-ref"
        assert data["status"] == "QUEUED"
        
    @patch('app.services.anthropic_service.AnthropicClient')
    def test_agent_create_to_running_flow(self, mock_anthropic, client, auth_headers, test_user):
        """Test complete flow from agent creation to RUNNING status"""
        # Mock Anthropic to return QUEUED then RUNNING
        mock_client = MagicMock()
        mock_client.start_agent.return_value = ("job-123", "QUEUED")
        mock_client.get_agent_status.return_value = "RUNNING"
        mock_anthropic.return_value = mock_client
        
        # 1. Create agent
        create_response = client.post("/api/agents/start", 
            json={"prompt": "Monthly bookkeeping tasks", "agent_type": "bookkeeping"},
            headers=auth_headers
        )
        assert create_response.status_code == 201
        job_ref = create_response.json()["job_ref"]
        agent_id = create_response.json()["agent_id"]
        
        # 2. Check if task was created with credit cost
        db = TestingSessionLocal()
        task = db.query(Task).filter(Task.agent_id == agent_id).first()
        assert task is not None
        assert task.cost == 2.0  # 2 credits as specified
        
        # 3. Verify credit deduction
        credit = db.query(Credit).filter(Credit.user_id == test_user.id).first()
        assert credit.amount == 98  # 100 - 2 = 98
        
        db.close()
        
        # 4. Simulate agent status check showing RUNNING
        status_response = client.get(f"/api/agents/{agent_id}/status", headers=auth_headers)
        assert status_response.status_code == 200
        assert status_response.json()["status"] == "RUNNING"

    @patch('app.services.anthropic_service.AnthropicClient')
    def test_credit_deduction_mismatch(self, mock_anthropic, client, auth_headers, test_user):
        """Test that credit calculation errors are handled"""
        mock_client = MagicMock()
        mock_client.start_agent.return_value = ("job-credit-test", "QUEUED")
        mock_anthropic.return_value = mock_client
        
        # Start with 5 credits
        db = TestingSessionLocal()
        credit = db.query(Credit).filter(Credit.user_id == test_user.id).first()
        credit.amount = 5.0
        db.commit()
        
        # Try to start agent (cost should be 2 credits, so should succeed)
        response = client.post("/api/agents/start", 
            json={"prompt": "Test bookkeeping", "agent_type": "bookkeeping"},
            headers=auth_headers
        )
        assert response.status_code == 201
        
        # Verify credit deduction
        db.refresh(credit)
        assert credit.amount == 3.0  # 5 - 2 = 3
        
        db.close()

    def test_insufficient_credits_error(self, client, auth_headers, test_user):
        """Test error handling when user has insufficient credits"""
        db = TestingSessionLocal()
        credit = db.query(Credit).filter(Credit.user_id == test_user.id).first()
        credit.amount = 1.0  # Less than required 2 credits
        db.commit()
        
        response = client.post("/api/agents/start", 
            json={"prompt": "Test task", "agent_type": "bookkeeping"},
            headers=auth_headers
        )
        assert response.status_code == 400
        assert "Insufficient credits" in response.json()["detail"]
        
        db.close()