import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, BackgroundTasks
from sqlalchemy.orm import Session
import models, schemas
from database import get_db, SessionLocal
from services.ocr_service import OCRService
from services.grading_service import GradingService

router = APIRouter(
    prefix="/submissions",
    tags=["submissions"]
)

from typing import List

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def process_submission_fully(submission_id: int, file_paths: list):
    db = SessionLocal()
    try:
        print(f"Starting background processing for submission {submission_id}")
        submission = db.query(models.Submission).filter(models.Submission.submission_id == submission_id).first()
        if not submission:
            return

        # 1. Perform OCR on saved files
        combined_text = ""
        for path in file_paths:
            try:
                with open(path, "rb") as f:
                    content = f.read()
                    text_chunk = OCRService.extract_text_from_image(content)
                    combined_text += text_chunk + "\n"
            except Exception as e:
                print(f"Error processing file {path}: {e}")
        
        # Update submission with extracted text
        submission.extracted_text = combined_text
        db.commit() # Save text first

        # 2. Grading
        exam = db.query(models.Exam).filter(models.Exam.exam_id == submission.exam_id).first()
        
        grading_service = GradingService()
        evaluation = grading_service.evaluate_submission(combined_text, exam.questions)

        overall_feedback = " ".join([r['feedback'] for r in evaluation["details"]])[:500] 

        result = models.Result(
            submission_id=submission.submission_id,
            ai_generated_score=evaluation["total_score"],
            final_score=evaluation["total_score"],
            matched_concepts=evaluation["details"],
            missing_concepts=[],
            ai_feedback=overall_feedback,
            is_reviewed=False
        )
        db.add(result)
        db.commit()
        print(f"Grading complete for submission {submission_id}")

        # Cleanup files
        for path in file_paths:
            try:
                os.remove(path)
            except:
                pass

    except Exception as e:
        print(f"Error in background grading: {e}")
    finally:
        db.close()

@router.post("/{exam_id}")
async def submit_exam(exam_id: int, student_id: int, background_tasks: BackgroundTasks, files: List[UploadFile] = File(...), db: Session = Depends(get_db)):
    # 1. Save files to disk immediately
    file_paths = []
    
    # Create submission record first to get ID
    submission = models.Submission(
        exam_id=exam_id,
        student_id=student_id,
        answer_sheet_url="local_storage", 
        extracted_text="" # Empty for now, filled by background task
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)
    
    for i, file in enumerate(files):
        # Generate safe filename
        ext = file.filename.split('.')[-1] if '.' in file.filename else "jpg"
        filename = f"sub_{submission.submission_id}_file_{i}.{ext}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        file_paths.append(filepath)
    
    # 2. Trigger Full Processing (OCR + Grading) in Background
    background_tasks.add_task(process_submission_fully, submission.submission_id, file_paths)
    
    return {"submission_id": submission.submission_id, "score": None, "status": "Processing"}

@router.get("/{submission_id}")
def get_submission_result(submission_id: int, db: Session = Depends(get_db)):
    result = db.query(models.Result).filter(models.Result.submission_id == submission_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
        
    return {
        "score": result.final_score,
        "feedback": result.ai_feedback,
        "details": result.matched_concepts # This contains q-wise feedback
    }

from pydantic import BaseModel

class ScoreUpdate(BaseModel):
    score: float

@router.put("/{submission_id}/score")
def update_submission_score(submission_id: int, score_data: ScoreUpdate, db: Session = Depends(get_db)):
    result = db.query(models.Result).filter(models.Result.submission_id == submission_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    
    result.final_score = score_data.score
    # Mark as reviewed since teacher manually edited it
    result.is_reviewed = True 
    db.commit()
    
    return {"message": "Score updated successfully", "final_score": result.final_score}
