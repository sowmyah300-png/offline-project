"""
security.py — Password Hashing Utilities

NEVER store passwords as plain text!

bcrypt is used to:
1. HASH a password (signup) — turns "mypassword" into a random-looking string
2. VERIFY a password (login) — checks if the typed password matches the stored hash

Even if someone steals the database, they can't reverse the hash to get passwords.
"""

import bcrypt


def hash_password(plain_password: str) -> str:
    """
    Hash a plain-text password for safe storage.
    
    Used during signup:
        hashed = hash_password("mypassword123")
        # Store 'hashed' in the database, NOT the original password
    """
    # bcrypt.gensalt() creates a random "salt" that makes each hash unique
    # Even if two users have the same password, their hashes will be different
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Check if a plain-text password matches a stored hash.
    
    Used during login:
        if verify_password("mypassword123", user.hashed_password):
            # Password is correct, log them in
        else:
            # Wrong password
    """
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),
        hashed_password.encode("utf-8")
    )
