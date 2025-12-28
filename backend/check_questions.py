from database import SessionLocal
import models

db = SessionLocal()
exams = db.query(models.Exam).all()

for exam in exams:
    print(f"Exam ID: {exam.exam_id} | Title: {exam.exam_title}")
    questions = db.query(models.Question).filter(models.Question.exam_id == exam.exam_id).all()
    print(f"  Questions: {len(questions)}")
    if questions:
        print(f"  Sample Q: {questions[0].question_text[:50]}...")
    else:
        print("  [WARNING] No questions found!")
print("-" * 20)
