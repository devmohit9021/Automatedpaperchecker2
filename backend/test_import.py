import sys
import os
sys.path.append(os.getcwd())

print("Attempting to import database...")
try:
    from database import get_db, SessionLocal
    print("Database imported.")
except Exception as e:
    print(f"Database import failed: {e}")

print("Attempting to import submissions router...")
try:
    from routers import submissions
    print("Submissions imported.")
except Exception as e:
    print(f"Submissions import failed: {e}")
