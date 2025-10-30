"""
Celery tasks for sending emails asynchronously
"""

from celery_config import celery_app
from email_sender import EmailService
from database import SessionLocal, EmailLog, init_db
from datetime import datetime

# Initialize database on module import
init_db()

# Create email service instance
email_service = EmailService()


@celery_app.task(name="send_registration_email")
def send_registration_email_task(user_name: str, user_email: str, user_id: str = None):
    """
    Celery task to send registration confirmation email

    Args:
        user_name: Name of the user
        user_email: Email address of the user
        user_id: Optional user ID
    """
    db = SessionLocal()

    try:
        # Send the email
        result = email_service.send_registration_email(user_name, user_email)

        # Log to database
        email_log = EmailLog(
            user_id=user_id,
            recipient_email=user_email,
            subject="Registration Successful - Welcome to MicroStack",
            email_type="registration",
            status="sent" if result.get("success") else "failed",
            error_message=result.get("message") if not result.get("success") else None,
            timestamp=datetime.utcnow()
        )

        db.add(email_log)
        db.commit()
        db.refresh(email_log)

        return {
            "success": result.get("success"),
            "message": result.get("message"),
            "log_id": email_log.id
        }

    except Exception as e:
        # Log the error
        email_log = EmailLog(
            user_id=user_id,
            recipient_email=user_email,
            subject="Registration Successful - Welcome to MicroStack",
            email_type="registration",
            status="failed",
            error_message=str(e),
            timestamp=datetime.utcnow()
        )

        db.add(email_log)
        db.commit()

        return {
            "success": False,
            "message": f"Error sending email: {str(e)}"
        }

    finally:
        db.close()


@celery_app.task(name="send_payment_confirmation_email")
def send_payment_confirmation_email_task(
    user_name: str,
    user_email: str,
    plan_name: str,
    amount: float,
    payment_method: str = "credit",
    user_id: str = None
):
    """
    Celery task to send payment confirmation email

    Args:
        user_name: Name of the customer
        user_email: Email address of the customer
        plan_name: Name of the plan purchased
        amount: Amount paid
        payment_method: Payment method used (credit, debit, paypal, payoneer)
        user_id: Optional user ID
    """
    db = SessionLocal()

    try:
        # Send the email
        result = email_service.send_payment_confirmation_email(
            user_name, user_email, plan_name, amount
        )

        # Log to database
        email_log = EmailLog(
            user_id=user_id,
            recipient_email=user_email,
            subject="Payment Confirmed - Congratulations!",
            email_type="payment",
            status="sent" if result.get("success") else "failed",
            error_message=result.get("message") if not result.get("success") else None,
            plan_name=plan_name,
            amount=str(amount),
            payment_method=payment_method,
            timestamp=datetime.utcnow()
        )

        db.add(email_log)
        db.commit()
        db.refresh(email_log)

        return {
            "success": result.get("success"),
            "message": result.get("message"),
            "log_id": email_log.id
        }

    except Exception as e:
        # Log the error
        email_log = EmailLog(
            user_id=user_id,
            recipient_email=user_email,
            subject="Payment Confirmed - Congratulations!",
            email_type="payment",
            status="failed",
            error_message=str(e),
            plan_name=plan_name,
            amount=str(amount),
            payment_method=payment_method,
            timestamp=datetime.utcnow()
        )

        db.add(email_log)
        db.commit()

        return {
            "success": False,
            "message": f"Error sending email: {str(e)}"
        }

    finally:
        db.close()
