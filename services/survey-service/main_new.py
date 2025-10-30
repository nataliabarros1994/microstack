"""
Survey Service - Serviço de Gerenciamento de Pesquisas
Porta: 8002
Endpoints:
    - GET  /              → Status do serviço
    - GET  /test-auth     → Testar autenticação via Auth Service
    - GET  /surveys       → Listar pesquisas do usuário autenticado
    - POST /surveys       → Criar nova pesquisa
    - GET  /surveys/{id}  → Obter pesquisa específica
"""

from fastapi import FastAPI, HTTPException, Depends, status, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime
import os
import httpx
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

# Configurações
PORT = int(os.getenv("PORT", "8002"))
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://localhost:8001")

# FastAPI app
app = FastAPI(
    title="Survey Service",
    version="2.0.0",
    description="Serviço de Gerenciamento de Pesquisas - MicroStack Platform"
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

class QuestionCreate(BaseModel):
    """Schema para criação de pergunta"""
    question_text: str = Field(..., description="Texto da pergunta")
    question_type: str = Field(..., description="Tipo da pergunta (text, multiple_choice, rating)")
    options: Optional[List[str]] = Field(None, description="Opções para perguntas de múltipla escolha")
    required: bool = Field(True, description="Pergunta obrigatória?")

class SurveyCreate(BaseModel):
    """Schema para criação de pesquisa"""
    title: str = Field(..., min_length=3, max_length=200, description="Título da pesquisa")
    description: Optional[str] = Field(None, description="Descrição da pesquisa")
    questions: List[QuestionCreate] = Field(..., min_items=1, description="Lista de perguntas")

class SurveyResponse(BaseModel):
    """Schema de resposta de pesquisa"""
    id: int
    title: str
    description: Optional[str]
    created_by: int
    created_by_username: str
    created_at: datetime
    is_published: bool
    total_questions: int

class AuthUser(BaseModel):
    """Schema de usuário autenticado"""
    user_id: int
    username: str
    email: str

# ============================================================================
# IN-MEMORY DATABASE
# ============================================================================

surveys_db: List[Dict] = []
survey_id_counter = {"value": 1}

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
        "message": "Survey Service running!",
        "service": "survey-service",
        "version": "2.0.0",
        "status": "healthy",
        "total_surveys": len(surveys_db),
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
        "service": "survey-service",
        "authenticated_user": {
            "user_id": current_user.user_id,
            "username": current_user.username,
            "email": current_user.email
        },
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/surveys", response_model=SurveyResponse, status_code=status.HTTP_201_CREATED)
async def create_survey(
    survey: SurveyCreate,
    current_user: AuthUser = Depends(get_current_user)
):
    """
    Criar nova pesquisa

    Requer autenticação via token JWT
    """
    # Criar pesquisa
    new_survey = {
        "id": survey_id_counter["value"],
        "title": survey.title,
        "description": survey.description,
        "questions": [q.model_dump() for q in survey.questions],
        "created_by": current_user.user_id,
        "created_by_username": current_user.username,
        "created_at": datetime.utcnow(),
        "is_published": False
    }

    surveys_db.append(new_survey)
    survey_id_counter["value"] += 1

    print(f"✅ Nova pesquisa criada: '{survey.title}' por {current_user.username}")

    return SurveyResponse(
        id=new_survey["id"],
        title=new_survey["title"],
        description=new_survey["description"],
        created_by=new_survey["created_by"],
        created_by_username=new_survey["created_by_username"],
        created_at=new_survey["created_at"],
        is_published=new_survey["is_published"],
        total_questions=len(new_survey["questions"])
    )

@app.get("/surveys", response_model=List[SurveyResponse])
async def list_surveys(current_user: AuthUser = Depends(get_current_user)):
    """
    Listar todas as pesquisas do usuário autenticado

    Requer autenticação via token JWT
    """
    # Filtrar pesquisas do usuário atual
    user_surveys = [s for s in surveys_db if s["created_by"] == current_user.user_id]

    return [
        SurveyResponse(
            id=s["id"],
            title=s["title"],
            description=s["description"],
            created_by=s["created_by"],
            created_by_username=s["created_by_username"],
            created_at=s["created_at"],
            is_published=s["is_published"],
            total_questions=len(s["questions"])
        )
        for s in user_surveys
    ]

@app.get("/surveys/{survey_id}")
async def get_survey(
    survey_id: int,
    current_user: AuthUser = Depends(get_current_user)
):
    """
    Obter detalhes de uma pesquisa específica

    Requer autenticação via token JWT
    """
    # Buscar pesquisa
    survey = next((s for s in surveys_db if s["id"] == survey_id), None)

    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pesquisa {survey_id} não encontrada"
        )

    # Verificar se o usuário tem permissão para ver essa pesquisa
    if survey["created_by"] != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não tem permissão para acessar esta pesquisa"
        )

    return survey

@app.delete("/surveys/{survey_id}")
async def delete_survey(
    survey_id: int,
    current_user: AuthUser = Depends(get_current_user)
):
    """
    Deletar uma pesquisa

    Requer autenticação via token JWT
    """
    # Buscar pesquisa
    survey_index = next(
        (i for i, s in enumerate(surveys_db) if s["id"] == survey_id),
        None
    )

    if survey_index is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pesquisa {survey_id} não encontrada"
        )

    # Verificar permissão
    if surveys_db[survey_index]["created_by"] != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não tem permissão para deletar esta pesquisa"
        )

    # Deletar
    deleted_survey = surveys_db.pop(survey_index)

    print(f"✅ Pesquisa deletada: '{deleted_survey['title']}' por {current_user.username}")

    return {
        "message": "Pesquisa deletada com sucesso",
        "survey_id": survey_id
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
        "service": "survey-service",
        "port": PORT,
        "total_surveys": len(surveys_db),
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
    print("🚀 SURVEY SERVICE STARTING")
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
        print("⚠️  Survey Service will start, but authentication won't work!")

    print("-" * 70)
    print("✅ Survey Service is ready!")
    print(f"📖 Docs: http://localhost:{PORT}/docs")
    print("=" * 70)

@app.on_event("shutdown")
async def shutdown_event():
    """Executar no shutdown do serviço"""
    print("\n🛑 Survey Service shutting down...")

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
