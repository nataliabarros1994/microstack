from sqlalchemy import Column, String, Text, Boolean, Integer, ForeignKey, JSON
from sqlalchemy.orm import relationship
from database import Base

class Question(Base):
    __tablename__ = "questions"

    id = Column(String, primary_key=True, index=True)
    survey_id = Column(String, ForeignKey("surveys.id"))
    type = Column(String(50), nullable=False)  # text, multiple_choice, rating, etc.
    question_text = Column(Text, nullable=False)
    options = Column(JSON)  # For multiple choice questions
    required = Column(Boolean, default=True)
    order_index = Column(Integer, default=0)

    # Relationships
    survey = relationship("Survey", back_populates="questions")
    answers = relationship("ResponseAnswer", back_populates="question")

class ResponseAnswer(Base):
    __tablename__ = "response_answers"

    id = Column(Integer, primary_key=True, index=True)
    response_id = Column(String, ForeignKey("survey_responses.id"))
    question_id = Column(String, ForeignKey("questions.id"))
    answer = Column(JSON)  # Store different types of answers

    # Relationships
    survey_response = relationship("SurveyResponse", back_populates="answers")
    question = relationship("Question", back_populates="answers")
