#!/bin/bash

echo "🗄️  Inicializando bancos de dados SQLite..."
echo "=================================================="

cd /home/nataliabarros1994/Downloads/MicroStack

# Ativar virtual environment
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "❌ Virtual environment não encontrado. Execute ./setup.sh primeiro."
    exit 1
fi

# Survey Service
echo ""
echo "📊 Survey Service"
echo "------------------------------"
cd services/survey-service

python3 << 'EOF'
try:
    from database import Base, engine
    from models import survey, question

    Base.metadata.create_all(bind=engine)
    print("✅ Tabelas criadas: surveys, questions, survey_responses, response_answers")
    print("   Arquivo: survey_service.db")
except Exception as e:
    print(f"❌ Erro: {e}")
EOF

cd ../..

# Response Service
echo ""
echo "📝 Response Service"
echo "------------------------------"
cd services/response-service

python3 << 'EOF'
try:
    from database import Base, engine
    from models import response

    Base.metadata.create_all(bind=engine)
    print("✅ Tabelas criadas: survey_responses, response_answers")
    print("   Arquivo: response_service.db")
except Exception as e:
    print(f"❌ Erro: {e}")
EOF

cd ../..

echo ""
echo "=================================================="
echo "✅ Inicialização concluída!"
echo ""
echo "Verifique os bancos de dados criados:"
ls -lh services/survey-service/*.db 2>/dev/null
ls -lh services/response-service/*.db 2>/dev/null
echo ""
echo "💡 Agora você pode iniciar os serviços:"
echo "  Terminal 1: cd services/survey-service && uvicorn main:app --reload --port 8001"
echo "  Terminal 2: cd services/response-service && uvicorn main:app --reload --port 8002"
echo ""
