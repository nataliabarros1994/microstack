"""
Auth Service - Sistema de Autenticação JWT
Porta: 8001
Endpoints:
    - GET  /              → Status do serviço
    - POST /register      → Registro de usuário
    - POST /login         → Login e geração de JWT
    - POST /verify-token  → Verificação de token JWT
    - GET  /users/me      → Obter dados do usuário autenticado
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from typing import Optional, Dict, List
import os
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

# Configurações
SECRET_KEY = os.getenv("JWT_SECRET", "dev-secret-key-change-in-production-microstack-2024")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
PORT = int(os.getenv("PORT", "8001"))

# FastAPI app
app = FastAPI(
    title="Auth Service",
    version="2.0.0",
    description="Serviço de Autenticação com JWT para MicroStack Platform"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 scheme
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# ============================================================================
# MODELS / SCHEMAS
# ============================================================================

class UserCreate(BaseModel):
    """Schema para criação de usuário"""
    username: str = Field(..., min_length=3, max_length=50, description="Nome de usuário")
    email: EmailStr = Field(..., description="Email do usuário")
    password: str = Field(..., min_length=6, description="Senha (mínimo 6 caracteres)")
    full_name: Optional[str] = Field(None, description="Nome completo do usuário")

class UserResponse(BaseModel):
    """Schema de resposta de usuário (sem senha)"""
    id: int
    username: str
    email: str
    full_name: Optional[str]
    created_at: datetime
    is_active: bool

class Token(BaseModel):
    """Schema de resposta de token"""
    access_token: str
    token_type: str
    expires_in: int
    user: UserResponse

class TokenData(BaseModel):
    """Schema de dados do token"""
    username: Optional[str] = None
    user_id: Optional[int] = None

class TokenVerify(BaseModel):
    """Schema para verificação de token"""
    token: str

class TokenVerifyResponse(BaseModel):
    """Schema de resposta de verificação"""
    valid: bool
    username: Optional[str] = None
    user_id: Optional[int] = None
    email: Optional[str] = None
    message: Optional[str] = None

class EmailRegister(BaseModel):
    """Schema para registro simplificado (apenas email e senha)"""
    email: EmailStr = Field(..., description="Email do usuário")
    password: str = Field(..., min_length=8, description="Senha (mínimo 8 caracteres)")
    newsletter: Optional[bool] = Field(False, description="Aceita receber newsletter")

class ForgotPasswordRequest(BaseModel):
    """Schema para solicitar reset de senha"""
    email: EmailStr = Field(..., description="Email do usuário")

class ForgotPasswordResponse(BaseModel):
    """Schema de resposta para forgot password"""
    success: bool
    message: str
    reset_token: Optional[str] = None

class EmailLogin(BaseModel):
    """Schema para login com email"""
    email: EmailStr = Field(..., description="Email do usuário")
    password: str = Field(..., description="Senha")

class AdminUserResponse(BaseModel):
    """Schema de resposta para admin (com informações extras)"""
    id: int
    username: str
    email: str
    full_name: Optional[str]
    created_at: datetime
    is_active: bool
    plan_type: str
    trial_end_date: Optional[datetime]
    newsletter: bool

# ============================================================================
# IN-MEMORY DATABASE (Substituir por PostgreSQL em produção)
# ============================================================================

users_db: List[Dict] = []
user_id_counter = {"value": 1}

# Criar usuário de teste
def create_test_user():
    """Criar usuário de teste no startup"""
    test_user = {
        "id": user_id_counter["value"],
        "username": "admin",
        "email": "admin@microstack.com",
        "full_name": "Administrator",
        "hashed_password": pwd_context.hash("admin123"),
        "created_at": datetime.utcnow(),
        "is_active": True,
        "plan_type": "admin",
        "trial_end_date": None,
        "newsletter": False
    }
    users_db.append(test_user)
    user_id_counter["value"] += 1
    print("✅ Usuário de teste criado: admin / admin123")

# ============================================================================
# UTILITY FUNCTIONS
# ============================================================================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verificar senha"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash de senha"""
    return pwd_context.hash(password)

def get_user_by_username(username: str) -> Optional[Dict]:
    """Buscar usuário por username"""
    return next((u for u in users_db if u["username"] == username), None)

def get_user_by_email(email: str) -> Optional[Dict]:
    """Buscar usuário por email"""
    return next((u for u in users_db if u["email"] == email), None)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Criar token JWT"""
    to_encode = data.copy()

    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({
        "exp": expire,
        "iat": datetime.utcnow(),
        "iss": "microstack-auth-service"
    })

    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> TokenData:
    """Verificar e decodificar token JWT"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        user_id: int = payload.get("user_id")

        if username is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token inválido: username não encontrado",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return TokenData(username=username, user_id=user_id)

    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Token inválido: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def get_current_user(token: str = Depends(oauth2_scheme)) -> Dict:
    """Obter usuário atual a partir do token"""
    token_data = verify_token(token)
    user = get_user_by_username(token_data.username)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário não encontrado",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuário inativo"
        )

    return user

# ============================================================================
# ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Endpoint raiz - Status do serviço"""
    return {
        "message": "Auth Service is running!",
        "service": "auth-service",
        "version": "2.0.0",
        "status": "healthy",
        "total_users": len(users_db),
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate):
    """
    Registrar novo usuário

    - **username**: Nome de usuário único (3-50 caracteres)
    - **email**: Email único e válido
    - **password**: Senha (mínimo 6 caracteres)
    - **full_name**: Nome completo (opcional)
    """
    # Verificar se username já existe
    if get_user_by_username(user.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Username '{user.username}' já está em uso"
        )

    # Verificar se email já existe
    if get_user_by_email(user.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Email '{user.email}' já está cadastrado"
        )

    # Criar usuário
    hashed_password = get_password_hash(user.password)

    # 30-day free trial por padrão
    trial_end = datetime.utcnow() + timedelta(days=30)

    new_user = {
        "id": user_id_counter["value"],
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "hashed_password": hashed_password,
        "created_at": datetime.utcnow(),
        "is_active": True,
        "plan_type": "free_trial",
        "trial_end_date": trial_end,
        "newsletter": False
    }

    users_db.append(new_user)
    user_id_counter["value"] += 1

    print(f"✅ Novo usuário registrado: {user.username}")

    # Retornar dados do usuário (sem senha)
    return UserResponse(
        id=new_user["id"],
        username=new_user["username"],
        email=new_user["email"],
        full_name=new_user["full_name"],
        created_at=new_user["created_at"],
        is_active=new_user["is_active"]
    )

@app.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Login de usuário com OAuth2

    - **username**: Nome de usuário
    - **password**: Senha

    Retorna um JWT access token
    """
    # Buscar usuário
    user = get_user_by_username(form_data.username)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verificar senha
    if not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verificar se usuário está ativo
    if not user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuário inativo"
        )

    # Criar token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={
            "sub": user["username"],
            "user_id": user["id"],
            "email": user["email"]
        },
        expires_delta=access_token_expires
    )

    print(f"✅ Login bem-sucedido: {user['username']}")

    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,  # em segundos
        user=UserResponse(
            id=user["id"],
            username=user["username"],
            email=user["email"],
            full_name=user["full_name"],
            created_at=user["created_at"],
            is_active=user["is_active"]
        )
    )

@app.post("/verify-token", response_model=TokenVerifyResponse)
async def verify_token_endpoint(token_data: TokenVerify):
    """
    Verificar validade de um token JWT

    Este endpoint é usado por outros microsserviços para validar tokens
    """
    try:
        # Verificar token
        decoded_token = verify_token(token_data.token)

        # Buscar usuário
        user = get_user_by_username(decoded_token.username)

        if not user:
            return TokenVerifyResponse(
                valid=False,
                message="Usuário não encontrado"
            )

        if not user.get("is_active", False):
            return TokenVerifyResponse(
                valid=False,
                message="Usuário inativo"
            )

        return TokenVerifyResponse(
            valid=True,
            username=user["username"],
            user_id=user["id"],
            email=user["email"],
            message="Token válido"
        )

    except HTTPException as e:
        return TokenVerifyResponse(
            valid=False,
            message=e.detail
        )
    except Exception as e:
        return TokenVerifyResponse(
            valid=False,
            message=f"Erro ao verificar token: {str(e)}"
        )

@app.get("/users/me", response_model=UserResponse)
async def get_current_user_info(current_user: Dict = Depends(get_current_user)):
    """
    Obter informações do usuário autenticado

    Requer token JWT válido no header Authorization
    """
    return UserResponse(
        id=current_user["id"],
        username=current_user["username"],
        email=current_user["email"],
        full_name=current_user["full_name"],
        created_at=current_user["created_at"],
        is_active=current_user["is_active"]
    )

@app.get("/users")
async def list_users(current_user: Dict = Depends(get_current_user)):
    """
    Listar todos os usuários (requer autenticação)

    Para fins de demonstração - remover em produção
    """
    return {
        "total": len(users_db),
        "users": [
            {
                "id": u["id"],
                "username": u["username"],
                "email": u["email"],
                "full_name": u["full_name"],
                "created_at": u["created_at"].isoformat(),
                "is_active": u["is_active"]
            }
            for u in users_db
        ]
    }

@app.get("/admin/users")
async def admin_list_users(current_user: Dict = Depends(get_current_user)):
    """
    Admin endpoint - Listar todos os usuários com informações completas

    Inclui plan_type, trial_end_date, newsletter status
    Apenas para usuários admin
    """
    # Verificar se usuário é admin
    if current_user.get("username") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso negado. Apenas administradores podem acessar este endpoint."
        )

    # Calcular estatísticas
    total_users = len(users_db)
    free_trial_users = sum(1 for u in users_db if u.get("plan_type") == "free_trial")
    active_users = sum(1 for u in users_db if u.get("plan_type") in ["pro", "enterprise", "admin"])
    inactive_users = sum(1 for u in users_db if not u.get("is_active", False))

    # Retornar usuários com informações completas
    users_list = []
    for u in users_db:
        user_data = {
            "id": u["id"],
            "username": u["username"],
            "email": u["email"],
            "full_name": u.get("full_name"),
            "created_at": u["created_at"].isoformat(),
            "is_active": u.get("is_active", True),
            "plan_type": u.get("plan_type", "free_trial"),
            "newsletter": u.get("newsletter", False)
        }

        # Adicionar trial_end_date se existir
        if u.get("trial_end_date"):
            user_data["trial_end_date"] = u["trial_end_date"].isoformat()
            # Calcular dias restantes do trial
            days_remaining = (u["trial_end_date"] - datetime.utcnow()).days
            user_data["trial_days_remaining"] = max(0, days_remaining)
            user_data["trial_status"] = "active" if days_remaining > 0 else "expired"
        else:
            user_data["trial_end_date"] = None
            user_data["trial_days_remaining"] = None
            user_data["trial_status"] = "not_applicable"

        users_list.append(user_data)

    return {
        "total_users": total_users,
        "statistics": {
            "free_trial": free_trial_users,
            "active_paid": active_users,
            "inactive": inactive_users
        },
        "users": users_list
    }

@app.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
async def signup(user_data: EmailRegister):
    """
    Registro simplificado com email e senha (para frontend)

    Cria automaticamente um username baseado no email e faz login automaticamente
    """
    # Verificar se email já existe
    if get_user_by_email(user_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este email já está cadastrado"
        )

    # Gerar username a partir do email
    base_username = user_data.email.split('@')[0]
    username = base_username
    counter = 1

    # Garantir que username é único
    while get_user_by_username(username):
        username = f"{base_username}{counter}"
        counter += 1

    # Criar usuário
    hashed_password = get_password_hash(user_data.password)

    # 30-day free trial
    trial_end = datetime.utcnow() + timedelta(days=30)

    new_user = {
        "id": user_id_counter["value"],
        "username": username,
        "email": user_data.email,
        "full_name": None,
        "hashed_password": hashed_password,
        "created_at": datetime.utcnow(),
        "is_active": True,
        "plan_type": "free_trial",
        "trial_end_date": trial_end,
        "newsletter": user_data.newsletter
    }

    users_db.append(new_user)
    user_id_counter["value"] += 1

    print(f"✅ Novo usuário registrado via signup: {username} ({user_data.email})")

    # Fazer login automático e retornar token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={
            "sub": new_user["username"],
            "user_id": new_user["id"],
            "email": new_user["email"]
        },
        expires_delta=access_token_expires
    )

    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserResponse(
            id=new_user["id"],
            username=new_user["username"],
            email=new_user["email"],
            full_name=new_user["full_name"],
            created_at=new_user["created_at"],
            is_active=new_user["is_active"]
        )
    )

@app.post("/login-email", response_model=Token)
async def login_with_email(credentials: EmailLogin):
    """
    Login com email e senha (alternativa ao login com username)
    """
    # Buscar usuário por email
    user = get_user_by_email(credentials.email)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verificar senha
    if not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verificar se usuário está ativo
    if not user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuário inativo"
        )

    # Criar token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={
            "sub": user["username"],
            "user_id": user["id"],
            "email": user["email"]
        },
        expires_delta=access_token_expires
    )

    print(f"✅ Login bem-sucedido via email: {user['email']}")

    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserResponse(
            id=user["id"],
            username=user["username"],
            email=user["email"],
            full_name=user["full_name"],
            created_at=user["created_at"],
            is_active=user["is_active"]
        )
    )

@app.post("/forgot-password", response_model=ForgotPasswordResponse)
async def forgot_password(request: ForgotPasswordRequest):
    """
    Solicitar reset de senha

    Em produção, isso enviaria um email com link de reset
    Por enquanto, retorna um token temporário para demonstração
    """
    # Buscar usuário por email
    user = get_user_by_email(request.email)

    if not user:
        # Por segurança, não revelar se email existe ou não
        return ForgotPasswordResponse(
            success=True,
            message="Se este email estiver cadastrado, você receberá instruções para redefinir sua senha."
        )

    # Criar token de reset (em produção, seria salvo no banco e enviado por email)
    reset_token = create_access_token(
        data={"sub": user["username"], "purpose": "password_reset"},
        expires_delta=timedelta(hours=1)
    )

    print(f"🔐 Reset de senha solicitado para: {request.email}")
    print(f"   Token (dev only): {reset_token[:50]}...")

    return ForgotPasswordResponse(
        success=True,
        message="Se este email estiver cadastrado, você receberá instruções para redefinir sua senha.",
        reset_token=reset_token  # Remover em produção
    )

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "auth-service",
        "port": PORT,
        "total_users": len(users_db),
        "timestamp": datetime.utcnow().isoformat()
    }

# ============================================================================
# STARTUP / SHUTDOWN EVENTS
# ============================================================================

@app.on_event("startup")
async def startup_event():
    """Executar no startup do serviço"""
    print("=" * 70)
    print("🚀 AUTH SERVICE STARTING")
    print("=" * 70)
    print(f"📍 Port: {PORT}")
    print(f"🔐 JWT Algorithm: {ALGORITHM}")
    print(f"⏱️  Token Expiration: {ACCESS_TOKEN_EXPIRE_MINUTES} minutes")
    print("-" * 70)

    # Criar usuário de teste
    create_test_user()

    print("-" * 70)
    print("✅ Auth Service is ready!")
    print(f"📖 Docs: http://localhost:{PORT}/docs")
    print("=" * 70)

@app.on_event("shutdown")
async def shutdown_event():
    """Executar no shutdown do serviço"""
    print("\n🛑 Auth Service shutting down...")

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
