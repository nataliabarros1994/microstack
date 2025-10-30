from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Survey Service")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Survey(BaseModel):
    id: int
    title: str
    description: str

surveys_db: List[Survey] = []

@app.post("/surveys")
def create_survey(survey: Survey):
    for s in surveys_db:
        if s.id == survey.id:
            raise HTTPException(status_code=400, detail="Survey ID already exists")
    surveys_db.append(survey)
    return {"message": "Survey created", "survey": survey}

@app.get("/surveys")
def list_surveys():
    return surveys_db

@app.get("/health")
def health():
    """Health check endpoint"""
    return {"status": "healthy", "service": "survey-service"}

