# 🧠 SynapseOS Backend
> **AI-Native Enterprise Decision Intelligence Platform**
> **Microsoft Hackathon — Notion Track**
> **Team**: AlgoCraft (Team ID: `OCD3688CD879`, IMS Engineering College)

---

## 📌 Project Overview
SynapseOS transforms enterprise operations from isolated task automation into **intelligent decision orchestration**. It links specialized AI agents (Strategy, Finance, Engineering, Risk, Customer Success) with **Notion as the Enterprise Brain**, enabling automated policy lookup, structured human-in-the-loop approvals inside Notion, and decision memory logging.

---

## 📁 Folder Structure
```
synapseos/
├── app/
│   ├── main.py                  # FastAPI Application Entry Point
│   ├── config.py                # App Configuration & Environment loader
│   ├── models/                  # Pydantic Schemas (Request, Notion models)
│   ├── agents/                  # Multi-Agent Engine (Strategy, Finance, Eng, Risk, Customer)
│   ├── services/                # Notion API, LLM Service, Execution Engine
│   ├── database/                # Memory & Persistent Storage
│   └── api/                     # REST API Routes & Webhooks
├── tests/                       # Automated API Test Suite
├── .env.example                 # Environment variables template
├── requirements.txt             # Python Package Dependencies
├── start_server.py              # Quick server runner
└── README.md                    # Setup & Usage Guide
```

---

## ⚡ Quick Start Guide (VS Code)

### 1. Open Project in VS Code
Open VS Code, click **File > Open Folder...**, and select the `synapseos` folder.

### 2. Create Virtual Environment & Install Dependencies
Open VS Code Terminal (`Ctrl + ~`) and run:

```bash
# Create Virtual Environment
python -m venv venv

# Activate Virtual Environment
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Mac/Linux:
# source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt
```

### 3. Set Up Environment Variables
Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```
*Note: The backend works out-of-the-box with built-in Notion Enterprise Brain simulation and LLM fallback engine even before inserting API keys!*

---

## 🚀 Running the Backend Server

To start the server with auto-reload:

```bash
python start_server.py
```
Or:
```bash
uvicorn app.main:app --reload --port 8000
```

Access the **Interactive API Documentation** in your browser:
👉 **`http://localhost:8000/docs`**

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Platform Info & Status |
| `POST` | `/api/requests` | Submit a new Business Request (Budget, Hiring, Launch) |
| `GET` | `/api/requests` | List all Business Requests & statuses |
| `GET` | `/api/requests/{id}` | Get specific request details, agent reasoning & audit log |
| `POST` | `/api/requests/{id}/orchestrate` | Trigger multi-agent collaboration & Notion sync |
| `POST` | `/api/requests/{id}/approve` | Human approval trigger (runs Teams, GitHub, Outlook actions) |
| `POST` | `/api/requests/{id}/reject` | Reject request & log to Notion EDMG |
| `GET` | `/api/notion/sops` | Fetch enterprise policies synced from Notion |
| `GET` | `/api/notion/status` | Check Notion integration connectivity |
| `GET` | `/api/agents` | List active specialized AI agent network |
| `POST` | `/api/webhooks/notion-approval` | Webhook endpoint for Notion page approval callbacks |

---

## 🧪 Running Automated Tests

Run the test suite with `pytest`:
```bash
pytest tests/
```

---

## 🎯 How Notion Integration Works in SynapseOS
1. **Knowledge Retrieval**: Reads policies, SOPs, and historical decisions from Notion.
2. **Human Governance**: Pushes approval cards to Notion where enterprise managers can approve or reject.
3. **Enterprise Decision Memory Graph (EDMG)**: Stores the final decision, agent reasoning, and audit trail in Notion so future AI runs learn from past decisions.
