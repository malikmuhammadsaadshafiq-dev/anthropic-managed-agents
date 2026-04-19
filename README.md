# Anthropic Managed Agents - Business Helper

A modern SaaS platform that enables businesses to create and manage AI agents powered by Anthropic's Claude API. Users can commission AI agents to perform complex business tasks with a simple, intuitive interface.

## 🚀 Problem Solved

**The Challenge**: Businesses struggle with complex AI integration and managing domain-specific tasks across multiple tools and platforms.

**Our Solution**: A unified platform where non-technical users can simply describe business tasks in natural language and have AI agents execute them automatically. No integration headaches, no technical complexity - just describe what you need and get results.

## 🏗️ Architecture Overview

```svg
<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="800" height="600" fill="#f8fafc"/>
  
  <!-- Frontend Layer -->
  <rect x="50" y="50" width="700" height="80" rx="10" fill="#3b82f6" opacity="0.9"/>
  <text x="400" y="95" text-anchor="middle" fill="white" font-size="16" font-weight="bold">Next.js Frontend (Vercel)</text>
  
  <!-- User -->
  <circle cx="400" cy="20" r="15" fill="#10b981"/>
  <text x="400" y="25" text-anchor="middle" fill="white" font-size="10">User</text>
  <path d="M 400 35 L 400 50" stroke="#6b7280" stroke-width="2"/>
  
  <!-- API Layer -->
  <rect x="150" y="180" width="500" height="80" rx="10" fill="#8b5cf6" opacity="0.9"/>
  <text x="400" y="225" text-anchor="middle" fill="white" font-size="16" font-weight="bold">FastAPI Backend (Railway)</text>
  
  <!-- Database -->
  <rect x="300" y="340" width="200" height="60" rx="10" fill="#f59e0b" opacity="0.9"/>
  <text x="400" y="375" text-anchor="middle" fill="white" font-size="14" font-weight="bold">PostgreSQL</text>
  
  <!-- Anthropic -->
  <rect x="600" y="300" width="150" height="60" rx="10" fill="#ef4444" opacity="0.9"/>
  <text x="675" y="335" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Anthropic API</text>
  
  <!-- Connections -->
  <path d="M 400 130 L 400 180" stroke="#6b7280" stroke-width="2"/>
  <path d="M 400 260 L 400 340" stroke="#6b7280" stroke-width="2"/>
  <path d="M 500 220 L 600 330" stroke="#6b7280" stroke-width="2"/>
  
  <!-- Labels -->
  <text x="450" y="155" text-anchor="middle" fill="#374151" font-size="12">REST API</text>
  <text x="350" y="315" text-anchor="middle" fill="#374151" font-size="12">SQLAlchemy</text>
  <text x="550" y="270" text-anchor="middle" fill="#374151" font-size="12">AI Processing</text>
  
  <!-- Tech Stack -->
  <text x="400" y="470" text-anchor="middle" fill="#374151" font-size="14" font-weight="bold">Tech Stack: Next.js + TypeScript + FastAPI + PostgreSQL + TailwindCSS</text>
  
  <!-- Components -->
  <text x="400" y="500" text-anchor="middle" fill="#6b7280" font-size="12">
    Agent Creation Wizard • Task Management • Credit System • Real-time Updates
  </text>
</svg>
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+ with pip
- Git
- Anthropic API key

### Local Development Setup

**1. Clone the Repository**
```bash
git clone [repository-url]
cd anthropic-managed-agents
```

**2. Frontend Setup**
```bash
cd frontend
npm install

# Create .env.local
NEXTAUTH_SECRET=your-jwt-secret
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**3. Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env
DATABASE_URL=sqlite:///./app.db
ANTHROPIC_API_KEY=your-anthropic-key
JWT_SECRET_KEY=your-jwt-secret
```

**4. Database Setup**
```bash
python -c "from app.database import engine; from app.models import Base; Base.metadata.create_all(bind=engine)"
```

**5. Run Development Servers**
```bash
# Terminal 1 - Backend
uvicorn app.main:app --reload --port 8000

# Terminal 2 - Frontend
npm run dev
```

## 📚 API Documentation

### Base URL
- Production: `https://api.yourdomain.com`
- Development: `http://localhost:8000`

### Authentication
All endpoints (except auth) require JWT token via Bearer authorization header.

### Core Endpoints

#### **POST** /api/agents
Create a new AI agent for a task.
```json
{
  "type": "bookkeeping",
  "prompt": "Process these receipts and categorize expenses...",
  "parameters": {}
}
```

#### **GET** /api/agents
List all agents for current workspace.

#### **POST** /api/agents/{agent_id}/execute
Execute the agent task with uploaded files.

#### **GET** /api/agents/{agent_id}/status
Get real-time task status updates.

#### **GET** /api/workspace/tasks
Get task history with cost tracking.

#### **POST** /api/auth/token
Get JWT token for authentication.

## 🖥️ Screenshots & Features

### Agent Creation Wizard
- **Multi-step guided process** for creating AI agents
- **Real-time cost calculation** (2 credits per agent execution)
- **Drag-and-drop file uploads** with preview
- **Previous task examples** for reference

### Dashboard
- **Task history** with status indicators
- **Credit balance** and usage analytics
- **Real-time updates** via polling
- **Filter and search** capabilities

### Task Detail View
- **Detailed progress** tracking with rich logs
- **Download results** when completed
- **Cost breakdown** and analytics
- **Retry and duplicate** functionality

## 🔧 Development Commands

### Frontend
```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run test         # Run Jest tests
npm run cypress      # E2E testing
```

### Backend
```bash
pytest               # Run all tests
pytest --cov=app     # Coverage report
black app/           # Code formatting
flake8 app/          # Linting
```

## 🏗️ Deployment

### Frontend (Vercel)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=[REPO-URL]&env=NEXT_PUBLIC_API_URL,NEXTAUTH_SECRET)

### Backend (Railway)
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=[TEMPLATE-URL])

## 📊 Monitoring & Logs

- **SOC-2 compliant logging**: All Anthropic API interactions logged
- **Monthly CSV exports** available via `/api/settings/logs`
- **Real-time health checks** at `/api/health`
- **Error tracking** via Sentry integration

## 📄 License

MIT License - feel free to use this for your own projects!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 🆘 Support

- [Issues](https://github.com/[USERNAME]/anthropic-managed-agents/issues)
- [Discussions](https://github.com/[USERNAME]/anthropic-managed-agents/discussions)
- [Documentation Wiki](https://github.com/[USERNAME]/anthropic-managed-agents/wiki)