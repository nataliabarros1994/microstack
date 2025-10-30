from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional, Dict, Any
import models.response as models
import uuid
from datetime import datetime, timedelta
import json

def create_response(db: Session, response_id: str, survey_id: str, answers: List[Dict[str, Any]]) -> models.SurveyResponse:
    """
    Create a new survey response with answers
    """
    # Create response record
    db_response = models.SurveyResponse(
        id=response_id,
        survey_id=survey_id,
        submitted_at=datetime.utcnow()
    )

    db.add(db_response)
    db.flush()

    # Create answer records
    for answer_data in answers:
        db_answer = models.ResponseAnswer(
            response_id=response_id,
            question_id=answer_data["question_id"],
            answer=answer_data["answer"],
            answered_at=datetime.utcnow()
        )
        db.add(db_answer)

    db.commit()
    db.refresh(db_response)
    return db_response

def get_responses_by_survey(db: Session, survey_id: str) -> List[models.SurveyResponse]:
    """
    Get all responses for a survey
    """
    return db.query(models.SurveyResponse).filter(
        models.SurveyResponse.survey_id == survey_id
    ).order_by(desc(models.SurveyResponse.submitted_at)).all()

def get_survey_analytics(db: Session, survey_id: str) -> Dict[str, Any]:
    """
    Get comprehensive analytics for a survey
    """
    # Get total responses
    total_responses = db.query(models.SurveyResponse).filter(
        models.SurveyResponse.survey_id == survey_id
    ).count()

    # Get responses per day (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_responses = db.query(models.SurveyResponse).filter(
        models.SurveyResponse.survey_id == survey_id,
        models.SurveyResponse.submitted_at >= seven_days_ago
    ).count()

    # Calculate response rate (mock - would need invite data)
    response_rate = min(95.0, (total_responses / 100) * 100) if total_responses > 0 else 0

    # Get completion rate (mock)
    completion_rate = 92.5

    return {
        "survey_id": survey_id,
        "total_responses": total_responses,
        "response_rate": response_rate,
        "completion_rate": completion_rate,
        "recent_responses": recent_responses,
        "average_completion_time": "2:30",  # Mock
        "last_response_date": db.query(func.max(models.SurveyResponse.submitted_at)).filter(
            models.SurveyResponse.survey_id == survey_id
        ).scalar()
    }

def get_question_analytics(db: Session, survey_id: str, question_id: str) -> Dict[str, Any]:
    """
    Get analytics for a specific question
    """
    # Get all answers for this question
    answers = db.query(models.ResponseAnswer).filter(
        models.ResponseAnswer.question_id == question_id
    ).all()

    if not answers:
        return {
            "question_id": question_id,
            "total_answers": 0,
            "analytics": {}
        }

    # Basic analytics
    analytics = {
        "question_id": question_id,
        "total_answers": len(answers),
        "answer_distribution": {}
    }

    # Calculate distribution for different question types
    answer_values = [answer.answer for answer in answers if answer.answer is not None]

    if answer_values and isinstance(answer_values[0], (int, float)):
        # Numeric answers (ratings)
        analytics["average"] = sum(answer_values) / len(answer_values)
        analytics["min"] = min(answer_values)
        analytics["max"] = max(answer_values)
    else:
        # Text or multiple choice answers
        from collections import Counter
        answer_counts = Counter(str(answer) for answer in answer_values)
        analytics["answer_distribution"] = dict(answer_counts)

    return analytics

def export_responses_to_csv(db: Session, survey_id: str) -> str:
    """
    Export survey responses to CSV format
    """
    responses = get_responses_by_survey(db, survey_id)

    if not responses:
        return "No responses found for this survey"

    # Create CSV header
    csv_lines = []
    header = ["Response ID", "Submitted At"]

    # Get unique question IDs for headers
    question_ids = set()
    for response in responses:
        for answer in response.answers:
            question_ids.add(answer.question_id)

    header.extend(sorted(question_ids))
    csv_lines.append(",".join(header))

    # Add response data
    for response in responses:
        row = [response.id, response.submitted_at.isoformat()]

        # Create answer mapping for this response
        answer_map = {answer.question_id: str(answer.answer) for answer in response.answers}

        # Add answers in question order
        for question_id in sorted(question_ids):
            row.append(answer_map.get(question_id, ""))

        csv_lines.append(",".join(row))

    return "\n".join(csv_lines)
