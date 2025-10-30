"""
MicroStack Frontend Service
Serves static files and templates for the MicroStack SaaS platform
Port: 8000
"""

from fastapi import FastAPI, Request, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy import func, desc, and_, Float
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path

# Add email service to path
email_service_path = Path(__file__).parent.parent / "email-service"
sys.path.insert(0, str(email_service_path))

# Import Celery tasks and database
from email_tasks import send_registration_email_task, send_payment_confirmation_email_task
from database import SessionLocal, EmailLog, PaymentLog, StatsDaily
import uuid

app = FastAPI(
    title="MicroStack Frontend",
    description="SaaS platform interface for MicroStack microservices",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get the directory where this file is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
TEMPLATES_DIR = os.path.join(BASE_DIR, "templates")

# Mount static files directory
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Initialize Jinja2 templates
templates = Jinja2Templates(directory=TEMPLATES_DIR)


# ========== MODELS ==========

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    message: str

class DemoBooking(BaseModel):
    name: str
    email: EmailStr
    company: str
    phone: str = ""
    date: str
    time: str
    message: str = ""
    timestamp: str

class FeedbackSubmission(BaseModel):
    rating: int
    feedback: str
    email: str = ""

class PaymentCompletion(BaseModel):
    user_name: str
    user_email: EmailStr
    plan_name: str
    amount: float
    payment_method: str  # credit, debit, paypal, payoneer

class RegistrationComplete(BaseModel):
    user_name: str
    user_email: EmailStr


# ========== MAIN ROUTES ==========

@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    """Serve the main SaaS landing page"""
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "frontend-service",
        "port": 8000,
        "version": "2.0.0"
    }


# ========== PRODUCT ROUTES ==========

@app.get("/product/overview", response_class=HTMLResponse)
async def product_overview(request: Request):
    """Product overview page with feature cards"""
    return templates.TemplateResponse("product/overview.html", {"request": request})


@app.get("/product/feedback-forms", response_class=HTMLResponse)
async def feedback_forms(request: Request):
    """Feedback forms feature page"""
    return templates.TemplateResponse("product/feedback-forms.html", {"request": request})


@app.get("/product/visual-feedback", response_class=HTMLResponse)
async def visual_feedback(request: Request):
    """Visual feedback feature page"""
    return templates.TemplateResponse("product/visual-feedback.html", {"request": request})


@app.get("/product/triggering-feedback", response_class=HTMLResponse)
async def triggering_feedback(request: Request):
    """Triggering feedback feature page"""
    return templates.TemplateResponse("product/triggering-feedback.html", {"request": request})


@app.get("/product/collecting-feedback", response_class=HTMLResponse)
async def collecting_feedback(request: Request):
    """Collecting feedback feature page"""
    return templates.TemplateResponse("product/collecting-feedback.html", {"request": request})


@app.get("/product/integrations", response_class=HTMLResponse)
async def integrations(request: Request):
    """Integrations page"""
    return templates.TemplateResponse("product/integrations.html", {"request": request})


@app.get("/product/customers", response_class=HTMLResponse)
async def customers(request: Request):
    """Customer stories page"""
    return templates.TemplateResponse("product/customers.html", {"request": request})


@app.get("/product/not-a-cx-platform", response_class=HTMLResponse)
async def not_a_cx_platform(request: Request):
    """Article: MicroStack is not a CX Platform"""
    return templates.TemplateResponse("product/not-a-cx-platform.html", {"request": request})


# ========== PRICING & TRIAL ROUTES ==========

@app.get("/pricing", response_class=HTMLResponse)
async def pricing(request: Request):
    """Pricing page with plans"""
    return templates.TemplateResponse("pricing.html", {"request": request})


@app.get("/trial", response_class=HTMLResponse)
async def trial(request: Request):
    """Free trial registration page"""
    return templates.TemplateResponse("free_trial.html", {"request": request})


@app.get("/signin", response_class=HTMLResponse)
async def signin(request: Request):
    """Sign in page"""
    return templates.TemplateResponse("signin.html", {"request": request})


@app.get("/free-trial", response_class=HTMLResponse)
async def free_trial(request: Request):
    """Free trial registration page"""
    return templates.TemplateResponse("free_trial.html", {"request": request})


@app.get("/signup", response_class=HTMLResponse)
async def signup_alias(request: Request):
    """Alias for /free-trial - sign up page"""
    return templates.TemplateResponse("free_trial.html", {"request": request})


@app.get("/login", response_class=HTMLResponse)
async def login_alias(request: Request):
    """Alias for /signin - login page"""
    return templates.TemplateResponse("signin.html", {"request": request})


@app.get("/features", response_class=HTMLResponse)
async def features_alias(request: Request):
    """Alias for /product/overview - features page"""
    return templates.TemplateResponse("product/overview.html", {"request": request})


@app.get("/forgot-password", response_class=HTMLResponse)
async def forgot_password_page(request: Request):
    """Forgot password page"""
    return templates.TemplateResponse("forgot_password.html", {"request": request})


@app.get("/dashboard", response_class=HTMLResponse)
async def dashboard(request: Request):
    """User dashboard page"""
    return templates.TemplateResponse("dashboard.html", {"request": request})


@app.get("/admin", response_class=HTMLResponse)
async def admin_panel(request: Request):
    """Admin panel page - requires admin authentication"""
    return templates.TemplateResponse("admin.html", {"request": request})


@app.get("/success", response_class=HTMLResponse)
async def signup_success(request: Request):
    """Success page after signup"""
    return templates.TemplateResponse("success.html", {"request": request})


# ========== PLACEHOLDER ROUTES ==========
# These routes return simple responses until full pages are created

@app.get("/support", response_class=HTMLResponse)
async def support(request: Request):
    """Support page"""
    return templates.TemplateResponse("support.html", {"request": request})


@app.get("/blog", response_class=HTMLResponse)
async def blog(request: Request):
    """Blog homepage"""
    return templates.TemplateResponse("blog/index.html", {"request": request})


@app.get("/blog/best-website-feedback-forms-2022", response_class=HTMLResponse)
async def blog_feedback_forms_article(request: Request):
    """Blog article: 5 Best Website Feedback Forms"""
    return templates.TemplateResponse("blog/best-feedback-forms-2022.html", {"request": request})


# ========== CASE STUDY ROUTES ==========

@app.get("/case-studies/clinical-skills-pro", response_class=HTMLResponse)
async def case_study_clinical_skills(request: Request):
    """Clinical Skills Pro case study"""
    return templates.TemplateResponse("case-studies/clinical-skills-pro.html", {"request": request})


@app.get("/case-studies/aicpa", response_class=HTMLResponse)
async def case_study_aicpa(request: Request):
    """AICPA case study"""
    return templates.TemplateResponse("case-studies/aicpa.html", {"request": request})


@app.get("/demo", response_class=HTMLResponse)
async def demo(request: Request):
    """Book a demo page"""
    return templates.TemplateResponse("demo.html", {"request": request})


@app.get("/contact")
async def contact():
    """Contact page placeholder"""
    return {"message": "Contact page - coming soon!"}


@app.get("/about", response_class=HTMLResponse)
async def about():
    """About page placeholder"""
    return """
    <html>
        <head><title>About - MicroStack</title></head>
        <body style="font-family: Arial; padding: 50px; text-align: center;">
            <h1>About MicroStack</h1>
            <p>Simple and flexible feedback tool for modern teams</p>
            <a href="/">Back to Home</a>
        </body>
    </html>
    """


# ========== API ROUTES ==========

@app.post("/api/contact")
async def submit_contact_form(contact: ContactMessage):
    """
    Handle contact form submissions
    In production, this would send an email or store in database
    """
    # Log the contact message (in production, send email or save to DB)
    print(f"Contact form submission at {datetime.now()}")
    print(f"Name: {contact.name}")
    print(f"Email: {contact.email}")
    print(f"Message: {contact.message}")

    # Return success response
    return JSONResponse(
        status_code=200,
        content={
            "success": True,
            "message": "Thank you for contacting us! We'll get back to you soon.",
            "timestamp": datetime.now().isoformat()
        }
    )


@app.post("/api/demo/book")
async def book_demo(booking: DemoBooking):
    """
    Handle demo booking requests
    """
    # Log the demo booking (in production, send email or save to DB)
    print(f"Demo booking at {datetime.now()}")
    print(f"Name: {booking.name}")
    print(f"Email: {booking.email}")
    print(f"Company: {booking.company}")
    print(f"Date: {booking.date} at {booking.time}")
    print(f"Message: {booking.message}")

    # Return success response
    return JSONResponse(
        status_code=200,
        content={
            "success": True,
            "message": "Demo scheduled successfully!",
            "booking_id": f"DEMO-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "timestamp": datetime.now().isoformat()
        }
    )


@app.post("/api/feedback/submit")
async def submit_feedback(feedback: FeedbackSubmission):
    """
    Handle feedback submissions from forms
    """
    # Log the feedback (in production, save to database)
    print(f"Feedback submission at {datetime.now()}")
    print(f"Rating: {feedback.rating}")
    print(f"Feedback: {feedback.feedback}")
    print(f"Email: {feedback.email}")

    # Return success response
    return JSONResponse(
        status_code=200,
        content={
            "success": True,
            "message": "Thank you for your feedback!",
            "timestamp": datetime.now().isoformat()
        }
    )


@app.post("/api/payment/complete")
async def complete_payment(payment: PaymentCompletion):
    """
    Handle payment completion and send confirmation email
    """
    db = SessionLocal()

    try:
        # Generate transaction ID
        transaction_id = f"TXN-{uuid.uuid4().hex[:12].upper()}"

        # Log payment to database
        payment_log = PaymentLog(
            user_name=payment.user_name,
            user_email=payment.user_email,
            plan=payment.plan_name.lower(),
            amount=str(payment.amount),
            currency="USD",
            method=payment.payment_method,
            status="completed",
            transaction_id=transaction_id,
            created_at=datetime.utcnow()
        )

        db.add(payment_log)
        db.commit()

        # Log to console
        print(f"Payment completed at {datetime.now()}")
        print(f"Customer: {payment.user_name} ({payment.user_email})")
        print(f"Plan: {payment.plan_name}")
        print(f"Amount: ${payment.amount:.2f}")
        print(f"Payment Method: {payment.payment_method}")
        print(f"Transaction ID: {transaction_id}")

        # Send confirmation email using Celery task (async)
        send_payment_confirmation_email_task.delay(
            user_name=payment.user_name,
            user_email=payment.user_email,
            plan_name=payment.plan_name,
            amount=payment.amount,
            payment_method=payment.payment_method
        )

        # Return success response immediately
        return JSONResponse(
            status_code=200,
            content={
                "success": True,
                "message": "Payment processed successfully! Confirmation email sent.",
                "timestamp": datetime.now().isoformat(),
                "plan": payment.plan_name,
                "amount": payment.amount,
                "transaction_id": transaction_id
            }
        )
    except Exception as e:
        db.rollback()
        print(f"Error processing payment: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "message": f"Payment processing failed: {str(e)}"
            }
        )
    finally:
        db.close()


@app.post("/api/registration/complete")
async def complete_registration(registration: RegistrationComplete):
    """
    Handle registration completion and send welcome email
    """
    # Log the registration (in production, save to database)
    print(f"Registration completed at {datetime.now()}")
    print(f"User: {registration.user_name} ({registration.user_email})")

    # Send welcome email using Celery task (async)
    send_registration_email_task.delay(
        user_name=registration.user_name,
        user_email=registration.user_email
    )

    # Return success response immediately
    return JSONResponse(
        status_code=200,
        content={
            "success": True,
            "message": "Registration complete! Welcome email sent.",
            "timestamp": datetime.now().isoformat()
        }
    )


# ========== ADMIN STATISTICS ENDPOINTS ==========

@app.get("/admin/stats", response_class=HTMLResponse)
async def admin_stats_page(request: Request):
    """Admin statistics dashboard page"""
    return templates.TemplateResponse("admin/stats.html", {"request": request})


@app.get("/api/admin/stats/summary")
async def get_stats_summary(range: str = "30d"):
    """
    Get summary statistics for dashboard cards

    Args:
        range: Time range - "24h", "7d", "30d"
    """
    db = SessionLocal()

    try:
        # Calculate datetime range
        now = datetime.utcnow()
        if range == "24h":
            start_date = now - timedelta(hours=24)
        elif range == "7d":
            start_date = now - timedelta(days=7)
        else:  # 30d
            start_date = now - timedelta(days=30)

        # Emails sent
        emails_sent = db.query(EmailLog).filter(
            and_(EmailLog.timestamp >= start_date, EmailLog.status == "sent")
        ).count()

        # Emails failed
        emails_failed = db.query(EmailLog).filter(
            and_(EmailLog.timestamp >= start_date, EmailLog.status == "failed")
        ).count()

        # Email success rate
        total_emails = emails_sent + emails_failed
        success_rate = (emails_sent / total_emails * 100) if total_emails > 0 else 0

        # Payments processed
        payments_count = db.query(PaymentLog).filter(
            and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
        ).count()

        # Revenue
        revenue_result = db.query(func.sum(func.cast(PaymentLog.amount, Float))).filter(
            and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
        ).scalar()
        revenue = float(revenue_result) if revenue_result else 0.0

        # Active trials (registration emails)
        trials_started = db.query(EmailLog).filter(
            and_(EmailLog.timestamp >= start_date, EmailLog.email_type == "registration", EmailLog.status == "sent")
        ).count()

        db.close()

        return {
            "success": True,
            "range": range,
            "data": {
                "emails_sent": emails_sent,
                "emails_failed": emails_failed,
                "success_rate": round(success_rate, 2),
                "payments_count": payments_count,
                "revenue": round(revenue, 2),
                "trials_started": trials_started
            }
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/stats/timeseries")
async def get_stats_timeseries(metric: str = "emails_sent", range: str = "30d"):
    """
    Get time series data for charts

    Args:
        metric: "emails_sent", "emails_failed", "payments", "revenue", "signups"
        range: "7d", "30d"
    """
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        if range == "7d":
            days = 7
        else:
            days = 30

        start_date = now - timedelta(days=days)

        # Generate date series
        series_data = []

        for i in range(days + 1):
            current_date = start_date + timedelta(days=i)
            date_str = current_date.strftime("%Y-%m-%d")

            if metric == "emails_sent":
                count = db.query(EmailLog).filter(
                    and_(
                        func.date(EmailLog.timestamp) == date_str,
                        EmailLog.status == "sent"
                    )
                ).count()
            elif metric == "emails_failed":
                count = db.query(EmailLog).filter(
                    and_(
                        func.date(EmailLog.timestamp) == date_str,
                        EmailLog.status == "failed"
                    )
                ).count()
            elif metric == "payments":
                count = db.query(PaymentLog).filter(
                    and_(
                        func.date(PaymentLog.created_at) == date_str,
                        PaymentLog.status == "completed"
                    )
                ).count()
            elif metric == "revenue":
                revenue_result = db.query(func.sum(func.cast(PaymentLog.amount, Float))).filter(
                    and_(
                        func.date(PaymentLog.created_at) == date_str,
                        PaymentLog.status == "completed"
                    )
                ).scalar()
                count = float(revenue_result) if revenue_result else 0.0
            elif metric == "signups":
                count = db.query(EmailLog).filter(
                    and_(
                        func.date(EmailLog.timestamp) == date_str,
                        EmailLog.email_type == "registration",
                        EmailLog.status == "sent"
                    )
                ).count()
            else:
                count = 0

            series_data.append({
                "date": date_str,
                "value": count
            })

        db.close()

        return {
            "success": True,
            "metric": metric,
            "range": range,
            "data": series_data
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/stats/breakdown")
async def get_stats_breakdown(type: str = "payments_by_method", range: str = "30d"):
    """
    Get breakdown data for pie/donut charts

    Args:
        type: "emails_by_type", "payments_by_plan", "payments_by_method"
        range: "7d", "30d"
    """
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        if range == "7d":
            start_date = now - timedelta(days=7)
        else:
            start_date = now - timedelta(days=30)

        if type == "emails_by_type":
            results = db.query(
                EmailLog.email_type,
                func.count(EmailLog.id).label("count")
            ).filter(
                EmailLog.timestamp >= start_date
            ).group_by(EmailLog.email_type).all()

            data = [{"label": r[0].title(), "value": r[1]} for r in results]

        elif type == "payments_by_plan":
            results = db.query(
                PaymentLog.plan,
                func.count(PaymentLog.id).label("count")
            ).filter(
                and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
            ).group_by(PaymentLog.plan).all()

            data = [{"label": r[0].title(), "value": r[1]} for r in results]

        elif type == "payments_by_method":
            results = db.query(
                PaymentLog.method,
                func.count(PaymentLog.id).label("count")
            ).filter(
                and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
            ).group_by(PaymentLog.method).all()

            data = [{"label": r[0].title(), "value": r[1]} for r in results]
        else:
            data = []

        db.close()

        return {
            "success": True,
            "type": type,
            "range": range,
            "data": data
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/emails")
async def get_admin_emails(
    limit: int = 25,
    offset: int = 0,
    status: str = None,
    email_type: str = None
):
    """Get paginated email logs with filters"""
    db = SessionLocal()

    try:
        query = db.query(EmailLog).order_by(desc(EmailLog.timestamp))

        # Apply filters
        if status:
            query = query.filter(EmailLog.status == status)
        if email_type:
            query = query.filter(EmailLog.email_type == email_type)

        total = query.count()
        logs = query.offset(offset).limit(limit).all()

        db.close()

        return {
            "success": True,
            "total": total,
            "logs": [log.to_dict() for log in logs]
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/payments")
async def get_admin_payments(
    limit: int = 25,
    offset: int = 0,
    plan: str = None,
    method: str = None
):
    """Get paginated payment logs with filters"""
    db = SessionLocal()

    try:
        query = db.query(PaymentLog).order_by(desc(PaymentLog.created_at))

        # Apply filters
        if plan:
            query = query.filter(PaymentLog.plan == plan)
        if method:
            query = query.filter(PaymentLog.method == method)

        total = query.count()
        payments = query.offset(offset).limit(limit).all()

        db.close()

        return {
            "success": True,
            "total": total,
            "payments": [p.to_dict() for p in payments]
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.post("/api/admin/emails/{email_id}/resend")
async def resend_email(email_id: int):
    """Resend a specific email"""
    db = SessionLocal()

    try:
        log = db.query(EmailLog).filter(EmailLog.id == email_id).first()

        if not log:
            db.close()
            return JSONResponse({"success": False, "message": "Email log not found"}, status_code=404)

        # Resend based on type
        if log.email_type == "registration":
            send_registration_email_task.delay(
                user_name=log.recipient_email.split('@')[0],
                user_email=log.recipient_email
            )
        elif log.email_type == "payment":
            send_payment_confirmation_email_task.delay(
                user_name=log.recipient_email.split('@')[0],
                user_email=log.recipient_email,
                plan_name=log.plan_name or "Unknown",
                amount=float(log.amount or 0),
                payment_method=log.payment_method or "credit"
            )

        db.close()
        return {"success": True, "message": "Email resend queued successfully"}
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/errors")
async def get_admin_errors(range: str = "30d", limit: int = 10):
    """Get top error messages"""
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        if range == "7d":
            start_date = now - timedelta(days=7)
        else:
            start_date = now - timedelta(days=30)

        # Get email errors
        email_errors = db.query(
            EmailLog.error_message,
            func.count(EmailLog.id).label("count")
        ).filter(
            and_(
                EmailLog.timestamp >= start_date,
                EmailLog.status == "failed",
                EmailLog.error_message.isnot(None)
            )
        ).group_by(EmailLog.error_message).order_by(desc("count")).limit(limit).all()

        db.close()

        return {
            "success": True,
            "range": range,
            "errors": [{"message": e[0], "count": e[1]} for e in email_errors]
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
