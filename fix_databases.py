import os
import re

# Configurações para cada serviço
services = {
    "survey-service": {
        "files": ["main.py", "database.py", "config.py"],
        "db_name": "survey_service.db"
    },
    "response-service": {
        "files": ["main.py", "database.py", "config.py"],
        "db_name": "response_service.db"
    },
    "auth-service": {
        "files": ["main.py", "database.py", "config.py"],
        "db_name": "auth_service.db"
    }
}

# Padrões para substituir
patterns = [
    (r"postgresql://[^'\"]+", "sqlite:///./{db_name}"),
    (r"postgresql\+psycopg2://[^'\"]+", "sqlite:///./{db_name}"),
    (r"postgresql\+asyncpg://[^'\"]+", "sqlite:///./{db_name}"),
]

base_path = "/home/nataliabarros1994/Downloads/MicroStack"

for service, config in services.items():
    service_path = os.path.join(base_path, "services", service)
    db_name = config["db_name"]

    print(f"\n🔧 Processando serviço: {service}")

    for file in config["files"]:
        file_path = os.path.join(service_path, file)

        if os.path.exists(file_path):
            print(f"   📄 Processando: {file}")

            with open(file_path, 'r') as f:
                content = f.read()

            original_content = content

            for pattern, replacement in patterns:
                content = re.sub(pattern, replacement.format(db_name=db_name), content)

            if content != original_content:
                with open(file_path, 'w') as f:
                    f.write(content)
                print(f"      ✅ Modificado")
            else:
                print(f"      ⏭️  Sem alterações")
        else:
            print(f"   ⚠️  Arquivo não encontrado: {file}")

print("\n✅ Modificações concluídas!")
