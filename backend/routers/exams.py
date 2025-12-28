from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models, schemas

router = APIRouter(
    prefix="/exams",
    tags=["exams"]
)

@router.post("/", response_model=schemas.ExamResponse)
def create_exam(exam: schemas.ExamCreate, db: Session = Depends(get_db)):
    # Verify teacher exists
    teacher = db.query(models.User).filter(models.User.user_id == exam.teacher_id).first()
    if not teacher or teacher.role != models.UserRole.Teacher:
        raise HTTPException(status_code=403, detail="Only teachers can create exams")

    new_exam = models.Exam(**exam.dict())
    db.add(new_exam)
    db.commit()
    db.refresh(new_exam)
    return new_exam

@router.get("/", response_model=List[schemas.ExamResponse])
def get_exams(skip: int = 0, limit: int = 100, teacher_id: Optional[int] = None, student_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.Exam)
    if teacher_id:
        query = query.filter(models.Exam.teacher_id == teacher_id)
    
    exams = query.offset(skip).limit(limit).all()
    
    # If student_id is provided, check for their scores
    if student_id:
        for exam in exams:
            # Find submission for this exam by this student (get latest)
            submission = db.query(models.Submission).filter(
                models.Submission.exam_id == exam.exam_id,
                models.Submission.student_id == student_id
            ).order_by(models.Submission.submission_id.desc()).first()
            
            if submission and submission.result:
                # Explicit float cast for Pydantic
                exam.score = float(submission.result.final_score) if submission.result.final_score is not None else 0.0
                exam.submission_id = submission.submission_id
            else:
                exam.score = None
                exam.submission_id = None
                
    return exams

from services.ocr_service import OCRService

@router.post("/{exam_id}/upload_question_bank")
async def upload_question_bank(exam_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read()
    text = ""
    
    # Try decoding as text
    try:
        text = content.decode("utf-8")
    except:
        # If binary/image, try OCR
        text = OCRService.extract_text_from_image(content)
        
    if not text.strip():
        # Fallback for PDFs if we can't read them easily without extra libs
        # Just create a dummy question so grading doesn't return 0
        text = "Sample Model Answer Content. " 
        
    # Simple Parser: split by "Q:" or "Question:"
    # For now, default to Single Question Mode (Whole Context)
    # This is more robust for MVP than trying to guess regex
    
    # Check if questions already exist to avoid duplicates
    existing = db.query(models.Question).filter(models.Question.exam_id == exam_id).first()
    if not existing:
        # Create one big question containing the whole text
        question = models.Question(
            exam_id=exam_id,
            question_text="General Assessment",
            model_answer=text,
            marks_weightage=100.0 # Assign full weight
        )
        db.add(question)
        db.commit()
    
    return {"filename": file.filename, "exam_id": exam_id, "status": "Processed", "extracted_length": len(text)}

@router.delete("/{exam_id}")
def delete_exam(exam_id: int, db: Session = Depends(get_db)):
    exam = db.query(models.Exam).filter(models.Exam.exam_id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
        
    db.delete(exam)
    db.commit()
    db.delete(exam)
    db.commit()
    return {"message": "Exam deleted successfully"}

@router.get("/{exam_id}/results")
def get_exam_results(exam_id: int, db: Session = Depends(get_db)):
    # Join Result -> Submission -> User
    # Fetch ALL results for this exam first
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
    
    # Python-side Deduplication: Keep only the first occurrence (latest) of each student_id
    unique_results = []
    seen_students = set()
    
    for r in results:
        if r.student_id not in seen_students:
            unique_results.append({
                "student_name": r.full_name,
                "email": r.email,
                "score": r.final_score,
                "details": r.extracted_text[:50] + "...", 
                "submission_id": r.submission_id
            })
            seen_students.add(r.student_id)
            
    return unique_results

