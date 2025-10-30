#!/usr/bin/env python3
"""
Script de Teste Completo - Sistema de Autenticação MicroStack
Testa todos os endpoints dos três serviços integrados
"""

import requests
import json
from datetime import datetime
from typing import Optional

# Configurações
AUTH_SERVICE = "http://localhost:8001"
SURVEY_SERVICE = "http://localhost:8002"
RESPONSE_SERVICE = "http://localhost:8003"

# Cores para output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_header(text: str):
    """Imprimir cabeçalho"""
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'=' * 70}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text.center(70)}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'=' * 70}{Colors.END}\n")

def print_success(text: str):
    """Imprimir mensagem de sucesso"""
    print(f"{Colors.GREEN}✅ {text}{Colors.END}")

def print_error(text: str):
    """Imprimir mensagem de erro"""
    print(f"{Colors.RED}❌ {text}{Colors.END}")

def print_info(text: str):
    """Imprimir informação"""
    print(f"{Colors.YELLOW}ℹ️  {text}{Colors.END}")

def print_response(response):
    """Imprimir resposta formatada"""
    print(f"{Colors.YELLOW}Status: {response.status_code}{Colors.END}")
    try:
        print(json.dumps(response.json(), indent=2, ensure_ascii=False))
    except:
        print(response.text)

# ============================================================================
# TESTES
# ============================================================================

def test_service_health(service_url: str, service_name: str) -> bool:
    """Testar health check de um serviço"""
    try:
        response = requests.get(f"{service_url}/health", timeout=2)
        if response.status_code == 200:
            print_success(f"{service_name} está healthy")
            return True
        else:
            print_error(f"{service_name} retornou status {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print_error(f"{service_name} não está acessível: {e}")
        return False

def test_auth_service():
    """Testar Auth Service"""
    print_header("TESTANDO AUTH SERVICE")

    # 1. Testar endpoint raiz
    print_info("1. Testando endpoint raiz (GET /)")
    try:
        response = requests.get(f"{AUTH_SERVICE}/")
        print_response(response)
        if response.status_code == 200:
            print_success("Endpoint raiz funcionando")
        else:
            print_error("Endpoint raiz com problema")
    except Exception as e:
        print_error(f"Erro: {e}")
        return None

    # 2. Registrar novo usuário
    print_info("\n2. Registrando novo usuário (POST /register)")
    user_data = {
        "username": "testuser",
        "email": "testuser@microstack.com",
        "password": "test123456",
        "full_name": "Test User"
    }
    try:
        response = requests.post(f"{AUTH_SERVICE}/register", json=user_data)
        print_response(response)
        if response.status_code == 201:
            print_success("Usuário registrado com sucesso")
        elif response.status_code == 400:
            print_info("Usuário já existe (esperado em testes repetidos)")
        else:
            print_error("Erro ao registrar usuário")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 3. Login com usuário de teste padrão (admin)
    print_info("\n3. Fazendo login com usuário admin (POST /login)")
    login_data = {
        "username": "admin",
        "password": "admin123"
    }
    try:
        response = requests.post(
            f"{AUTH_SERVICE}/login",
            data=login_data,  # OAuth2PasswordRequestForm usa form data
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        print_response(response)
        if response.status_code == 200:
            token_data = response.json()
            access_token = token_data.get("access_token")
            print_success(f"Login bem-sucedido! Token recebido.")
            print_info(f"Token: {access_token[:50]}...")
            return access_token
        else:
            print_error("Erro ao fazer login")
            return None
    except Exception as e:
        print_error(f"Erro: {e}")
        return None

def test_auth_service_with_token(token: str):
    """Testar endpoints autenticados do Auth Service"""
    print_header("TESTANDO AUTH SERVICE (AUTENTICADO)")

    headers = {"Authorization": f"Bearer {token}"}

    # 4. Verificar token
    print_info("4. Verificando token (POST /verify-token)")
    try:
        response = requests.post(
            f"{AUTH_SERVICE}/verify-token",
            json={"token": token}
        )
        print_response(response)
        if response.status_code == 200:
            print_success("Token verificado com sucesso")
        else:
            print_error("Erro ao verificar token")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 5. Obter dados do usuário autenticado
    print_info("\n5. Obtendo dados do usuário (GET /users/me)")
    try:
        response = requests.get(f"{AUTH_SERVICE}/users/me", headers=headers)
        print_response(response)
        if response.status_code == 200:
            print_success("Dados do usuário obtidos com sucesso")
        else:
            print_error("Erro ao obter dados do usuário")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 6. Listar usuários
    print_info("\n6. Listando todos os usuários (GET /users)")
    try:
        response = requests.get(f"{AUTH_SERVICE}/users", headers=headers)
        print_response(response)
        if response.status_code == 200:
            print_success("Usuários listados com sucesso")
        else:
            print_error("Erro ao listar usuários")
    except Exception as e:
        print_error(f"Erro: {e}")

def test_survey_service(token: str):
    """Testar Survey Service"""
    print_header("TESTANDO SURVEY SERVICE")

    headers = {"Authorization": f"Bearer {token}"}

    # 7. Testar endpoint raiz
    print_info("7. Testando endpoint raiz (GET /)")
    try:
        response = requests.get(f"{SURVEY_SERVICE}/")
        print_response(response)
        if response.status_code == 200:
            print_success("Endpoint raiz funcionando")
        else:
            print_error("Endpoint raiz com problema")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 8. Testar autenticação
    print_info("\n8. Testando autenticação (GET /test-auth)")
    try:
        response = requests.get(f"{SURVEY_SERVICE}/test-auth", headers=headers)
        print_response(response)
        if response.status_code == 200:
            print_success("Autenticação via Auth Service funcionando!")
        else:
            print_error("Erro na autenticação")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 9. Criar pesquisa
    print_info("\n9. Criando nova pesquisa (POST /surveys)")
    survey_data = {
        "title": "Pesquisa de Satisfação Teste",
        "description": "Esta é uma pesquisa de teste criada automaticamente",
        "questions": [
            {
                "question_text": "Como você avalia o serviço?",
                "question_type": "multiple_choice",
                "options": ["Excelente", "Bom", "Regular", "Ruim"],
                "required": True
            },
            {
                "question_text": "Comentários adicionais:",
                "question_type": "text",
                "required": False
            }
        ]
    }
    try:
        response = requests.post(
            f"{SURVEY_SERVICE}/surveys",
            json=survey_data,
            headers=headers
        )
        print_response(response)
        if response.status_code == 201:
            survey_id = response.json().get("id")
            print_success(f"Pesquisa criada com sucesso! ID: {survey_id}")
            return survey_id
        else:
            print_error("Erro ao criar pesquisa")
            return None
    except Exception as e:
        print_error(f"Erro: {e}")
        return None

def test_survey_service_list(token: str, survey_id: Optional[int]):
    """Testar listagem e obtenção de pesquisas"""
    print_header("TESTANDO SURVEY SERVICE (LISTAGEM)")

    headers = {"Authorization": f"Bearer {token}"}

    # 10. Listar pesquisas do usuário
    print_info("10. Listando pesquisas do usuário (GET /surveys)")
    try:
        response = requests.get(f"{SURVEY_SERVICE}/surveys", headers=headers)
        print_response(response)
        if response.status_code == 200:
            print_success("Pesquisas listadas com sucesso")
        else:
            print_error("Erro ao listar pesquisas")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 11. Obter pesquisa específica
    if survey_id:
        print_info(f"\n11. Obtendo pesquisa {survey_id} (GET /surveys/{survey_id})")
        try:
            response = requests.get(
                f"{SURVEY_SERVICE}/surveys/{survey_id}",
                headers=headers
            )
            print_response(response)
            if response.status_code == 200:
                print_success("Pesquisa obtida com sucesso")
            else:
                print_error("Erro ao obter pesquisa")
        except Exception as e:
            print_error(f"Erro: {e}")

def test_response_service(token: str, survey_id: Optional[int]):
    """Testar Response Service"""
    print_header("TESTANDO RESPONSE SERVICE")

    headers = {"Authorization": f"Bearer {token}"}

    # 12. Testar endpoint raiz
    print_info("12. Testando endpoint raiz (GET /)")
    try:
        response = requests.get(f"{RESPONSE_SERVICE}/")
        print_response(response)
        if response.status_code == 200:
            print_success("Endpoint raiz funcionando")
        else:
            print_error("Endpoint raiz com problema")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 13. Testar autenticação
    print_info("\n13. Testando autenticação (GET /test-auth)")
    try:
        response = requests.get(f"{RESPONSE_SERVICE}/test-auth", headers=headers)
        print_response(response)
        if response.status_code == 200:
            print_success("Autenticação via Auth Service funcionando!")
        else:
            print_error("Erro na autenticação")
    except Exception as e:
        print_error(f"Erro: {e}")

    # 14. Submeter resposta (endpoint público)
    if survey_id:
        print_info(f"\n14. Submetendo resposta para pesquisa {survey_id} (POST /responses)")
        response_data = {
            "survey_id": survey_id,
            "respondent_email": "respondent@example.com",
            "answers": [
                {"question_id": 1, "answer_text": "Excelente"},
                {"question_id": 2, "answer_text": "Serviço muito bom, recomendo!"}
            ]
        }
        try:
            response = requests.post(
                f"{RESPONSE_SERVICE}/responses",
                json=response_data
            )
            print_response(response)
            if response.status_code == 201:
                print_success("Resposta submetida com sucesso")
            else:
                print_error("Erro ao submeter resposta")
        except Exception as e:
            print_error(f"Erro: {e}")

        # 15. Obter respostas da pesquisa (requer autenticação)
        print_info(f"\n15. Obtendo respostas da pesquisa {survey_id} (GET /responses/survey/{survey_id})")
        try:
            response = requests.get(
                f"{RESPONSE_SERVICE}/responses/survey/{survey_id}",
                headers=headers
            )
            print_response(response)
            if response.status_code == 200:
                print_success("Respostas obtidas com sucesso")
            else:
                print_error("Erro ao obter respostas")
        except Exception as e:
            print_error(f"Erro: {e}")

        # 16. Obter analytics da pesquisa
        print_info(f"\n16. Obtendo analytics da pesquisa {survey_id} (GET /analytics/survey/{survey_id})")
        try:
            response = requests.get(
                f"{RESPONSE_SERVICE}/analytics/survey/{survey_id}",
                headers=headers
            )
            print_response(response)
            if response.status_code == 200:
                print_success("Analytics obtidos com sucesso")
            else:
                print_error("Erro ao obter analytics")
        except Exception as e:
            print_error(f"Erro: {e}")

# ============================================================================
# MAIN
# ============================================================================

def main():
    """Executar todos os testes"""
    print_header("INICIANDO TESTES DO SISTEMA DE AUTENTICAÇÃO MICROSTACK")
    print(f"Timestamp: {datetime.now().isoformat()}\n")

    # Verificar health de todos os serviços
    print_header("VERIFICANDO HEALTH DOS SERVIÇOS")
    auth_healthy = test_service_health(AUTH_SERVICE, "Auth Service")
    survey_healthy = test_service_health(SURVEY_SERVICE, "Survey Service")
    response_healthy = test_service_health(RESPONSE_SERVICE, "Response Service")

    if not auth_healthy:
        print_error("\n❌ Auth Service não está rodando! Inicie com:")
        print_info("    cd services/auth-service && python main.py")
        return

    if not survey_healthy:
        print_error("\n❌ Survey Service não está rodando! Inicie com:")
        print_info("    cd services/survey-service && python main_new.py")

    if not response_healthy:
        print_error("\n❌ Response Service não está rodando! Inicie com:")
        print_info("    cd services/response-service && python main_new.py")

    # Testar Auth Service e obter token
    token = test_auth_service()

    if not token:
        print_error("\n❌ Não foi possível obter token de autenticação!")
        print_info("Verifique se o Auth Service está funcionando corretamente")
        return

    # Testar endpoints autenticados do Auth Service
    test_auth_service_with_token(token)

    # Testar Survey Service
    if survey_healthy:
        survey_id = test_survey_service(token)
        test_survey_service_list(token, survey_id)

        # Testar Response Service
        if response_healthy:
            test_response_service(token, survey_id)

    # Resumo final
    print_header("TESTES CONCLUÍDOS")
    print_success("✅ Todos os testes foram executados!")
    print_info("\nResumo:")
    print(f"  • Auth Service: {'✅ OK' if auth_healthy else '❌ FALHOU'}")
    print(f"  • Survey Service: {'✅ OK' if survey_healthy else '❌ FALHOU'}")
    print(f"  • Response Service: {'✅ OK' if response_healthy else '❌ FALHOU'}")
    print(f"\nTimestamp: {datetime.now().isoformat()}")

if __name__ == "__main__":
    main()
