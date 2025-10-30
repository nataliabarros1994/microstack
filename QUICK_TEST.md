# 🚀 Guia Rápido - Testar MicroStack

## ✅ Teste Realizado com Sucesso!

### Pesquisa Criada:
- **ID:** `4e262eb2-b414-4e67-9184-485c25f7b0b2`
- **Título:** Pesquisa de Satisfação do Produto
- **Descrição:** Nos ajude a melhorar
- **Perguntas:** 2 perguntas (múltipla escolha)
- **URL Pública:** http://localhost:3000/survey/4e262eb2-b414-4e67-9184-485c25f7b0b2

### Serviços Ativos:
- ✅ Survey Service (porta 8000)
- ✅ Response Service (porta 8003)

## 🎯 Como Usar

### 1. Iniciar Todos os Serviços
```bash
./start_microstack.sh
```

### 2. Executar Testes Automáticos
```bash
./test_api.sh
```

### 3. Criar uma Pesquisa Manualmente
```bash
curl -X POST "http://localhost:8000/surveys?user_id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Minha Pesquisa",
    "description": "Descrição",
    "questions": [
      {
        "id": "q1",
        "type": "multiple_choice",
        "question": "Sua pergunta aqui?",
        "options": ["Opção 1", "Opção 2", "Opção 3"],
        "required": true
      }
    ]
  }'
```

### 4. Listar Pesquisas
```bash
curl "http://localhost:8000/surveys?user_id=1"
```

### 5. Ver Detalhes de uma Pesquisa
```bash
curl "http://localhost:8000/surveys/4e262eb2-b414-4e67-9184-485c25f7b0b2?user_id=1"
```

## 📚 Documentação Completa

- **API_EXAMPLES.md** - Exemplos completos de uso da API
- **README-SURVEY.md** - Documentação completa do projeto
- **README.md** - Visão geral do projeto

## 🔧 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `start_microstack.sh` | Inicia todos os serviços com testes |
| `start_services.sh` | Inicia com logging avançado |
| `start_all.sh` | Inicia com portas customizadas |
| `stop_services.sh` | Para todos os serviços |
| `test_api.sh` | Executa testes completos |
| `init_sqlite.sh` | Inicializa bancos de dados |

## 🌐 URLs de Acesso

| Serviço | URL | Documentação API |
|---------|-----|------------------|
| Survey Service | http://localhost:8000 | http://localhost:8000/docs |
| Response Service | http://localhost:8003 | http://localhost:8003/docs |
| Auth Service | http://localhost:8002 | http://localhost:8002/docs |
| Frontend | http://localhost:3000 | - |

## 🎨 Próximos Passos

1. ✅ Criar pesquisa via API - **CONCLUÍDO**
2. ✅ Listar pesquisas - **CONCLUÍDO**
3. 📝 Submeter respostas via API
4. 📊 Ver analytics das respostas
5. 🌐 Testar frontend em http://localhost:3000

## 💡 Dicas

- Use `python3 -m json.tool` para formatar JSON
- Consulte os logs em `logs/` para debugging
- Veja a documentação Swagger em `/docs`
- Execute `./stop_services.sh` antes de `./start_microstack.sh`

---

**Status:** ✅ Sistema funcional e testado!
