# 🚀 Como Executar os Serviços MicroStack

## ⚡ TL;DR - Início Rápido

### Opção 1: Makefile (Recomendado)
```bash
make start      # Iniciar tudo
make stop       # Parar tudo
make status     # Ver status
make logs       # Ver logs
```

### Opção 2: Scripts Shell
```bash
./run-all.sh start    # Iniciar tudo
./stop-all.sh         # Parar tudo
./run-all.sh status   # Ver status
./run-all.sh logs     # Ver logs
```

---

## 📋 Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `Makefile` | Gerenciamento completo via Make |
| `run-all.sh` | Script principal shell |
| `stop-all.sh` | Script rápido para parar |
| `QUICK_RUN_GUIDE.md` | Guia detalhado completo |

---

## 🎯 Comandos Essenciais

### Via Makefile

```bash
# Inicialização
make install          # Instalar dependências (primeira vez)
make start            # Iniciar serviços em background
make dev              # Modo desenvolvimento (auto-reload)

# Controle
make stop             # Parar todos os serviços
make restart          # Reiniciar todos os serviços

# Monitoramento
make status           # Status dos serviços
make health           # Health check
make logs             # Ver logs de todos
make logs-auth        # Ver logs do Auth Service
make logs-survey      # Ver logs do Survey Service
make logs-response    # Ver logs do Response Service

# Testes e Limpeza
make test             # Executar testes
make clean            # Limpar logs e temporários
make help             # Ver todos os comandos
```

### Via Scripts Shell

```bash
# Inicialização
./run-all.sh start    # Iniciar serviços em background
./run-all.sh dev      # Modo desenvolvimento (auto-reload)

# Controle
./run-all.sh stop     # Parar todos os serviços
./stop-all.sh         # Parar (forma rápida)
./run-all.sh restart  # Reiniciar todos os serviços

# Monitoramento
./run-all.sh status   # Status dos serviços
./run-all.sh health   # Health check
./run-all.sh logs     # Ver logs de todos

# Testes
./run-all.sh test     # Executar testes
./run-all.sh help     # Ver todos os comandos
```

---

## 🏗️ Serviços e Portas

| Serviço | Porta | Arquivo | Documentação |
|---------|-------|---------|--------------|
| Auth Service | 8001 | `services/auth-service/main.py` | http://localhost:8001/docs |
| Survey Service | 8002 | `services/survey-service/main.py` | http://localhost:8002/docs |
| Response Service | 8003 | `services/response-service/main.py` | http://localhost:8003/docs |

---

## 💡 Funcionalidades Implementadas

### ✅ Ambos os Métodos (Makefile e Scripts)

1. **Gerenciamento Automático de Ambiente**
   - Cria virtualenv automaticamente se não existir
   - Instala dependências automaticamente
   - Verifica e atualiza pacotes

2. **Gerenciamento Inteligente de Processos**
   - Limpa portas em uso antes de iniciar
   - Salva PIDs de cada processo
   - Graceful shutdown (SIGTERM → SIGKILL)
   - Detecta e mata processos órfãos

3. **Logs Estruturados**
   - Um arquivo de log por serviço
   - Logs salvos em `logs/`
   - Visualização em tempo real com `tail -f`
   - Logs individuais ou combinados

4. **Health Checks**
   - Verifica saúde de cada serviço
   - Testa conectividade HTTP
   - Feedback visual colorido
   - Verifica após inicialização

5. **Modo Desenvolvimento**
   - Auto-reload ao salvar arquivos
   - Perfeito para desenvolvimento local
   - Logs em tempo real no terminal

6. **Status e Monitoramento**
   - Verifica se processos estão rodando
   - Mostra PIDs ativos
   - Status individual por serviço

---

## 📊 Fluxo de Trabalho Recomendado

### Desenvolvimento Diário

```bash
# Manhã - Começar trabalho
make dev
# ou
./run-all.sh dev

# Durante o dia
# Edite código → Salve → Recarrega automaticamente

# Fim do dia
Ctrl+C
```

### Testes

```bash
# Iniciar em background
make start

# Executar testes
make test

# Ver logs se houver problemas
make logs

# Parar
make stop
```

### Debug

```bash
# Parar tudo e limpar
make clean-all

# Iniciar novamente
make start

# Ver logs específicos
make logs-auth        # ou logs-survey, logs-response
```

---

## 🔧 Estrutura de Logs e PIDs

```
logs/
├── auth-service.log       # Logs do Auth Service
├── survey-service.log     # Logs do Survey Service
├── response-service.log   # Logs do Response Service
├── auth.pid              # PID do Auth Service
├── survey.pid            # PID do Survey Service
└── response.pid          # PID do Response Service
```

---

## 🐛 Troubleshooting Rápido

### Porta já em uso

```bash
make clean-ports
# ou
lsof -ti:8001,8002,8003 | xargs kill -9
```

### Serviços não iniciam

```bash
# Ver logs
make logs-auth

# Verificar processos
make status

# Limpar tudo e reiniciar
make clean-all
make start
```

### Dependências não instaladas

```bash
make install
```

---

## 🎓 Exemplos Práticos

### Exemplo 1: Primeira vez usando o projeto

```bash
# 1. Instalar tudo
make install

# 2. Iniciar serviços
make start

# 3. Verificar se está tudo OK
make health

# 4. Testar
make test

# 5. Ver documentação
# Abrir http://localhost:8001/docs no navegador
```

### Exemplo 2: Desenvolvimento com auto-reload

```bash
# Iniciar em modo dev
make dev

# Editar código em services/auth-service/main.py
# Salvar arquivo
# Ver no terminal: "Detected file change, reloading..."

# Ctrl+C quando terminar
```

### Exemplo 3: Debug de um serviço específico

```bash
# Parar tudo
make stop

# Ver logs do serviço problemático
cat logs/auth-service.log

# Limpar logs antigos
make clean

# Iniciar novamente
make start

# Monitorar logs em tempo real
make logs-auth
```

---

## 🎨 Cores no Terminal

Ambos os métodos usam cores para facilitar visualização:

- 🟢 **Verde**: Sucesso, serviço rodando
- 🟡 **Amarelo**: Avisos, informações
- 🔴 **Vermelho**: Erros, serviço parado
- 🔵 **Azul**: Cabeçalhos, títulos

---

## 📚 Documentação Completa

Para mais detalhes, consulte:

- **`QUICK_RUN_GUIDE.md`** - Guia completo e detalhado
- **`AUTH_SYSTEM_README.md`** - Sistema de autenticação
- **`ARCHITECTURE.md`** - Arquitetura do projeto

---

## ✨ Vantagens de Cada Método

### Makefile

✅ Mais organizado e profissional
✅ Comandos curtos e mnemônicos
✅ Dependências automáticas entre targets
✅ Padrão da indústria
✅ Melhor para projetos grandes

### Scripts Shell

✅ Mais portável
✅ Fácil de entender e modificar
✅ Não requer Make instalado
✅ Melhor para iniciantes
✅ Mais verboso e explícito

**Recomendação**: Use o que você preferir! Ambos fazem a mesma coisa.

---

## 🚀 Comandos Mais Usados

```bash
# INICIAR
make start              # ou ./run-all.sh start

# PARAR
make stop               # ou ./stop-all.sh

# STATUS
make status             # ou ./run-all.sh status

# LOGS
make logs               # ou ./run-all.sh logs

# DESENVOLVIMENTO
make dev                # ou ./run-all.sh dev
```

---

**Pronto para começar! 🎉**

Escolha seu método preferido e execute:

```bash
make start
# ou
./run-all.sh start
```

Depois abra http://localhost:8001/docs para explorar a API!
