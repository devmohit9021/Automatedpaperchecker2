from database import SessionLocal
import models

db = SessionLocal()
exam_id = 6 # "Exam testinggggg"

print(f"--- Debugging Results for Exam {exam_id} ---")

# 1. Check Submissions
submissions = db.query(models.Submission).filter(models.Submission.exam_id == exam_id).all()
print(f"Submissions found: {len(submissions)}")
for s in submissions:
    print(f"  SubID: {s.submission_id}, StudentID: {s.student_id}, HasResult: {s.result is not None}")
    
    # Check User
    user = db.query(models.User).filter(models.User.user_id == s.student_id).first()
    print(f"    User: {user.full_name if user else 'NOT FOUND'}")

# 2. Run the Exact Query
print("\n--- Running Main Query ---")
results = db.query(
    models.Result.final_score,
    models.User.full_name,
    models.User.email,
    models.Submission.extracted_text,
    models.Submission.submission_id,
    models.Submission.student_id
).join(models.Submission, models.Result.submission_id == models.Submission.submission_id)\
 .join(models.User, models.Submission.student_id == models.User.user_id)\
 .filter(models.Submission.exam_id == exam_id)\
 .order_by(models.Submission.submission_id.desc())\
 .all()

print(f"Query returned {len(results)} rows.")
for r in results:
    print(r)
