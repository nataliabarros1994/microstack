# 🚀 Guia Rápido - Como Executar os Serviços MicroStack

Este guia mostra como iniciar e gerenciar os três serviços FastAPI de forma fácil e rápida.

---

## 📋 Índice

- [Opção 1: Usando Makefile](#opção-1-usando-makefile-recomendado)
- [Opção 2: Usando Scripts Shell](#opção-2-usando-scripts-shell)
- [Comparação entre Métodos](#comparação-entre-métodos)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Opção 1: Usando Makefile (Recomendado)

O **Makefile** oferece a forma mais organizada e poderosa de gerenciar os serviços.

### Instalação de Dependências

```bash
make install
```

### Comandos Principais

| Comando | Descrição |
|---------|-----------|
| `make start` | Inicia todos os serviços em background |
| `make stop` | Para todos os serviços |
| `make restart` | Reinicia todos os serviços |
| `make status` | Mostra status dos serviços |
| `make logs` | Mostra logs em tempo real |
| `make dev` | Modo desenvolvimento (com auto-reload) |
| `make health` | Verifica health dos serviços |
| `make test` | Executa testes do sistema |
| `make clean` | Limpa logs e arquivos temporários |
| `make help` | Mostra todos os comandos |

### Exemplo de Uso Completo

```bash
# 1. Instalar dependências (primeira vez)
make install

# 2. Iniciar serviços
make start

# 3. Verificar status
make status

# 4. Ver logs (Ctrl+C para sair)
make logs

# 5. Parar serviços
make stop
```

### Modo Desenvolvimento (Com Auto-Reload)

```bash
# Ideal para desenvolvimento - recarrega automaticamente ao salvar arquivos
make dev

# Ctrl+C para parar
```

### Comandos Individuais por Serviço

```bash
# Ver logs de um serviço específico
make logs-auth      # Auth Service
make logs-survey    # Survey Service
make logs-response  # Response Service
```

---

## 🎯 Opção 2: Usando Scripts Shell

Os scripts shell são uma alternativa simples e direta.

### Scripts Disponíveis

1. **`run-all.sh`** - Script principal completo
2. **`stop-all.sh`** - Script rápido para parar tudo

### Comandos do run-all.sh

```bash
./run-all.sh start      # Inicia todos os serviços
./run-all.sh stop       # Para todos os serviços
./run-all.sh restart    # Reinicia todos os serviços
./run-all.sh status     # Mostra status
./run-all.sh health     # Verifica health
./run-all.sh logs       # Mostra logs
./run-all.sh dev        # Modo desenvolvimento
./run-all.sh test       # Executa testes
./run-all.sh help       # Mostra ajuda
```

### Exemplo de Uso Completo

```bash
# 1. Tornar script executável (primeira vez)
chmod +x run-all.sh stop-all.sh

# 2. Iniciar serviços
./run-all.sh start

# 3. Verificar status
./run-all.sh status

# 4. Ver logs
./run-all.sh logs

# 5. Parar serviços (opção 1)
./run-all.sh stop

# 5. Parar serviços (opção 2 - mais rápido)
./stop-all.sh
```

### Modo Desenvolvimento

```bash
# Inicia com auto-reload
./run-all.sh dev

# Ctrl+C para parar
```

---

## ⚖️ Comparação entre Métodos

| Característica | Makefile | Scripts Shell |
|---------------|----------|---------------|
| **Facilidade** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Recursos** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Portabilidade** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Organização** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Velocidade** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |

**Recomendação**: Use **Makefile** para desenvolvimento profissional e **Scripts Shell** para simplicidade.

---

## 🔧 Funcionalidades de Ambos os Métodos

### 1. Inicialização Inteligente

Ambos os métodos:
- ✅ Verificam e criam virtualenv automaticamente
- ✅ Instalam dependências se necessário
- ✅ Limpam portas em uso antes de iniciar
- ✅ Verificam health dos serviços após iniciar

### 2. Gerenciamento de Processos

- ✅ Salvam PIDs dos processos
- ✅ Graceful shutdown (SIGTERM → SIGKILL)
- ✅ Limpeza automática de processos órfãos

### 3. Logs Estruturados

- ✅ Logs salvos em `logs/`
- ✅ Um arquivo por serviço
- ✅ Visualização em tempo real

### 4. Health Checks

- ✅ Verificação automática após iniciar
- ✅ Comando dedicado para checar saúde
- ✅ Feedback visual (cores)

---

## 📊 URLs dos Serviços

Após iniciar os serviços, você pode acessar:

### Auth Service (porta 8001)

- **API**: http://localhost:8001
- **Documentação**: http://localhost:8001/docs
- **Health**: http://localhost:8001/health

### Survey Service (porta 8002)

- **API**: http://localhost:8002
- **Documentação**: http://localhost:8002/docs
- **Health**: http://localhost:8002/health

### Response Service (porta 8003)

- **API**: http://localhost:8003
- **Documentação**: http://localhost:8003/docs
- **Health**: http://localhost:8003/health

---

## 🐛 Troubleshooting

### Problema: "Porta já em uso"

**Solução com Makefile**:
```bash
make clean-ports
make start
```

**Solução com Scripts**:
```bash
./stop-all.sh
./run-all.sh start
```

**Solução manual**:
```bash
# Listar processos nas portas
lsof -i :8001,8002,8003

# Matar processos
lsof -ti:8001,8002,8003 | xargs kill -9
```

---

### Problema: "Virtual environment não encontrado"

Ambos os métodos criam automaticamente, mas se quiser fazer manualmente:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements-auth.txt
```

---

### Problema: "Serviço não inicia"

**1. Verificar logs**:

**Com Makefile**:
```bash
make logs-auth      # ou logs-survey, logs-response
```

**Com Script**:
```bash
cat logs/auth-service.log
cat logs/survey-service.log
cat logs/response-service.log
```

**2. Verificar se as portas estão livres**:
```bash
lsof -i :8001,8002,8003
```

**3. Verificar processos**:

**Com Makefile**:
```bash
make status
```

**Com Script**:
```bash
./run-all.sh status
```

---

### Problema: "Dependências não instaladas"

**Com Makefile**:
```bash
make install
```

**Com Script** (ou manual):
```bash
./venv/bin/pip install -r requirements-auth.txt
```

---

## 🎓 Exemplos Práticos

### Cenário 1: Desenvolvimento Diário

**Com Makefile**:
```bash
# Manhã - começar trabalho
make dev

# Durante o dia - código recarrega automaticamente

# Fim do dia - parar tudo
Ctrl+C
```

**Com Scripts**:
```bash
# Manhã
./run-all.sh dev

# Fim do dia
Ctrl+C
```

---

### Cenário 2: Testes Rápidos

**Com Makefile**:
```bash
make start          # Iniciar em background
make test           # Rodar testes
make logs           # Ver resultados
make stop           # Parar
```

**Com Scripts**:
```bash
./run-all.sh start
./run-all.sh test
./run-all.sh logs
./stop-all.sh
```

---

### Cenário 3: Deploy Local

**Com Makefile**:
```bash
make clean          # Limpar arquivos antigos
make install        # Garantir dependências
make start          # Iniciar serviços
make health         # Verificar saúde
make logs           # Monitorar
```

**Com Scripts**:
```bash
./run-all.sh start
./run-all.sh health
./run-all.sh logs
```

---

### Cenário 4: Debug de Problema

**Com Makefile**:
```bash
make stop           # Parar tudo
make clean          # Limpar logs
make start          # Reiniciar
make logs-auth      # Ver logs específicos
```

**Com Scripts**:
```bash
./stop-all.sh
rm -rf logs/*.log
./run-all.sh start
tail -f logs/auth-service.log
```

---

## 📝 Estrutura de Arquivos

```
MicroStack/
├── Makefile                    # ✅ Makefile completo
├── run-all.sh                  # ✅ Script principal
├── stop-all.sh                 # ✅ Script para parar
├── logs/                       # Logs dos serviços
│   ├── auth-service.log
│   ├── survey-service.log
│   ├── response-service.log
│   ├── auth.pid
│   ├── survey.pid
│   └── response.pid
├── services/
│   ├── auth-service/
│   │   └── main.py             # Auth Service (porta 8001)
│   ├── survey-service/
│   │   └── main.py             # Survey Service (porta 8002)
│   └── response-service/
│       └── main.py             # Response Service (porta 8003)
└── venv/                       # Virtual environment
    └── bin/
        └── uvicorn
```

---

## 🎯 Comandos Rápidos (Cheat Sheet)

### Makefile

```bash
make             # Mostra ajuda
make start       # Iniciar
make stop        # Parar
make restart     # Reiniciar
make status      # Status
make logs        # Logs
make dev         # Modo dev
make test        # Testes
make clean       # Limpar
```

### Scripts Shell

```bash
./run-all.sh start    # Iniciar
./run-all.sh stop     # Parar
./run-all.sh restart  # Reiniciar
./run-all.sh status   # Status
./run-all.sh logs     # Logs
./run-all.sh dev      # Modo dev
./run-all.sh test     # Testes
./stop-all.sh         # Parar rápido
```

---

## 💡 Dicas Profissionais

### 1. Alias para Rapidez

Adicione ao seu `~/.bashrc` ou `~/.zshrc`:

```bash
# Makefile
alias mstart="make start"
alias mstop="make stop"
alias mstatus="make status"
alias mlogs="make logs"

# Scripts
alias rstart="./run-all.sh start"
alias rstop="./stop-all.sh"
alias rstatus="./run-all.sh status"
```

### 2. Monitoramento Contínuo

```bash
# Terminal 1 - Logs em tempo real
make logs

# Terminal 2 - Status a cada 5 segundos
watch -n 5 make status
```

### 3. Desenvolvimento com Hot Reload

```bash
# Usar sempre o modo dev para recarregar ao salvar
make dev

# Ou
./run-all.sh dev
```

---

## 🚀 Próximos Passos

Depois de dominar a execução local:

1. **Explore a API**: http://localhost:8001/docs
2. **Execute os testes**: `make test` ou `./run-all.sh test`
3. **Integre com frontend**: Use os tokens JWT
4. **Deploy em produção**: Veja `DEPLOY.md`

---

## 📚 Documentação Adicional

- **Sistema de Autenticação**: `AUTH_SYSTEM_README.md`
- **Arquitetura**: `ARCHITECTURE.md`
- **Deploy**: `DEPLOY.md`
- **Testes**: `test_auth_system.py`

---

**Desenvolvido com ❤️ para facilitar seu desenvolvimento no MicroStack Platform**
