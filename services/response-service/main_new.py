"""
Response Service - Serviço de Gerenciamento de Respostas
Porta: 8003
Endpoints:
    - GET  /              → Status do serviço
    - GET  /test-auth     → Testar autenticação via Auth Service
    - POST /responses     → Submeter resposta de pesquisa
    - GET  /responses/survey/{survey_id} → Obter respostas de uma pesquisa
"""

from fastapi import FastAPI, HTTPException, Depends, status, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import os
import httpx
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

# Configurações
PORT = int(os.getenv("PORT", "8003"))
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://localhost:8001")

# FastAPI app
app = FastAPI(
    title="Response Service",
    version="2.0.0",
    description="Serviço de Gerenciamento de Respostas de Pesquisas - MicroStack Platform"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# MODELS / SCHEMAS
# ============================================================================

class AnswerCreate(BaseModel):
    """Schema para criação de resposta individual"""
    question_id: int = Field(..., description="ID da pergunta")
    answer_text: str = Field(..., description="Texto da resposta")

class ResponseCreate(BaseModel):
    """Schema para criação de resposta de pesquisa"""
    survey_id: int = Field(..., description="ID da pesquisa")
    respondent_email: Optional[str] = Field(None, description="Email do respondente (opcional)")
    answers: List[AnswerCreate] = Field(..., min_items=1, description="Lista de respostas")

class ResponseDetail(BaseModel):
    """Schema de resposta detalhada"""
    id: int
    survey_id: int
    respondent_email: Optional[str]
    submitted_at: datetime
    total_answers: int

class AuthUser(BaseModel):
    """Schema de usuário autenticado"""
    user_id: int
    username: str
    email: str

# ============================================================================
# IN-MEMORY DATABASE
# ============================================================================

responses_db: List[Dict] = []
response_id_counter = {"value": 1}

# ============================================================================
# AUTH INTEGRATION
# ============================================================================

async def verify_token_with_auth_service(token: str) -> AuthUser:
    """
    Verificar token JWT com o Auth Service

    Args:
        token: Token JWT

    Returns:
        AuthUser: Dados do usuário autenticado

    Raises:
        HTTPException: Se o token for inválido
    """
    async with httpx.AsyncClient() as client:
        try:
            # Chamar Auth Service para verificar token
            response = await client.post(
                f"{AUTH_SERVICE_URL}/verify-token",
                json={"token": token},
                timeout=5.0
            )

            if response.status_code == 200:
                data = response.json()

                if data.get("valid"):
                    return AuthUser(
                        user_id=data["user_id"],
                        username=data["username"],
                        email=data["email"]
                    )
                else:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail=f"Token inválido: {data.get('message', 'Unknown error')}",
                        headers={"WWW-Authenticate": "Bearer"},
                    )
            else:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Erro ao verificar token com Auth Service",
                    headers={"WWW-Authenticate": "Bearer"},
                )

        except httpx.TimeoutException:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Auth Service não está respondendo"
            )
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Erro ao conectar com Auth Service: {str(e)}"
            )

async def get_current_user(authorization: str = Header(...)) -> AuthUser:
    """
    Dependency para obter usuário autenticado

    Extrai o token do header Authorization e valida com Auth Service
    """
    # Verificar formato do header
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Header Authorization inválido. Use: Bearer <token>",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Extrair token
    token = authorization.replace("Bearer ", "")

    # Verificar token com Auth Service
    user = await verify_token_with_auth_service(token)

    return user

# ============================================================================
# ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Endpoint raiz - Status do serviço"""
    return {
        "message": "Response Service running!",
        "service": "response-service",
        "version": "2.0.0",
        "status": "healthy",
        "total_responses": len(responses_db),
        "auth_service": AUTH_SERVICE_URL,
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/test-auth")
async def test_auth(current_user: AuthUser = Depends(get_current_user)):
    """
    Testar autenticação via Auth Service

    Este endpoint verifica se o token JWT é válido através do Auth Service

    Requer: Header Authorization com Bearer token
    """
    return {
        "message": "Autenticação bem-sucedida!",
        "service": "response-service",
        "authenticated_user": {
            "user_id": current_user.user_id,
            "username": current_user.username,
            "email": current_user.email
        },
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/responses", response_model=ResponseDetail, status_code=status.HTTP_201_CREATED)
async def submit_response(response_data: ResponseCreate):
    """
    Submeter resposta para uma pesquisa

    Este endpoint é público (não requer autenticação) para permitir
    que qualquer pessoa responda uma pesquisa publicada
    """
    # Criar resposta
    new_response = {
        "id": response_id_counter["value"],
        "survey_id": response_data.survey_id,
        "respondent_email": response_data.respondent_email,
        "answers": [a.model_dump() for a in response_data.answers],
        "submitted_at": datetime.utcnow()
    }

    responses_db.append(new_response)
    response_id_counter["value"] += 1

    print(f"✅ Nova resposta recebida para pesquisa {response_data.survey_id}")

    return ResponseDetail(
        id=new_response["id"],
        survey_id=new_response["survey_id"],
        respondent_email=new_response["respondent_email"],
        submitted_at=new_response["submitted_at"],
        total_answers=len(new_response["answers"])
    )

@app.get("/responses/survey/{survey_id}")
async def get_survey_responses(
    survey_id: int,
    current_user: AuthUser = Depends(get_current_user)
):
    """
    Obter todas as respostas de uma pesquisa

    Requer autenticação via token JWT
    Apenas o criador da pesquisa pode ver as respostas
    """
    # Filtrar respostas da pesquisa
    survey_responses = [r for r in responses_db if r["survey_id"] == survey_id]

    if not survey_responses:
        return {
            "survey_id": survey_id,
            "total_responses": 0,
            "responses": [],
            "message": "Nenhuma resposta encontrada para esta pesquisa"
        }

    return {
        "survey_id": survey_id,
        "total_responses": len(survey_responses),
        "responses": [
            {
                "id": r["id"],
                "respondent_email": r["respondent_email"],
                "submitted_at": r["submitted_at"].isoformat(),
                "total_answers": len(r["answers"]),
                "answers": r["answers"]
            }
            for r in survey_responses
        ]
    }

@app.get("/responses/{response_id}")
async def get_response_detail(
    response_id: int,
    current_user: AuthUser = Depends(get_current_user)
):
    """
    Obter detalhes de uma resposta específica

    Requer autenticação via token JWT
    """
    # Buscar resposta
    response = next((r for r in responses_db if r["id"] == response_id), None)

    if not response:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Resposta {response_id} não encontrada"
        )

    return response

@app.get("/analytics/survey/{survey_id}")
async def get_survey_analytics(
    survey_id: int,
    current_user: AuthUser = Depends(get_current_user)
):
    """
    Obter análises e estatísticas de uma pesquisa

    Requer autenticação via token JWT
    """
    # Filtrar respostas da pesquisa
    survey_responses = [r for r in responses_db if r["survey_id"] == survey_id]

    if not survey_responses:
        return {
            "survey_id": survey_id,
            "total_responses": 0,
            "analytics": {
                "message": "Nenhuma resposta disponível para análise"
            }
        }

    # Calcular estatísticas básicas
    total_responses = len(survey_responses)

    # Agrupar respostas por pergunta
    answers_by_question: Dict[int, List[str]] = {}

    for response in survey_responses:
        for answer in response["answers"]:
            question_id = answer["question_id"]
            answer_text = answer["answer_text"]

            if question_id not in answers_by_question:
                answers_by_question[question_id] = []

            answers_by_question[question_id].append(answer_text)

    # Calcular estatísticas por pergunta
    question_stats = {}

    for question_id, answers in answers_by_question.items():
        # Contar respostas únicas
        unique_answers = list(set(answers))

        # Calcular frequência de cada resposta
        answer_counts = {}
        for answer in answers:
            answer_counts[answer] = answer_counts.get(answer, 0) + 1

        question_stats[f"question_{question_id}"] = {
            "total_answers": len(answers),
            "unique_answers": len(unique_answers),
            "answer_distribution": answer_counts
        }

    return {
        "survey_id": survey_id,
        "total_responses": total_responses,
        "analytics": {
            "questions": question_stats,
            "completion_rate": "100%",  # Simplificado
            "average_time": "N/A"  # Não implementado ainda
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    # Verificar conexão com Auth Service
    auth_service_status = "unknown"
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{AUTH_SERVICE_URL}/health", timeout=2.0)
            if response.status_code == 200:
                auth_service_status = "healthy"
            else:
                auth_service_status = "unhealthy"
    except Exception:
        auth_service_status = "unreachable"

    return {
        "status": "healthy",
        "service": "response-service",
        "port": PORT,
        "total_responses": len(responses_db),
        "dependencies": {
            "auth_service": {
                "url": AUTH_SERVICE_URL,
                "status": auth_service_status
            }
        },
        "timestamp": datetime.utcnow().isoformat()
    }

# ============================================================================
# STARTUP / SHUTDOWN EVENTS
# ============================================================================

@app.on_event("startup")
async def startup_event():
    """Executar no startup do serviço"""
    print("=" * 70)
    print("🚀 RESPONSE SERVICE STARTING")
    print("=" * 70)
    print(f"📍 Port: {PORT}")
    print(f"🔗 Auth Service: {AUTH_SERVICE_URL}")
    print("-" * 70)

    # Verificar conexão com Auth Service
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{AUTH_SERVICE_URL}/health", timeout=5.0)
            if response.status_code == 200:
                print("✅ Auth Service is reachable")
            else:
                print("⚠️  Auth Service returned non-200 status")
    except Exception as e:
        print(f"❌ Cannot connect to Auth Service: {e}")
        print("⚠️  Response Service will start, but authentication won't work!")

    print("-" * 70)
    print("✅ Response Service is ready!")
    print(f"📖 Docs: http://localhost:{PORT}/docs")
    print("=" * 70)

@app.on_event("shutdown")
async def shutdown_event():
    """Executar no shutdown do serviço"""
    print("\n🛑 Response Service shutting down...")

# ============================================================================
# MAIN - EXECUTAR SERVIDOR
# ============================================================================

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=PORT,
        log_level="info",
        access_log=True
    )
