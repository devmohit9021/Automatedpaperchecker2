# AI-Driven Automated Paper Checker 📝🤖

An intelligent mobile application that automates the grading of handwritten student answer sheets using **OCR (Tesseract)** and **Semantic Analysis (SBERT)**.

## 🚀 Features

### 👨‍🏫 Teacher Dashboard
- **Create Exams**: Set exam titles and upload Model Answers (Question Bank).
- **View Results**: See a list of all students and their AI-generated scores.
- **Manual Grading**: Override AI scores with manual reviews.
- **PDF Export**: Download class result reports.

### 👩‍🎓 Student Dashboard
- **Take Exams**: Browse available exams.
- **Upload Answer Sheets**: Capture handwritten answers via camera or gallery.
- **Instant Feedback**: View scores and AI-generated feedback immediately (after processing).
- **History**: View past exam performance.

## 🛠️ Tech Stack

- **Mobile App**: React Native (Expo), NativeWind (Tailwind CSS).
- **Backend API**: Python (FastAPI).
- **Database**: MySQL (SQLAlchemy ORM).
- **AI/ML**: 
  - **OCR**: `pytesseract` (Google Tesseract OCR)
  - **NLP**: `sentence-transformers` (SBERT - `all-MiniLM-L6-v2`)

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js & npm
- MySQL Server
- Tesseract OCR installed on system

### 1. Backend Setup (Python)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\activate.ps1

pip install -r requirements.txt

# Configure .env file with your Database URL
# DATABASE_URL=mysql+pymysql://user:pass@localhost/db_name

# Start Server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Mobile App Setup (React Native)
```bash
cd mobile
npm install

# Start Expo
npx expo start -c
```

## 🧠 How Grading Works
1. **Extraction**: Tesseract OCR extracts text from the uploaded student image.
2. **Comparison**: SBERT generates vector embeddings for both the student answer and the model answer.
3. **Scoring**: A cosine similarity score (0-100%) is calculated.
4. **Hybrid Logic**: The final score combines Semantic Similarity (60%) + Keyword Matching (40%).


