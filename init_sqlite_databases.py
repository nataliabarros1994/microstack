#!/usr/bin/env python3
"""
Script para inicializar bancos de dados SQLite dos serviços
"""
import os
import sys

print("🗄️  Inicializando bancos de dados SQLite...")
print("=" * 50)

# Mudar para o diretório do projeto
base_dir = "/home/nataliabarros1994/Downloads/MicroStack"
os.chdir(base_dir)

# Survey Service
print("\n📊 Survey Service")
print("-" * 30)
try:
    os.chdir(os.path.join(base_dir, "services/survey-service"))
    from database import Base, engine
    from models import survey, question

    Base.metadata.create_all(bind=engine)
    print("✅ Tabelas criadas: surveys, questions, survey_responses, response_answers")
except Exception as e:
    print(f"❌ Erro: {e}")

# Response Service
print("\n📝 Response Service")
print("-" * 30)
try:
    os.chdir(os.path.join(base_dir, "services/response-service"))
    sys.path.insert(0, os.getcwd())

    # Limpar módulos já importados
    for mod in list(sys.modules.keys()):
        if 'database' in mod or 'models' in mod:
            del sys.modules[mod]

    from database import Base, engine
    from models import response

    Base.metadata.create_all(bind=engine)
    print("✅ Tabelas criadas: survey_responses, response_answers")
except Exception as e:
    print(f"❌ Erro: {e}")

print("\n" + "=" * 50)
print("✅ Inicialização concluída!")
print("\nBancos de dados criados:")
print(f"  - {base_dir}/services/survey-service/survey_service.db")
print(f"  - {base_dir}/services/response-service/response_service.db")
print("\n💡 Agora você pode iniciar os serviços:")
print("  cd services/survey-service && uvicorn main:app --reload --port 8001")
print("  cd services/response-service && uvicorn main:app --reload --port 8002")
