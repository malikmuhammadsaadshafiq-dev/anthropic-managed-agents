# Test Suite for Business Helper Application

## Overview
This test suite provides comprehensive testing for the Anthropic Managed Agents business helper application, covering both backend and frontend components.

## Test Structure

### Backend Tests (Python/FastAPI)
Location: `backend/tests/`

1. **Unit Tests** (`test_api_validation.py`)
   - API validation for prompt length >2000 chars
   - Boundary testing for 2000 character limit
   - Missing parameter validation
   - Invalid agent type rejection

2. **Integration Tests** (`test_integration.py`)
   - Full flow from QUEUED to RUNNING status
   - Credit deduction (2 credits per agent)
   - Insufficient credits error handling
   - Task creation with cost field
   - Anthropic API mocking

### Frontend Tests (Next.js/React)

#### Component Tests (`frontend/__tests__/components/`)
- **AgentCreate.test.js**: Full component testing including:
  - Multi-step wizard navigation
  - Input validation and error handling
  - API integration and loading states
  - Cost display (2 credits for bookkeeping)
  - Back/forward navigation

#### E2E Tests (`frontend/__tests__/e2e/`)
- **login.cy.js**: User authentication flows
- **agent-create.cy.js**: Agent creation wizard
- **credit-deduction.cy.js**: Credit management and cost tracking

## Running Tests

### Backend Tests
```bash
cd backend
pip install -r requirements.txt
pytest tests/ -v --cov=app
```

### Frontend Tests
```bash
# Unit tests
cd frontend
npm test

# E2E tests
npm run cypress:open    # Interactive mode
npm run cypress:run     # Headless CI mode
```

## Test Coverage

### Backend Coverage Requirements
- Minimum 80% code coverage
- All API endpoints tested
- Error handling covered
- Database operations validated

### Frontend Coverage Requirements
- All user flows tested (login, agent creation, credit management)
- Component rendering and interaction
- Error states and edge cases
- Integration with backend APIs

## Key Test Scenarios

### 1. Prompt Length Validation
- **Long prompt rejection**: >2000 characters returns 422
- **Boundary testing**: Exactly 2000 characters accepted
- **Clear error messages**: Users understand the limitation

### 2. Credit Management
- **Successful deduction**: 2 credits charged for bookkeeping agents
- **Insufficient funds**: Proper error handling when balance < 2 credits
- **No duplicate charges**: Toggle on/off doesn't re-charge
- **Cost tracking**: Task rows contain correct cost field

### 3. Agent Status Flow
- **QUEUED → RUNNING progression**: Backend properly simulates job states
- **User visibility**: Dashboard updates reflect status changes
- **Real-time updates**: Status changes reflected in UI

### 4. Edge Cases
- **Network failures**: Graceful handling of API errors
- **Session timeout**: Login requirement enforced
- **Validation edge cases**: Empty prompts, special characters

## Environment Setup
- Backend: SQLite test database with mock data
- Frontend: Test environment with mock API calls
- E2E: Complete application stack in test mode

## CI/CD Integration
Tests are designed to run in CI environments with:
- Database migrations before tests
- Environment variable configuration
- Headless browser testing
- Coverage reporting
- Fail-fast on critical test failures