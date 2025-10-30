"""
Email Service for MicroStack
Handles sending emails for registration, payment confirmations, and other notifications
"""

import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from typing import Optional
import os
from pathlib import Path
import json

# Email configuration
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")  # Set this in environment
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")  # Set this in environment or app password
FROM_EMAIL = os.getenv("FROM_EMAIL", "noreply@microstack.com")
FROM_NAME = os.getenv("FROM_NAME", "MicroStack Team")


class EmailService:
    """Email service for sending transactional emails"""

    def __init__(self):
        self.smtp_server = SMTP_SERVER
        self.smtp_port = SMTP_PORT
        self.username = SMTP_USERNAME
        self.password = SMTP_PASSWORD
        self.from_email = FROM_EMAIL
        self.from_name = FROM_NAME
        self.logs_dir = Path(__file__).parent / "email_logs"
        self.logs_dir.mkdir(exist_ok=True)

    def _create_message(self, to_email: str, subject: str, html_body: str, text_body: Optional[str] = None) -> MIMEMultipart:
        """Create email message with HTML and optional text content"""
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = f"{self.from_name} <{self.from_email}>"
        message["To"] = to_email

        # Add plain text version if provided
        if text_body:
            part1 = MIMEText(text_body, "plain")
            message.attach(part1)

        # Add HTML version
        part2 = MIMEText(html_body, "html")
        message.attach(part2)

        return message

    def _log_email(self, to_email: str, subject: str, status: str, error: Optional[str] = None):
        """Log sent email to file for tracking"""
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "to": to_email,
            "subject": subject,
            "status": status,
            "error": error
        }

        log_file = self.logs_dir / f"email_log_{datetime.now().strftime('%Y%m%d')}.jsonl"
        with open(log_file, "a") as f:
            f.write(json.dumps(log_entry) + "\n")

        return log_entry

    def send_email(self, to_email: str, subject: str, html_body: str, text_body: Optional[str] = None) -> dict:
        """
        Send email using SMTP

        Args:
            to_email: Recipient email address
            subject: Email subject
            html_body: HTML content
            text_body: Plain text content (optional)

        Returns:
            dict with status and message
        """
        try:
            # Create message
            message = self._create_message(to_email, subject, html_body, text_body)

            # Create SSL context
            context = ssl.create_default_context()

            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.ehlo()
                server.starttls(context=context)
                server.ehlo()

                # Only login if credentials are provided
                if self.username and self.password:
                    server.login(self.username, self.password)

                server.send_message(message)

            # Log success
            log = self._log_email(to_email, subject, "sent")

            return {
                "success": True,
                "message": "Email sent successfully",
                "log": log
            }

        except Exception as e:
            # Log error
            log = self._log_email(to_email, subject, "failed", str(e))

            return {
                "success": False,
                "message": f"Failed to send email: {str(e)}",
                "log": log
            }

    def send_registration_email(self, user_name: str, user_email: str) -> dict:
        """Send registration confirmation email"""
        subject = "Registration Successful - Welcome to MicroStack"

        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: #f9f9f9;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .button {{
                    display: inline-block;
                    padding: 12px 30px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin: 20px 0;
                }}
                .footer {{
                    text-align: center;
                    margin-top: 20px;
                    color: #777;
                    font-size: 12px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to MicroStack!</h1>
                </div>
                <div class="content">
                    <h2>Hi {user_name},</h2>
                    <p>Your registration on MicroStack was completed successfully!</p>
                    <p>We're excited to have you on board. You can now access all features of our platform.</p>
                    <p>Click the link below to visit our platform:</p>
                    <a href="http://localhost:8000" class="button">👉 Visit MicroStack</a>
                    <p>Thank you for joining us!</p>
                    <p><strong>— The MicroStack Team</strong></p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                    <p>&copy; 2025 MicroStack. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """

        text_body = f"""
        Hi {user_name},

        Your registration on MicroStack was completed successfully!

        Click the link below to visit our platform:
        👉 http://localhost:8000

        Thank you for joining us!
        — The MicroStack Team
        """

        return self.send_email(user_email, subject, html_body, text_body)

    def send_payment_confirmation_email(self, user_name: str, user_email: str, plan_name: str, amount: float) -> dict:
        """Send payment confirmation email"""
        subject = "Payment Confirmed - Congratulations!"

        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: #f9f9f9;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .success-icon {{
                    font-size: 50px;
                    margin: 20px 0;
                }}
                .plan-details {{
                    background: white;
                    padding: 20px;
                    border-radius: 5px;
                    margin: 20px 0;
                    border-left: 4px solid #10b981;
                }}
                .button {{
                    display: inline-block;
                    padding: 12px 30px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin: 20px 0;
                }}
                .footer {{
                    text-align: center;
                    margin-top: 20px;
                    color: #777;
                    font-size: 12px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="success-icon">🎉</div>
                    <h1>Payment Successful!</h1>
                </div>
                <div class="content">
                    <h2>Hi {user_name},</h2>
                    <p><strong>Congratulations! Your payment was successful 🎉</strong></p>
                    <div class="plan-details">
                        <h3>Purchase Details</h3>
                        <p><strong>Plan:</strong> {plan_name}</p>
                        <p><strong>Amount:</strong> ${amount:.2f}/month</p>
                        <p><strong>Status:</strong> Active</p>
                    </div>
                    <p>Thank you for purchasing with MicroStack.</p>
                    <p>You can access your dashboard anytime here:</p>
                    <a href="http://localhost:8000/dashboard" class="button">👉 Go to Dashboard</a>
                    <p><strong>— The MicroStack Billing System</strong></p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                    <p>Questions? Contact us at support@microstack.com</p>
                    <p>&copy; 2025 MicroStack. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """

        text_body = f"""
        Hi {user_name},

        Congratulations! Your payment was successful 🎉

        Purchase Details:
        - Plan: {plan_name}
        - Amount: ${amount:.2f}/month
        - Status: Active

        Thank you for purchasing with MicroStack.
        You can access your dashboard anytime here:
        👉 http://localhost:8000/dashboard

        — The MicroStack Billing System
        """

        return self.send_email(user_email, subject, html_body, text_body)


# Create global email service instance
email_service = EmailService()
