"""
Password hashing utilities using bcrypt directly
"""
import bcrypt
import os

BCRYPT_ROUNDS = int(os.getenv("BCRYPT_ROUNDS", 12))

def hash_password(password: str) -> str:
    """
    Hash password using bcrypt

    Args:
        password: Plain text password

    Returns:
        Hashed password
    """
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=BCRYPT_ROUNDS)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verificar se senha bate com hash

    Args:
        plain_password: Senha em texto plano
        hashed_password: Hash armazenado

    Returns:
        True se senha está correta
    """
    password_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    return bcrypt.checkpw(password_bytes, hashed_bytes)
