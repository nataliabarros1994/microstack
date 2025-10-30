from sqlalchemy.orm import Session
from sqlalchemy import Column, String, Text, Integer, JSON
from database import Base
import models.survey as models
import models.question as question_models
import uuid

class SurveyTemplate(Base):
    __tablename__ = "survey_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    category = Column(String(100))
    questions = Column(JSON)  # Store template questions as JSON

def get_all_templates(db: Session):
    """
    Get all available survey templates
    """
    # Mock templates for now - in production this would come from database
    templates = [
        {
            "id": 1,
            "name": "Customer Satisfaction",
            "description": "Measure customer satisfaction with your product or service",
            "category": "Customer Feedback",
            "questions": [
                {
                    "id": "1",
                    "type": "rating",
                    "question": "How satisfied are you with our product?",
                    "required": True
                },
                {
                    "id": "2",
                    "type": "text",
                    "question": "What do you like most about our product?",
                    "required": False
                }
            ]
        },
        {
            "id": 2,
            "name": "Employee Engagement",
            "description": "Measure employee satisfaction and engagement",
            "category": "HR",
            "questions": [
                {
                    "id": "1",
                    "type": "rating",
                    "question": "How satisfied are you with your work environment?",
                    "required": True
                },
                {
                    "id": "2",
                    "type": "multiple_choice",
                    "question": "What could we improve?",
                    "options": ["Communication", "Tools", "Work-life balance", "Career growth"],
                    "required": True
                }
            ]
        }
    ]
    return templates

def create_survey_from_template(db: Session, template_id: int, user_id: int):
    """
    Create a survey from a template
    """
    templates = get_all_templates(db)
    template = next((t for t in templates if t["id"] == template_id), None)

    if not template:
        return None

    # Generate survey ID and URL
    survey_id = str(uuid.uuid4())
    public_url = f"http://localhost:3000/survey/{survey_id}"

    # Create survey from template
    db_survey = models.Survey(
        id=survey_id,
        title=template["name"],
        description=template["description"],
        user_id=user_id,
        public_url=public_url,
        is_published=True
    )

    db.add(db_survey)
    db.flush()

    # Create questions from template
    for i, question_data in enumerate(template["questions"]):
        db_question = question_models.Question(
            id=str(uuid.uuid4()),  # Generate unique ID for each question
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
