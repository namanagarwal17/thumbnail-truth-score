from pathlib import Path
from shutil import copyfileobj
from datetime import timedelta

from fastapi import FastAPI, File, Form, UploadFile, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import easyocr

from database import Base, engine, get_db
from models import User, Analysis
from schemas import UserSignup, UserLogin
from auth import (
    get_user_by_email,
    create_user,
    authenticate_user,
    create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES,
)
from scoring import generate_truth_score

app = FastAPI()
Base.metadata.create_all(bind=engine)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

reader = easyocr.Reader(["en"], gpu=False)


def clean_ocr_token(token: str) -> str:
    token = token.strip().lower()
    token = "".join(ch for ch in token if ch.isalnum() or ch in "/%")
    return token


def extract_text_easyocr(image_path: Path):
    try:
        results = reader.readtext(str(image_path), detail=1, paragraph=False)
    except Exception:
        return "", 0.0

    words = []
    confidences = []

    for item in results:
        if len(item) < 3:
            continue

        _, text, conf = item
        clean = clean_ocr_token(str(text))

        if conf < 0.35:
            continue
        if not clean:
            continue
        if len(clean) <= 1:
            continue
        if len(clean) <= 2 and clean not in {"5", "am", "up", "no"}:
            continue
        if clean.isdigit() and clean != "5":
            continue
        if len(clean) > 25:
            continue
        if len(set(clean)) == 1 and len(clean) >= 3:
            continue

        words.append(clean)
        confidences.append(conf)

    extracted = " ".join(words).strip()

    avg_conf = sum(confidences) / len(confidences) if confidences else 0.0
    total_results = len(results) if results else 1
    keep_ratio = len(words) / total_results
    adjusted_conf = avg_conf * keep_ratio

    return extracted, adjusted_conf


@app.get("/")
def home():
    return {"message": "Thumbnail Truth Score Backend Running"}


@app.get("/db-check")
def db_check():
    return {"message": "Database connected and tables created successfully"}


@app.post("/signup")
def signup(user: UserSignup, db: Session = Depends(get_db)):
    existing_user = get_user_by_email(db, user.email)

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = create_user(
        db=db,
        name=user.name,
        email=user.email,
        password=user.password,
    )

    return {
        "message": "User created successfully",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "created_at": new_user.created_at,
        },
    }


@app.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    authenticated_user = authenticate_user(db, user.email, user.password)

    if not authenticated_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": authenticated_user.email, "user_id": authenticated_user.id},
        expires_delta=access_token_expires,
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": authenticated_user.id,
            "name": authenticated_user.name,
            "email": authenticated_user.email,
            "created_at": authenticated_user.created_at,
        },
    }


@app.post("/analyze")
async def analyze_thumbnail(
    request: Request,
    user_id: int = Form(...),
    thumbnail: UploadFile = File(...),
    title: str = Form(...),
    description: str = Form(...),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    file_path = UPLOAD_DIR / thumbnail.filename

    with open(file_path, "wb") as buffer:
        copyfileobj(thumbnail.file, buffer)

    extracted_text, ocr_confidence = extract_text_easyocr(file_path)

    score_result = generate_truth_score(
        extracted_text=extracted_text,
        title=title,
        description=description,
        ocr_confidence=ocr_confidence,
    )

    new_analysis = Analysis(
        user_id=user_id,
        image_name=thumbnail.filename,
        extracted_text=extracted_text,
        title=title,
        description=description,
        truth_score=score_result["truth_score"],
        category=score_result["category"],
        reason=score_result["reason"],
    )

    db.add(new_analysis)
    db.commit()
    db.refresh(new_analysis)

    base_url = str(request.base_url).rstrip("/")

    return {
        "id": new_analysis.id,
        "user_id": new_analysis.user_id,
        "filename": thumbnail.filename,
        "image_name": thumbnail.filename,
        "image_url": f"{base_url}/uploads/{thumbnail.filename}",
        "extracted_text": extracted_text,
        "truth_score": score_result["truth_score"],
        "category": score_result["category"],
        "reason": score_result["reason"],
        "matched_words": score_result["matched_words"],
        "mismatch_words": score_result["mismatch_words"],
        "exaggerated_words": score_result["exaggerated_words"],
        "clickbait_phrases": score_result["clickbait_phrases"],
        "ocr_confidence": round(ocr_confidence, 3),
        "created_at": new_analysis.created_at,
    }


@app.get("/history/{user_id}")
def get_user_history(user_id: int, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    analyses = (
        db.query(Analysis)
        .filter(Analysis.user_id == user_id)
        .order_by(Analysis.created_at.desc())
        .all()
    )

    base_url = str(request.base_url).rstrip("/")

    return {
        "user_id": user_id,
        "history": [
            {
                "id": item.id,
                "user_id": item.user_id,
                "image_name": item.image_name,
                "image_url": f"{base_url}/uploads/{item.image_name}" if item.image_name else None,
                "extracted_text": item.extracted_text,
                "title": item.title,
                "description": item.description,
                "truth_score": item.truth_score,
                "category": item.category,
                "reason": item.reason,
                "created_at": item.created_at,
            }
            for item in analyses
        ],
    }


@app.get("/dashboard-stats/{user_id}")
def get_dashboard_stats(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    analyses = (
        db.query(Analysis)
        .filter(Analysis.user_id == user_id)
        .order_by(Analysis.created_at.desc())
        .all()
    )

    total_analyses = len(analyses)

    if total_analyses > 0:
        average_truth_score = round(
            sum(item.truth_score for item in analyses) / total_analyses
        )
        honest_cases = sum(1 for item in analyses if item.category == "Honest")
        misleading_cases = total_analyses - honest_cases
        latest_category = analyses[0].category
        latest_score = analyses[0].truth_score
        latest_title = analyses[0].title
    else:
        average_truth_score = 0
        honest_cases = 0
        misleading_cases = 0
        latest_category = "No Data"
        latest_score = 0
        latest_title = "No analysis yet"

    return {
        "user_id": user_id,
        "total_analyses": total_analyses,
        "average_truth_score": average_truth_score,
        "honest_cases": honest_cases,
        "misleading_cases": misleading_cases,
        "latest_category": latest_category,
        "latest_score": latest_score,
        "latest_title": latest_title,
    }