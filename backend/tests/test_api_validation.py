import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.models.user import User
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

class TestAPIValidation:
    
    def test_prompt_length_validation_long_text(self, client, auth_headers):
        """Test that prompts longer than 2000 characters are rejected"""
        long_prompt = "x" * 2001
        response = client.post(
            "/api/agents/start",
            json={"prompt": long_prompt, "agent_type": "bookkeeping"},
            headers=auth_headers
        )
        assert response.status_code == 422
        assert "Prompt too long" in response.json()["detail"][0]["msg"]

    def test_prompt_length_validation_boundary(self, client, auth_headers):
        """Test that exactly 2000 character prompts are accepted"""
        boundary_prompt = "x" * 2000
        response = client.post(
            "/api/agents/start",
            json={"prompt": boundary_prompt, "agent_type": "bookkeeping"},
            headers=auth_headers
        )
        assert response.status_code == 201

    def test_missing_prompt_validation(self, client, auth_headers):
        """Test that missing prompt field is rejected"""
        response = client.post(
            "/api/agents/start",
            json={"agent_type": "bookkeeping"},
            headers=auth_headers
        )
        assert response.status_code == 422

    def test_invalid_agent_type(self, client, auth_headers):
        """Test that invalid agent types are rejected"""
        response = client.post(
            "/api/agents/start",
            json={"prompt": "test prompt", "agent_type": "invalid"},
            headers=auth_headers
        )
        assert response.status_code == 422