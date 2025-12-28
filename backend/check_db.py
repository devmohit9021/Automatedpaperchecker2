import sqlalchemy
from sqlalchemy import create_engine, text
from urllib.parse import quote_plus
import os
from dotenv import load_dotenv

load_dotenv()

# Parse the URL to get credentials but remove the DB name to connect to server root
db_url = os.getenv("DATABASE_URL")
# Assuming format: mysql+pymysql://user:pass@host/dbname
# We want: mysql+pymysql://user:pass@host/

try:
    if "/paper_checker" in db_url:
        root_url = db_url.replace("/paper_checker", "/")
    else:
        root_url = db_url

    print(f"Connecting to MySQL root: {root_url.split('@')[1]}") # Print host only for privacy
    
    engine = create_engine(root_url)

    with engine.connect() as conn:
        print("Connected to MySQL server.")
        result = conn.execute(text("SHOW DATABASES LIKE 'paper_checker'"))
        exists = result.fetchone()
        
        if exists:
            print("Database 'paper_checker' exists. Dropping it to ensure clean state...")
            conn.execute(text("DROP DATABASE paper_checker"))
            print("Database dropped.")
        
        print("Creating database 'paper_checker'...")
        conn.execute(text("CREATE DATABASE paper_checker"))
        print("Database 'paper_checker' created successfully.")

    # Now verify connection to the specific DB
    print("Verifying connection to 'paper_checker'...")
    db_engine = create_engine(db_url)
    with db_engine.connect() as conn:
        print("Successfully connected to 'paper_checker' database.")

except Exception as e:
    print(f"ERROR: {e}")
