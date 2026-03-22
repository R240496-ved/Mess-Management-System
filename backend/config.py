import os
from dotenv import load_dotenv

# Load environment variables from the .env file in the backend folder
load_dotenv()

class Config:
    # Set a secret key for security (JWT, sessions, etc)
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'super-secret-mess-key'
    
    # Configure the MySQL Database Connection
    # Format: mysql+pymysql://<username>:<password>@<host>/<database_name>
    # Make sure to create the 'mess_db' database in MySQL Workbench first!
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'mysql+pymysql://root:YOUR_PASSWORD_HERE@localhost/mess_db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT authentication settings
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'jwt-secret-key-123'
    
    # -------------------------------------------------------------
    # IMPORTANT: Email Server Settings (For OTP generation)
    # -------------------------------------------------------------
    # 1. Use 'smtp.gmail.com' for Gmail.
    # 2. Change MAIL_USERNAME to your real Gmail address.
    # 3. Change MAIL_PASSWORD to a Google "App Password", NOT your regular password.
    #    (Go to Google Account -> Security -> 2-Step Verification -> App Passwords)
    
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USE_SSL = False
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME') or 'YOUR_GMAIL@gmail.com'
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD') or 'YOUR_16_CHAR_APP_PASSWORD'
    MAIL_DEFAULT_SENDER = os.environ.get('MAIL_USERNAME') or 'YOUR_GMAIL@gmail.com'
