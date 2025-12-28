from fastapi import FastAPI
from database import engine, Base
from routers import auth, exams, submissions

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Paper Checker API")

app.include_router(auth.router)
app.include_router(exams.router)
app.include_router(submissions.router)

@app.get("/")
def read_root():
    return {"message": "AI Paper Checker Backend is Running"}

# Trigger reload
