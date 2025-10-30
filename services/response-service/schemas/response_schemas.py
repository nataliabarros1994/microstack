from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class AnswerSubmit(BaseModel):
    question_id: str
    answer: Any

class SurveyResponseSubmit(BaseModel):
    survey_id: str
    answers: List[AnswerSubmit]
    respondent_info: Optional[Dict[str, Any]] = None

class SurveyAnalytics(BaseModel):
    survey_id: str
    total_responses: int
    response_rate: float
    completion_rate: float
    recent_responses: int
    average_completion_time: str
    last_response_date: Optional[datetime]

class QuestionAnalytics(BaseModel):
    question_id: str
    total_answers: int
    analytics: Dict[str, Any]
