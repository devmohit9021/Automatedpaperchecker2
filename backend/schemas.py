from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    Teacher = "Teacher"
    Student = "Student"

class UserBase(BaseModel):
    firebase_uid: str
    full_name: str
    email: EmailStr
    role: UserRole

class UserCreate(UserBase):
    pass

class UserLogin(BaseModel):
    email: EmailStr

class UserResponse(UserBase):
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ExamStatus(str, Enum):
    Active = "Active"
    Closed = "Closed"

class ExamBase(BaseModel):
    exam_title: str
    total_marks: int
    question_bank_url: str
    status: ExamStatus = ExamStatus.Active

class ExamCreate(ExamBase):
    teacher_id: int

class ExamResponse(ExamBase):
    exam_id: int
    teacher_id: int
    created_at: datetime
    score: Optional[float] = None
    submission_id: Optional[int] = None

    class Config:
        from_attributes = True
