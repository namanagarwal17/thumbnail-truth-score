from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    created_at: datetime

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    message: str
    user: UserResponse


class AnalysisCreate(BaseModel):
    title: str
    description: str


class AnalysisResponse(BaseModel):
    id: int
    user_id: int
    image_name: str
    extracted_text: Optional[str] = None
    title: str
    description: str
    truth_score: int
    category: str
    reason: str
    created_at: datetime

    class Config:
        from_attributes = True


class AnalyzeAPIResponse(BaseModel):
    filename: str
    extracted_text: str
    truth_score: int
    category: str
    reason: str
    matched_words: List[str]
    mismatch_words: List[str]
    exaggerated_words: List[str]
    clickbait_phrases: List[str]


class AnalyzeSaveResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    extracted_text: str
    truth_score: int
    category: str
    reason: str
    matched_words: List[str]
    mismatch_words: List[str]
    exaggerated_words: List[str]
    clickbait_phrases: List[str]
    created_at: datetime