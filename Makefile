# ============================================================================
# Makefile - MicroStack Platform
# ============================================================================
#
# COMANDOS DISPONÍVEIS:
#   make install       - Instala dependências
#   make dev          - Inicia todos os serviços em desenvolvimento
#   make start        - Inicia todos os serviços em background
#   make stop         - Para todos os serviços
#   make restart      - Reinicia todos os serviços
#   make status       - Mostra status dos serviços
#   make logs         - Mostra logs de todos os serviços
#   make test         - Executa testes do sistema
#   make clean        - Limpa arquivos temporários e logs
#   make health       - Verifica health de todos os serviços
#
# USO:
#   Para iniciar os serviços:     make start
#   Para parar os serviços:       make stop
#   Para ver logs:                make logs
#   Para verificar status:        make status
# ============================================================================

# Variáveis
VENV := ./venv
PYTHON := $(VENV)/bin/python
UVICORN := $(VENV)/bin/uvicorn
PIP := $(VENV)/bin/pip

# Diretórios dos serviços
AUTH_DIR := services/auth-service
SURVEY_DIR := services/survey-service
RESPONSE_DIR := services/response-service

# Portas dos serviços
AUTH_PORT := 8001
SURVEY_PORT := 8002
RESPONSE_PORT := 8003

# Arquivos de log
LOG_DIR := logs
AUTH_LOG := $(LOG_DIR)/auth-service.log
SURVEY_LOG := $(LOG_DIR)/survey-service.log
RESPONSE_LOG := $(LOG_DIR)/response-service.log

# Arquivos de PID
PID_DIR := $(LOG_DIR)
AUTH_PID := $(PID_DIR)/auth.pid
SURVEY_PID := $(PID_DIR)/survey.pid
RESPONSE_PID := $(PID_DIR)/response.pid

# Cores para output
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
BLUE := \033[0;34m
NC := \033[0m # No Color

# ============================================================================
# TARGETS PRINCIPAIS
# ============================================================================

.PHONY: all
all: start

# Criar diretório de logs se não existir
$(LOG_DIR):
	@mkdir -p $(LOG_DIR)

# ----------------------------------------------------------------------------
# INSTALAÇÃO
# ----------------------------------------------------------------------------

.PHONY: install
install: ## Instala dependências
	@echo "$(YELLOW)📦 Instalando dependências...$(NC)"
	@if [ ! -d "$(VENV)" ]; then \
		echo "$(YELLOW)🔨 Criando virtualenv...$(NC)"; \
		python3 -m venv venv; \
	fi
	@$(PIP) install --upgrade pip > /dev/null 2>&1
	@$(PIP) install -r requirements-auth.txt
	@echo "$(GREEN)✅ Dependências instaladas!$(NC)"

# ----------------------------------------------------------------------------
# DESENVOLVIMENTO (com reload automático)
# ----------------------------------------------------------------------------

.PHONY: dev
dev: install $(LOG_DIR) ## Inicia todos os serviços em modo desenvolvimento (com reload)
	@echo "$(BLUE)======================================================================$(NC)"
	@echo "$(BLUE)  🚀 INICIANDO MICROSTACK EM MODO DESENVOLVIMENTO$(NC)"
	@echo "$(BLUE)======================================================================$(NC)"
	@echo ""
	@$(MAKE) clean-ports
	@echo "$(GREEN)Iniciando Auth Service (porta $(AUTH_PORT))...$(NC)"
	@cd $(AUTH_DIR) && $(UVICORN) main:app --host 0.0.0.0 --port $(AUTH_PORT) --reload &
	@sleep 2
	@echo "$(GREEN)Iniciando Survey Service (porta $(SURVEY_PORT))...$(NC)"
	@cd $(SURVEY_DIR) && $(UVICORN) main:app --host 0.0.0.0 --port $(SURVEY_PORT) --reload &
	@sleep 2
	@echo "$(GREEN)Iniciando Response Service (porta $(RESPONSE_PORT))...$(NC)"
	@cd $(RESPONSE_DIR) && $(UVICORN) main:app --host 0.0.0.0 --port $(RESPONSE_PORT) --reload &
	@sleep 2
	@echo ""
	@$(MAKE) show-urls
	@echo "$(YELLOW)⚠️  Modo desenvolvimento ativo. Pressione Ctrl+C para parar.$(NC)"
	@echo ""
	@wait

# ----------------------------------------------------------------------------
# PRODUÇÃO / BACKGROUND
# ----------------------------------------------------------------------------

.PHONY: start
start: install $(LOG_DIR) ## Inicia todos os serviços em background
	@echo "$(BLUE)======================================================================$(NC)"
	@echo "$(BLUE)  🚀 INICIANDO MICROSTACK PLATFORM$(NC)"
	@echo "$(BLUE)======================================================================$(NC)"
	@echo ""
	@$(MAKE) clean-ports
	@$(MAKE) start-auth
	@sleep 3
	@$(MAKE) start-survey
	@sleep 2
	@$(MAKE) start-response
	@sleep 2
	@echo ""
	@$(MAKE) health
	@echo ""
	@$(MAKE) show-urls
	@echo ""
	@echo "$(GREEN)✅ Todos os serviços foram iniciados!$(NC)"
	@echo "$(YELLOW)📝 Logs disponíveis em: $(LOG_DIR)/$(NC)"
	@echo ""

.PHONY: start-auth
start-auth: $(LOG_DIR)
	@echo "$(GREEN)🚀 Iniciando Auth Service (porta $(AUTH_PORT))...$(NC)"
	@cd $(AUTH_DIR) && nohup $(UVICORN) main:app --host 0.0.0.0 --port $(AUTH_PORT) > ../../$(AUTH_LOG) 2>&1 & echo $$! > ../../$(AUTH_PID)
	@echo "$(GREEN)   PID: $$(cat $(AUTH_PID))$(NC)"

.PHONY: start-survey
start-survey: $(LOG_DIR)
	@echo "$(GREEN)🚀 Iniciando Survey Service (porta $(SURVEY_PORT))...$(NC)"
	@cd $(SURVEY_DIR) && nohup $(UVICORN) main:app --host 0.0.0.0 --port $(SURVEY_PORT) > ../../$(SURVEY_LOG) 2>&1 & echo $$! > ../../$(SURVEY_PID)
	@echo "$(GREEN)   PID: $$(cat $(SURVEY_PID))$(NC)"

.PHONY: start-response
start-response: $(LOG_DIR)
	@echo "$(GREEN)🚀 Iniciando Response Service (porta $(RESPONSE_PORT))...$(NC)"
	@cd $(RESPONSE_DIR) && nohup $(UVICORN) main:app --host 0.0.0.0 --port $(RESPONSE_PORT) > ../../$(RESPONSE_LOG) 2>&1 & echo $$! > ../../$(RESPONSE_PID)
	@echo "$(GREEN)   PID: $$(cat $(RESPONSE_PID))$(NC)"

# ----------------------------------------------------------------------------
# PARAR SERVIÇOS
# ----------------------------------------------------------------------------

.PHONY: stop
stop: ## Para todos os serviços
	@echo "$(YELLOW)🛑 Parando todos os serviços...$(NC)"
	@$(MAKE) stop-auth
	@$(MAKE) stop-survey
	@$(MAKE) stop-response
	@$(MAKE) clean-ports
	@echo "$(GREEN)✅ Todos os serviços foram parados!$(NC)"

.PHONY: stop-auth
stop-auth:
	@if [ -f $(AUTH_PID) ]; then \
		PID=$$(cat $(AUTH_PID)); \
		if ps -p $$PID > /dev/null 2>&1; then \
			echo "$(YELLOW)   Parando Auth Service (PID: $$PID)...$(NC)"; \
			kill -15 $$PID 2>/dev/null || true; \
			sleep 1; \
			if ps -p $$PID > /dev/null 2>&1; then \
				kill -9 $$PID 2>/dev/null || true; \
			fi; \
		fi; \
		rm -f $(AUTH_PID); \
	fi

.PHONY: stop-survey
stop-survey:
	@if [ -f $(SURVEY_PID) ]; then \
		PID=$$(cat $(SURVEY_PID)); \
		if ps -p $$PID > /dev/null 2>&1; then \
			echo "$(YELLOW)   Parando Survey Service (PID: $$PID)...$(NC)"; \
			kill -15 $$PID 2>/dev/null || true; \
			sleep 1; \
			if ps -p $$PID > /dev/null 2>&1; then \
				kill -9 $$PID 2>/dev/null || true; \
			fi; \
		fi; \
		rm -f $(SURVEY_PID); \
	fi

.PHONY: stop-response
stop-response:
	@if [ -f $(RESPONSE_PID) ]; then \
		PID=$$(cat $(RESPONSE_PID)); \
		if ps -p $$PID > /dev/null 2>&1; then \
			echo "$(YELLOW)   Parando Response Service (PID: $$PID)...$(NC)"; \
			kill -15 $$PID 2>/dev/null || true; \
			sleep 1; \
			if ps -p $$PID > /dev/null 2>&1; then \
				kill -9 $$PID 2>/dev/null || true; \
			fi; \
		fi; \
		rm -f $(RESPONSE_PID); \
	fi

.PHONY: clean-ports
clean-ports:
	@echo "$(YELLOW)🧹 Limpando portas...$(NC)"
	@-lsof -ti:$(AUTH_PORT) | xargs kill -9 2>/dev/null || true
	@-lsof -ti:$(SURVEY_PORT) | xargs kill -9 2>/dev/null || true
	@-lsof -ti:$(RESPONSE_PORT) | xargs kill -9 2>/dev/null || true
	@sleep 1

# ----------------------------------------------------------------------------
# REINICIAR
# ----------------------------------------------------------------------------

.PHONY: restart
restart: stop start ## Reinicia todos os serviços

# ----------------------------------------------------------------------------
# STATUS E MONITORAMENTO
# ----------------------------------------------------------------------------

.PHONY: status
status: ## Mostra status dos serviços
	@echo "$(BLUE)======================================================================$(NC)"
	@echo "$(BLUE)  📊 STATUS DOS SERVIÇOS$(NC)"
	@echo "$(BLUE)======================================================================$(NC)"
	@echo ""
	@echo "$(YELLOW)Auth Service (porta $(AUTH_PORT)):$(NC)"
	@if [ -f $(AUTH_PID) ] && ps -p $$(cat $(AUTH_PID)) > /dev/null 2>&1; then \
		echo "  $(GREEN)✅ Running (PID: $$(cat $(AUTH_PID)))$(NC)"; \
	else \
		echo "  $(RED)❌ Not running$(NC)"; \
	fi
	@echo ""
	@echo "$(YELLOW)Survey Service (porta $(SURVEY_PORT)):$(NC)"
	@if [ -f $(SURVEY_PID) ] && ps -p $$(cat $(SURVEY_PID)) > /dev/null 2>&1; then \
		echo "  $(GREEN)✅ Running (PID: $$(cat $(SURVEY_PID)))$(NC)"; \
	else \
		echo "  $(RED)❌ Not running$(NC)"; \
	fi
	@echo ""
	@echo "$(YELLOW)Response Service (porta $(RESPONSE_PORT)):$(NC)"
	@if [ -f $(RESPONSE_PID) ] && ps -p $$(cat $(RESPONSE_PID)) > /dev/null 2>&1; then \
		echo "  $(GREEN)✅ Running (PID: $$(cat $(RESPONSE_PID)))$(NC)"; \
	else \
		echo "  $(RED)❌ Not running$(NC)"; \
	fi
	@echo ""

.PHONY: health
health: ## Verifica health dos serviços
	@echo "$(YELLOW)🏥 Verificando health dos serviços...$(NC)"
	@echo ""
	@echo -n "  Auth Service: "
	@if curl -s http://localhost:$(AUTH_PORT)/health > /dev/null 2>&1; then \
		echo "$(GREEN)✅ Healthy$(NC)"; \
	else \
		echo "$(RED)❌ Unhealthy$(NC)"; \
	fi
	@echo -n "  Survey Service: "
	@if curl -s http://localhost:$(SURVEY_PORT)/health > /dev/null 2>&1; then \
		echo "$(GREEN)✅ Healthy$(NC)"; \
	else \
		echo "$(RED)❌ Unhealthy$(NC)"; \
	fi
	@echo -n "  Response Service: "
	@if curl -s http://localhost:$(RESPONSE_PORT)/health > /dev/null 2>&1; then \
		echo "$(GREEN)✅ Healthy$(NC)"; \
	else \
		echo "$(RED)❌ Unhealthy$(NC)"; \
	fi

.PHONY: show-urls
show-urls:
	@echo "$(BLUE)======================================================================$(NC)"
	@echo "$(BLUE)  📍 URLS DOS SERVIÇOS$(NC)"
	@echo "$(BLUE)======================================================================$(NC)"
	@echo ""
	@echo "  $(YELLOW)Auth Service:$(NC)"
	@echo "    • API: http://localhost:$(AUTH_PORT)"
	@echo "    • Docs: http://localhost:$(AUTH_PORT)/docs"
	@echo "    • Health: http://localhost:$(AUTH_PORT)/health"
	@echo ""
	@echo "  $(YELLOW)Survey Service:$(NC)"
	@echo "    • API: http://localhost:$(SURVEY_PORT)"
	@echo "    • Docs: http://localhost:$(SURVEY_PORT)/docs"
	@echo "    • Health: http://localhost:$(SURVEY_PORT)/health"
	@echo ""
	@echo "  $(YELLOW)Response Service:$(NC)"
	@echo "    • API: http://localhost:$(RESPONSE_PORT)"
	@echo "    • Docs: http://localhost:$(RESPONSE_PORT)/docs"
	@echo "    • Health: http://localhost:$(RESPONSE_PORT)/health"
	@echo ""

# ----------------------------------------------------------------------------
# LOGS
# ----------------------------------------------------------------------------

.PHONY: logs
logs: ## Mostra logs de todos os serviços
	@echo "$(YELLOW)📝 Logs dos serviços (Ctrl+C para sair):$(NC)"
	@echo ""
	@tail -f $(AUTH_LOG) $(SURVEY_LOG) $(RESPONSE_LOG)

.PHONY: logs-auth
logs-auth: ## Mostra logs do Auth Service
	@tail -f $(AUTH_LOG)

.PHONY: logs-survey
logs-survey: ## Mostra logs do Survey Service
	@tail -f $(SURVEY_LOG)

.PHONY: logs-response
logs-response: ## Mostra logs do Response Service
	@tail -f $(RESPONSE_LOG)

# ----------------------------------------------------------------------------
# TESTES
# ----------------------------------------------------------------------------

.PHONY: test
test: ## Executa testes do sistema
	@echo "$(YELLOW)🧪 Executando testes...$(NC)"
	@$(PYTHON) test_auth_system.py

# ----------------------------------------------------------------------------
# LIMPEZA
# ----------------------------------------------------------------------------

.PHONY: clean
clean: ## Limpa arquivos temporários e logs
	@echo "$(YELLOW)🧹 Limpando arquivos temporários...$(NC)"
	@rm -f $(AUTH_LOG) $(SURVEY_LOG) $(RESPONSE_LOG)
	@rm -f $(AUTH_PID) $(SURVEY_PID) $(RESPONSE_PID)
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@find . -type f -name "*.pyo" -delete 2>/dev/null || true
	@echo "$(GREEN)✅ Limpeza concluída!$(NC)"

.PHONY: clean-all
clean-all: clean stop ## Limpa tudo e para serviços
	@echo "$(GREEN)✅ Limpeza completa!$(NC)"

# ----------------------------------------------------------------------------
# HELP
# ----------------------------------------------------------------------------

.PHONY: help
help: ## Mostra esta mensagem de ajuda
	@echo "$(BLUE)======================================================================$(NC)"
	@echo "$(BLUE)  MicroStack Platform - Makefile$(NC)"
	@echo "$(BLUE)======================================================================$(NC)"
	@echo ""
	@echo "$(YELLOW)Comandos disponíveis:$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(YELLOW)Exemplos de uso:$(NC)"
	@echo "  make install        # Instala dependências"
	@echo "  make start          # Inicia todos os serviços"
	@echo "  make stop           # Para todos os serviços"
	@echo "  make restart        # Reinicia todos os serviços"
	@echo "  make status         # Mostra status"
	@echo "  make logs           # Mostra logs"
	@echo "  make dev            # Modo desenvolvimento"
	@echo "  make test           # Executa testes"
	@echo ""

.DEFAULT_GOAL := help
