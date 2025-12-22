from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Response, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'tc-sentinel-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 168  # 7 days

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI(title="TC Sentinel API", version="1.0.0")
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    role: str = "agent"

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    role: str
    picture: Optional[str] = None
    created_at: str

class TransactionCreate(BaseModel):
    property_address: str
    buyer_name: str
    seller_name: str
    listing_price: float
    closing_date: str
    agent_id: Optional[str] = None
    status: str = "pending"

class TransactionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str
    property_address: str
    buyer_name: str
    seller_name: str
    listing_price: float
    closing_date: str
    agent_id: Optional[str] = None
    status: str
    health_score: int
    risk_level: str
    created_at: str
    updated_at: str

class DocumentCreate(BaseModel):
    transaction_id: str
    name: str
    doc_type: str
    content: str

class DocumentResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    document_id: str
    transaction_id: str
    name: str
    doc_type: str
    status: str
    ai_analysis: Optional[Dict[str, Any]] = None
    issues: List[str] = []
    created_at: str

class DeadlineCreate(BaseModel):
    transaction_id: str
    title: str
    due_date: str
    priority: str = "medium"
    description: Optional[str] = None

class DeadlineResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    deadline_id: str
    transaction_id: str
    title: str
    due_date: str
    priority: str
    status: str
    description: Optional[str] = None
    alerts_sent: List[str] = []
    created_at: str

class StakeholderCreate(BaseModel):
    transaction_id: str
    name: str
    role: str
    email: str
    phone: Optional[str] = None

class StakeholderResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    stakeholder_id: str
    transaction_id: str
    name: str
    role: str
    email: str
    phone: Optional[str] = None
    last_contact: Optional[str] = None
    status: str = "active"

class RiskAlert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    alert_id: str
    transaction_id: str
    alert_type: str
    severity: str
    message: str
    recommendation: str
    created_at: str
    resolved: bool = False

class AIAnalysisRequest(BaseModel):
    document_content: str
    document_type: str

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(
    authorization: Optional[str] = Header(None),
    request: Request = None
) -> dict:
    token = None
    
    # Try Authorization header first
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
    
    # Try cookie as fallback
    if not token and request:
        token = request.cookies.get("session_token")
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Check if it's a JWT token
    if token.startswith("eyJ"):
        payload = decode_jwt_token(token)
        user = await db.users.find_one({"user_id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    
    # Check if it's a session token (Google OAuth)
    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

def parse_datetime_with_tz(date_str: str) -> datetime:
    """Parse datetime string and ensure it has UTC timezone"""
    if not date_str:
        return datetime.now(timezone.utc)
    try:
        # Handle various formats
        date_str = date_str.replace("Z", "+00:00")
        dt = datetime.fromisoformat(date_str)
        # If naive, assume UTC
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except (ValueError, TypeError):
        return datetime.now(timezone.utc)

def calculate_health_score(transaction: dict, deadlines: list, documents: list) -> int:
    score = 100
    
    # Reduce score for overdue deadlines
    now = datetime.now(timezone.utc)
    for deadline in deadlines:
        try:
            due_date = parse_datetime_with_tz(deadline.get("due_date", ""))
            if deadline.get("status") != "completed" and due_date < now:
                score -= 15
        except Exception:
            pass
    
    # Reduce score for documents with issues
    for doc in documents:
        if doc.get("issues"):
            score -= 5 * len(doc.get("issues", []))
    
    # Reduce score based on status
    status_penalties = {"at_risk": 20, "delayed": 15, "pending_review": 10}
    score -= status_penalties.get(transaction.get("status", ""), 0)
    
    return max(0, min(100, score))

def calculate_risk_level(health_score: int) -> str:
    if health_score >= 80:
        return "low"
    elif health_score >= 60:
        return "medium"
    elif health_score >= 40:
        return "high"
    return "critical"

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    hashed_pw = hash_password(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "password": hashed_pw,
        "name": user_data.name,
        "role": user_data.role,
        "picture": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    token = create_jwt_token(user_id, user_data.email)
    
    return {
        "token": token,
        "user": {
            "user_id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "role": user_data.role,
            "created_at": user_doc["created_at"]
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user.get("password", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(user["user_id"], user["email"])
    
    response.set_cookie(
        key="session_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=JWT_EXPIRATION_HOURS * 3600,
        path="/"
    )
    
    return {
        "token": token,
        "user": {
            "user_id": user["user_id"],
            "email": user["email"],
            "name": user["name"],
            "role": user.get("role", "agent"),
            "picture": user.get("picture"),
            "created_at": user["created_at"]
        }
    }

@api_router.post("/auth/session")
async def process_google_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        session_data = resp.json()
    
    email = session_data.get("email")
    name = session_data.get("name")
    picture = session_data.get("picture")
    session_token = session_data.get("session_token")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": name, "picture": picture}}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "role": "agent",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_doc)
    
    # Store session
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.update_one(
        {"user_id": user_id},
        {"$set": {
            "session_token": session_token,
            "expires_at": expires_at.isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        }},
        upsert=True
    )
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 3600,
        path="/"
    )
    
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password": 0})
    return {"user": user}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "user_id": current_user["user_id"],
        "email": current_user["email"],
        "name": current_user["name"],
        "role": current_user.get("role", "agent"),
        "picture": current_user.get("picture"),
        "created_at": current_user.get("created_at")
    }

@api_router.post("/auth/logout")
async def logout(response: Response, request: Request):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# ==================== TRANSACTIONS ENDPOINTS ====================

@api_router.get("/transactions", response_model=List[TransactionResponse])
async def get_transactions(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user.get("role") == "agent":
        query["agent_id"] = current_user["user_id"]
    
    transactions = await db.transactions.find(query, {"_id": 0}).to_list(1000)
    
    for tx in transactions:
        deadlines = await db.deadlines.find({"transaction_id": tx["transaction_id"]}, {"_id": 0}).to_list(100)
        documents = await db.documents.find({"transaction_id": tx["transaction_id"]}, {"_id": 0}).to_list(100)
        tx["health_score"] = calculate_health_score(tx, deadlines, documents)
        tx["risk_level"] = calculate_risk_level(tx["health_score"])
    
    return transactions

@api_router.post("/transactions", response_model=TransactionResponse)
async def create_transaction(tx_data: TransactionCreate, current_user: dict = Depends(get_current_user)):
    transaction_id = f"tx_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    tx_doc = {
        "transaction_id": transaction_id,
        "property_address": tx_data.property_address,
        "buyer_name": tx_data.buyer_name,
        "seller_name": tx_data.seller_name,
        "listing_price": tx_data.listing_price,
        "closing_date": tx_data.closing_date,
        "agent_id": tx_data.agent_id or current_user["user_id"],
        "status": tx_data.status,
        "health_score": 100,
        "risk_level": "low",
        "created_at": now,
        "updated_at": now
    }
    
    await db.transactions.insert_one(tx_doc)
    
    # Create default deadlines
    closing_date = parse_datetime_with_tz(tx_data.closing_date)
    default_deadlines = [
        {"title": "Inspection Deadline", "days_before": 14, "priority": "high"},
        {"title": "Appraisal Deadline", "days_before": 21, "priority": "high"},
        {"title": "Loan Approval Deadline", "days_before": 10, "priority": "critical"},
        {"title": "Final Walkthrough", "days_before": 1, "priority": "medium"},
    ]
    
    for dl in default_deadlines:
        due_date = closing_date - timedelta(days=dl["days_before"])
        await db.deadlines.insert_one({
            "deadline_id": f"dl_{uuid.uuid4().hex[:12]}",
            "transaction_id": transaction_id,
            "title": dl["title"],
            "due_date": due_date.isoformat(),
            "priority": dl["priority"],
            "status": "pending",
            "description": None,
            "alerts_sent": [],
            "created_at": now
        })
    
    return TransactionResponse(**{k: v for k, v in tx_doc.items() if k != "_id"})

@api_router.get("/transactions/{transaction_id}", response_model=TransactionResponse)
async def get_transaction(transaction_id: str, current_user: dict = Depends(get_current_user)):
    tx = await db.transactions.find_one({"transaction_id": transaction_id}, {"_id": 0})
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    deadlines = await db.deadlines.find({"transaction_id": transaction_id}, {"_id": 0}).to_list(100)
    documents = await db.documents.find({"transaction_id": transaction_id}, {"_id": 0}).to_list(100)
    tx["health_score"] = calculate_health_score(tx, deadlines, documents)
    tx["risk_level"] = calculate_risk_level(tx["health_score"])
    
    return tx

@api_router.put("/transactions/{transaction_id}")
async def update_transaction(transaction_id: str, updates: dict, current_user: dict = Depends(get_current_user)):
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.transactions.update_one(
        {"transaction_id": transaction_id},
        {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"message": "Transaction updated"}

# ==================== DOCUMENTS ENDPOINTS ====================

@api_router.get("/documents", response_model=List[DocumentResponse])
async def get_documents(transaction_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if transaction_id:
        query["transaction_id"] = transaction_id
    
    documents = await db.documents.find(query, {"_id": 0}).to_list(1000)
    return documents

@api_router.post("/documents", response_model=DocumentResponse)
async def create_document(doc_data: DocumentCreate, current_user: dict = Depends(get_current_user)):
    document_id = f"doc_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    doc = {
        "document_id": document_id,
        "transaction_id": doc_data.transaction_id,
        "name": doc_data.name,
        "doc_type": doc_data.doc_type,
        "content": doc_data.content,
        "status": "pending_review",
        "ai_analysis": None,
        "issues": [],
        "created_at": now
    }
    
    await db.documents.insert_one(doc)
    return DocumentResponse(**{k: v for k, v in doc.items() if k not in ["_id", "content"]})

@api_router.post("/documents/{document_id}/analyze")
async def analyze_document(document_id: str, current_user: dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"document_id": document_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    if not EMERGENT_LLM_KEY:
        # Mock analysis if no API key
        analysis = {
            "summary": "Document analysis completed",
            "compliance_status": "needs_review",
            "issues_found": ["Missing signature on page 3", "Date discrepancy in section 4"],
            "recommendations": ["Verify seller signature", "Confirm closing date matches contract"]
        }
        issues = analysis["issues_found"]
    else:
        try:
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=f"doc_analysis_{document_id}",
                system_message="""You are TC Sentinel's AI Document Analyzer. Analyze real estate documents for:
1. Missing signatures or initials
2. Date discrepancies
3. RESPA/TILA compliance issues
4. Missing required disclosures
5. Conflicting terms

Respond with JSON containing: summary, compliance_status (compliant/needs_review/non_compliant), issues_found (array), recommendations (array)"""
            ).with_model("openai", "gpt-5.1")
            
            response = await chat.send_message(UserMessage(
                text=f"Analyze this {doc['doc_type']} document:\n\n{doc.get('content', 'No content provided')}"
            ))
            
            import json
            try:
                analysis = json.loads(response)
            except:
                analysis = {
                    "summary": response[:500],
                    "compliance_status": "needs_review",
                    "issues_found": [],
                    "recommendations": []
                }
            issues = analysis.get("issues_found", [])
        except Exception as e:
            logger.error(f"AI analysis error: {e}")
            analysis = {"error": str(e), "summary": "Analysis failed"}
            issues = []
    
    await db.documents.update_one(
        {"document_id": document_id},
        {"$set": {
            "ai_analysis": analysis,
            "issues": issues,
            "status": "reviewed"
        }}
    )
    
    return {"document_id": document_id, "analysis": analysis}

# ==================== DEADLINES ENDPOINTS ====================

@api_router.get("/deadlines", response_model=List[DeadlineResponse])
async def get_deadlines(transaction_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if transaction_id:
        query["transaction_id"] = transaction_id
    
    deadlines = await db.deadlines.find(query, {"_id": 0}).to_list(1000)
    return deadlines

@api_router.post("/deadlines", response_model=DeadlineResponse)
async def create_deadline(dl_data: DeadlineCreate, current_user: dict = Depends(get_current_user)):
    deadline_id = f"dl_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    deadline = {
        "deadline_id": deadline_id,
        "transaction_id": dl_data.transaction_id,
        "title": dl_data.title,
        "due_date": dl_data.due_date,
        "priority": dl_data.priority,
        "status": "pending",
        "description": dl_data.description,
        "alerts_sent": [],
        "created_at": now
    }
    
    await db.deadlines.insert_one(deadline)
    return DeadlineResponse(**{k: v for k, v in deadline.items() if k != "_id"})

@api_router.put("/deadlines/{deadline_id}")
async def update_deadline(deadline_id: str, updates: dict, current_user: dict = Depends(get_current_user)):
    result = await db.deadlines.update_one(
        {"deadline_id": deadline_id},
        {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Deadline not found")
    return {"message": "Deadline updated"}

# ==================== STAKEHOLDERS ENDPOINTS ====================

@api_router.get("/stakeholders", response_model=List[StakeholderResponse])
async def get_stakeholders(transaction_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if transaction_id:
        query["transaction_id"] = transaction_id
    
    stakeholders = await db.stakeholders.find(query, {"_id": 0}).to_list(1000)
    return stakeholders

@api_router.post("/stakeholders", response_model=StakeholderResponse)
async def create_stakeholder(sh_data: StakeholderCreate, current_user: dict = Depends(get_current_user)):
    stakeholder_id = f"sh_{uuid.uuid4().hex[:12]}"
    
    stakeholder = {
        "stakeholder_id": stakeholder_id,
        "transaction_id": sh_data.transaction_id,
        "name": sh_data.name,
        "role": sh_data.role,
        "email": sh_data.email,
        "phone": sh_data.phone,
        "last_contact": None,
        "status": "active"
    }
    
    await db.stakeholders.insert_one(stakeholder)
    return StakeholderResponse(**{k: v for k, v in stakeholder.items() if k != "_id"})

# ==================== RISK RADAR ENDPOINTS ====================

@api_router.get("/risks/alerts")
async def get_risk_alerts(current_user: dict = Depends(get_current_user)):
    alerts = await db.risk_alerts.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return alerts

@api_router.post("/risks/scan")
async def scan_risks(current_user: dict = Depends(get_current_user)):
    """Scan all transactions for potential risks"""
    transactions = await db.transactions.find({}, {"_id": 0}).to_list(1000)
    new_alerts = []
    
    for tx in transactions:
        tx_id = tx["transaction_id"]
        deadlines = await db.deadlines.find({"transaction_id": tx_id, "status": "pending"}, {"_id": 0}).to_list(100)
        documents = await db.documents.find({"transaction_id": tx_id}, {"_id": 0}).to_list(100)
        
        now = datetime.now(timezone.utc)
        
        # Check for approaching deadlines
        for dl in deadlines:
            try:
                due_date = parse_datetime_with_tz(dl.get("due_date", ""))
                days_until = (due_date - now).days
                
                if days_until < 0:
                    alert = {
                        "alert_id": f"alert_{uuid.uuid4().hex[:12]}",
                        "transaction_id": tx_id,
                        "alert_type": "deadline_overdue",
                        "severity": "critical",
                        "message": f"Deadline '{dl['title']}' is {abs(days_until)} days overdue",
                        "recommendation": "Immediately contact all parties and reschedule",
                        "created_at": now.isoformat(),
                        "resolved": False
                    }
                    new_alerts.append(alert)
                elif days_until <= 2:
                    alert = {
                        "alert_id": f"alert_{uuid.uuid4().hex[:12]}",
                        "transaction_id": tx_id,
                        "alert_type": "deadline_approaching",
                        "severity": "high",
                        "message": f"Deadline '{dl['title']}' is in {days_until} days",
                        "recommendation": "Send reminder to all stakeholders",
                        "created_at": now.isoformat(),
                        "resolved": False
                    }
                    new_alerts.append(alert)
            except Exception:
                pass
        
        # Check for document issues
        for doc in documents:
            if doc.get("issues"):
                alert = {
                    "alert_id": f"alert_{uuid.uuid4().hex[:12]}",
                    "transaction_id": tx_id,
                    "alert_type": "document_issue",
                    "severity": "medium",
                    "message": f"Document '{doc['name']}' has {len(doc['issues'])} issue(s)",
                    "recommendation": "Review and resolve document issues",
                    "created_at": now.isoformat(),
                    "resolved": False
                }
                new_alerts.append(alert)
    
    if new_alerts:
        await db.risk_alerts.insert_many(new_alerts)
    
    return {"alerts_generated": len(new_alerts), "alerts": new_alerts}

# ==================== ANALYTICS ENDPOINTS ====================

@api_router.get("/analytics/overview")
async def get_analytics_overview(current_user: dict = Depends(get_current_user)):
    transactions = await db.transactions.find({}, {"_id": 0}).to_list(1000)
    deadlines = await db.deadlines.find({}, {"_id": 0}).to_list(5000)
    documents = await db.documents.find({}, {"_id": 0}).to_list(5000)
    alerts = await db.risk_alerts.find({"resolved": False}, {"_id": 0}).to_list(1000)
    
    # Calculate metrics
    total_transactions = len(transactions)
    active_transactions = len([t for t in transactions if t.get("status") not in ["closed", "cancelled"]])
    
    # Calculate average health score
    health_scores = []
    for tx in transactions:
        tx_deadlines = [d for d in deadlines if d.get("transaction_id") == tx.get("transaction_id")]
        tx_docs = [d for d in documents if d.get("transaction_id") == tx.get("transaction_id")]
        health_scores.append(calculate_health_score(tx, tx_deadlines, tx_docs))
    
    avg_health = sum(health_scores) / len(health_scores) if health_scores else 0
    
    # Risk distribution
    risk_distribution = {"low": 0, "medium": 0, "high": 0, "critical": 0}
    for score in health_scores:
        risk_distribution[calculate_risk_level(score)] += 1
    
    # Deadline stats
    now = datetime.now(timezone.utc)
    overdue_deadlines = 0
    upcoming_deadlines = 0
    for dl in deadlines:
        if dl.get("status") == "pending":
            try:
                due_date = parse_datetime_with_tz(dl.get("due_date", ""))
                if due_date < now:
                    overdue_deadlines += 1
                elif (due_date - now).days <= 7:
                    upcoming_deadlines += 1
            except Exception:
                pass
    
    # Document stats
    pending_docs = len([d for d in documents if d.get("status") == "pending_review"])
    docs_with_issues = len([d for d in documents if d.get("issues")])
    
    return {
        "total_transactions": total_transactions,
        "active_transactions": active_transactions,
        "average_health_score": round(avg_health, 1),
        "risk_distribution": risk_distribution,
        "overdue_deadlines": overdue_deadlines,
        "upcoming_deadlines": upcoming_deadlines,
        "pending_documents": pending_docs,
        "documents_with_issues": docs_with_issues,
        "active_alerts": len(alerts)
    }

@api_router.get("/analytics/agents")
async def get_agent_analytics(current_user: dict = Depends(get_current_user)):
    """Get agent performance rankings"""
    agents = await db.users.find({"role": "agent"}, {"_id": 0, "password": 0}).to_list(100)
    transactions = await db.transactions.find({}, {"_id": 0}).to_list(1000)
    
    agent_stats = []
    for agent in agents:
        agent_txs = [t for t in transactions if t.get("agent_id") == agent.get("user_id")]
        closed_txs = [t for t in agent_txs if t.get("status") == "closed"]
        
        agent_stats.append({
            "agent_id": agent["user_id"],
            "name": agent["name"],
            "email": agent["email"],
            "total_transactions": len(agent_txs),
            "closed_transactions": len(closed_txs),
            "success_rate": round(len(closed_txs) / len(agent_txs) * 100, 1) if agent_txs else 0,
            "efficiency_score": min(100, 70 + len(closed_txs) * 5)  # Mock efficiency calculation
        })
    
    # Sort by efficiency score
    agent_stats.sort(key=lambda x: x["efficiency_score"], reverse=True)
    
    return agent_stats

@api_router.get("/analytics/timeline")
async def get_timeline_analytics(current_user: dict = Depends(get_current_user)):
    """Get transaction timeline data for charts"""
    transactions = await db.transactions.find({}, {"_id": 0}).to_list(1000)
    
    # Group by month
    monthly_data = {}
    for tx in transactions:
        created = tx.get("created_at", "")[:7]  # YYYY-MM
        if created:
            if created not in monthly_data:
                monthly_data[created] = {"created": 0, "closed": 0}
            monthly_data[created]["created"] += 1
            if tx.get("status") == "closed":
                monthly_data[created]["closed"] += 1
    
    timeline = [
        {"month": k, "created": v["created"], "closed": v["closed"]}
        for k, v in sorted(monthly_data.items())
    ]
    
    return timeline

# ==================== AI ANALYSIS ENDPOINT ====================

@api_router.post("/ai/analyze")
async def ai_analyze(request: AIAnalysisRequest, current_user: dict = Depends(get_current_user)):
    """General AI analysis endpoint"""
    if not EMERGENT_LLM_KEY:
        return {
            "analysis": "AI analysis unavailable - API key not configured",
            "recommendations": ["Configure EMERGENT_LLM_KEY in environment"]
        }
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"analysis_{uuid.uuid4().hex[:8]}",
            system_message="""You are TC Sentinel's AI Assistant, specialized in real estate transaction coordination. 
Analyze documents and provide insights on compliance, risks, and recommendations.
Be concise but thorough. Format responses clearly."""
        ).with_model("openai", "gpt-5.1")
        
        response = await chat.send_message(UserMessage(
            text=f"Analyze this {request.document_type}:\n\n{request.document_content}"
        ))
        
        return {"analysis": response, "success": True}
    except Exception as e:
        logger.error(f"AI analysis error: {e}")
        return {"analysis": str(e), "success": False}

# ==================== HEALTH CHECK ====================

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include router
app.include_router(api_router)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
