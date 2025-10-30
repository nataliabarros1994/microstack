from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class QuestionCreate(BaseModel):
    id: str
    type: str
    question: str
    options: Optional[List[str]] = None
    required: bool = True

class SurveyCreate(BaseModel):
    title: str
    description: Optional[str] = None
    questions: List[QuestionCreate]

class SurveyResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    questions: List[Dict[str, Any]]
    created_at: datetime
    user_id: int
    is_published: bool
    public_url: Optional[str]

class SurveyListResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    created_at: datetime
    user_id: int
    is_published: bool
    public_url: Optional[str]
    response_count: int

class SurveyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_published: Optional[bool] = None

class SurveyAnalytics(BaseModel):
    survey_id: str
    total_responses: int
    response_rate: float
    completion_rate: float
    average_responses_per_day: float
    last_response_date: Optional[datetime]
