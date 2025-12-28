from database import SessionLocal
import models
from sqlalchemy import text

db = SessionLocal()

print("--- USERS ---")
users = db.query(models.User).all()
for u in users:
    print(f"ID: {u.user_id} | Name: {u.full_name} | Role: {u.role}")

print("\n--- SUBMISSIONS ---")
submissions = db.query(models.Submission).all()
for s in submissions:
    print(f"SubID: {s.submission_id} | ExamID: {s.exam_id} | StudentID: {s.student_id}")

print("\n--- RESULTS ---")
results = db.query(models.Result).all()
for r in results:
    print(f"ResultID: {r.result_id} | SubID: {r.submission_id} | Score: {r.final_score}")
