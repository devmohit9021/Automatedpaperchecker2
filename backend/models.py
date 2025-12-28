from sqlalchemy import Column, Integer, String, Text, Enum, DateTime, ForeignKey, JSON, DECIMAL, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class UserRole(str, enum.Enum):
    Teacher = "Teacher"
    Student = "Student"

class ExamStatus(str, enum.Enum):
    Active = "Active"
    Closed = "Closed"

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    firebase_uid = Column(String(255), unique=True, index=True)
    full_name = Column(String(100))
    email = Column(String(100), unique=True, index=True)
    role = Column(Enum(UserRole))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    exams = relationship("Exam", back_populates="teacher")
    submissions = relationship("Submission", back_populates="student")

class Exam(Base):
    __tablename__ = "exams"

    exam_id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("users.user_id"))
    exam_title = Column(String(255))
    total_marks = Column(Integer)
    question_bank_url = Column(Text)
    status = Column(Enum(ExamStatus), default=ExamStatus.Active)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    teacher = relationship("User", back_populates="exams")
    questions = relationship("Question", back_populates="exam")
    submissions = relationship("Submission", back_populates="exam")
    analytics = relationship("Analytics", back_populates="exam", uselist=False)

class Question(Base):
    __tablename__ = "questions"

    question_id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.exam_id"))
    question_text = Column(Text)
    model_answer = Column(Text)
    marks_weightage = Column(Integer)
    key_concepts = Column(JSON)

    exam = relationship("Exam", back_populates="questions")

class Submission(Base):
    __tablename__ = "submissions"

    submission_id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.exam_id"))
    student_id = Column(Integer, ForeignKey("users.user_id"))
    answer_sheet_url = Column(Text)
    extracted_text = Column(Text) # LONGTEXT in MySQL, Text is fine here
    submission_date = Column(DateTime(timezone=True), server_default=func.now())

    exam = relationship("Exam", back_populates="submissions")
    student = relationship("User", back_populates="submissions")
    result = relationship("Result", back_populates="submission", uselist=False)

class Result(Base):
    __tablename__ = "results"

    result_id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("submissions.submission_id"))
    ai_generated_score = Column(DECIMAL(5, 2))
    final_score = Column(DECIMAL(5, 2))
    matched_concepts = Column(JSON)
    missing_concepts = Column(JSON)
    ai_feedback = Column(Text)
    teacher_comments = Column(Text)
    is_reviewed = Column(Boolean, default=False)

    submission = relationship("Submission", back_populates="result")

class Analytics(Base):
    __tablename__ = "analytics"

    analytics_id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.exam_id"))
    average_score = Column(DECIMAL(5, 2))
    highest_score = Column(DECIMAL(5, 2))
    frequently_missed_concepts = Column(JSON)
    last_updated = Column(DateTime(timezone=True), onupdate=func.now())

    exam = relationship("Exam", back_populates="analytics")
