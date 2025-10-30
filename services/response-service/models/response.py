from sqlalchemy import Column, String, Text, DateTime, Integer, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class SurveyResponse(Base):
    __tablename__ = "survey_responses"

    id = Column(String, primary_key=True, index=True)
    survey_id = Column(String, nullable=False, index=True)
    respondent_info = Column(JSON)  # Store respondent metadata
    submitted_at = Column(DateTime, default=datetime.utcnow)
    completion_time = Column(Integer)  # Time in seconds to complete

    # Relationships
    answers = relationship("ResponseAnswer", back_populates="survey_response")

class ResponseAnswer(Base):
    __tablename__ = "response_answers"

    id = Column(Integer, primary_key=True, index=True)
    response_id = Column(String, ForeignKey("survey_responses.id"))
    question_id = Column(String, nullable=False, index=True)
    answer = Column(JSON)  # Store different types of answers
    answered_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    survey_response = relationship("SurveyResponse", back_populates="answers")
