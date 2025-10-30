from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
import models.survey as models
import models.question as question_models
from schemas.survey_schemas import SurveyAnalytics
import uuid
from datetime import datetime

def create_survey(db: Session, survey_id: str, title: str, description: str,
                 user_id: int, public_url: str, questions: List[dict]) -> models.Survey:
    """
    Create a new survey with questions
    """
    # Create survey
    db_survey = models.Survey(
        id=survey_id,
        title=title,
        description=description,
        user_id=user_id,
        public_url=public_url,
        is_published=True  # Auto-publish for now
    )

    db.add(db_survey)
    db.flush()  # Get the survey ID without committing

    # Create questions
    for i, question_data in enumerate(questions):
        db_question = question_models.Question(
            id=question_data.get("id", str(uuid.uuid4())),
            survey_id=survey_id,
            type=question_data["type"],
            question_text=question_data["question"],
            options=question_data.get("options"),
            required=question_data.get("required", True),
            order_index=i
        )
        db.add(db_question)

    db.commit()
    db.refresh(db_survey)
    return db_survey

def get_surveys_by_user(db: Session, user_id: int) -> List[models.Survey]:
    """
    Get all surveys for a user with response counts
    """
    surveys = db.query(models.Survey).filter(
        models.Survey.user_id == user_id
    ).order_by(desc(models.Survey.created_at)).all()

    # Add response count to each survey
    for survey in surveys:
        response_count = db.query(models.SurveyResponse).filter(
            models.SurveyResponse.survey_id == survey.id
        ).count()
        survey.response_count = response_count

    return surveys

def get_survey_by_id(db: Session, survey_id: str) -> Optional[models.Survey]:
    """
    Get survey by ID with questions
    """
    return db.query(models.Survey).filter(
        models.Survey.id == survey_id
    ).first()

def get_published_survey(db: Session, survey_id: str) -> Optional[models.Survey]:
    """
    Get published survey by ID
    """
    return db.query(models.Survey).filter(
        models.Survey.id == survey_id,
        models.Survey.is_published == True
    ).first()

def publish_survey(db: Session, survey_id: str) -> Optional[models.Survey]:
    """
    Publish a survey
    """
    survey = db.query(models.Survey).filter(models.Survey.id == survey_id).first()
    if survey:
        survey.is_published = True
        db.commit()
        db.refresh(survey)
    return survey

def unpublish_survey(db: Session, survey_id: str) -> Optional[models.Survey]:
    """
    Unpublish a survey
    """
    survey = db.query(models.Survey).filter(models.Survey.id == survey_id).first()
    if survey:
        survey.is_published = False
        db.commit()
        db.refresh(survey)
    return survey

def delete_survey(db: Session, survey_id: str) -> bool:
    """
    Delete a survey and its related data
    """
    survey = db.query(models.Survey).filter(models.Survey.id == survey_id).first()
    if survey:
        db.delete(survey)
        db.commit()
        return True
    return False

def get_survey_analytics(db: Session, survey_id: str) -> SurveyAnalytics:
    """
    Get analytics for a survey
    """
    # Get response count
    response_count = db.query(models.SurveyResponse).filter(
        models.SurveyResponse.survey_id == survey_id
    ).count()

    # Get completion rate (simplified)
    completion_rate = 95.0  # Mock data for now

    # Get average responses per day (mock)
    avg_responses_per_day = response_count / 7 if response_count > 0 else 0

    return SurveyAnalytics(
        survey_id=survey_id,
        total_responses=response_count,
        response_rate=completion_rate,
        completion_rate=completion_rate,
        average_responses_per_day=avg_responses_per_day,
        last_response_date=datetime.utcnow() if response_count > 0 else None
    )
