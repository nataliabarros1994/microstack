from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Response Service")

class Response(BaseModel):
    survey_id: int
    user: str
    answer: str

responses_db: List[Response] = []

@app.post("/responses")
def submit_response(response: Response):
    responses_db.append(response)
    return {"message": "Response recorded", "response": response}

@app.get("/responses/{survey_id}")
def get_responses(survey_id: int):
    filtered = [r for r in responses_db if r.survey_id == survey_id]
    if not filtered:
        raise HTTPException(status_code=404, detail="No responses found for this survey")
    return filtered

@app.get("/health")
def health():
    """Health check endpoint"""
    return {"status": "healthy", "service": "response-service"}

