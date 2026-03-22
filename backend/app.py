from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_mail import Mail, Message
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import random

from config import Config
from models import db, User, MenuItem, CanteenOrder, CanteenOrderItem, MessMeal, Payment, Feedback

app = Flask(__name__)
# Load configuration (MySQL URI, Email Server settings, etc.)
app.config.from_object(Config)

CORS(app)       # Allow requests from the JS frontend
db.init_app(app)
mail = Mail(app) # Initialize Email sending
jwt = JWTManager(app)

# ==========================================
# AUTHENTICATION & EMAIL VERIFICATION
# ==========================================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({'message': 'Missing required fields'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already registered'}), 400

    # 1. Generate 6-digit OTP
    otp_code = str(random.randint(100000, 999999))
    otp_expiry = datetime.utcnow() + timedelta(minutes=10)
    
    # 2. Save user to database (Unverified)
    new_user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        otp_code=otp_code,
        otp_expiry=otp_expiry
    )
    
    db.session.add(new_user)
    db.session.commit()

    # 3. Send actual Email using Flask-Mail
    try:
        msg = Message("Campus Eats - Verify Your Email", recipients=[email])
        msg.body = f"Hello {name},\n\nYour 6-digit verification code is: {otp_code}\n\nThis code will expire in 10 minutes.\n\nThank you,\nMess Management Team"
        mail.send(msg)
        return jsonify({'message': 'User created! OTP sent to email.'}), 201
        
    except Exception as e:
        # If the email fails (e.g. invalid SMTP config), we still created the user, 
        # but we notify the frontend of the failure.
        print(f"FAILED TO SEND EMAIL: {e}")
        return jsonify({
            'message': 'User created, but email failed to send. Check backend SMTP settings!',
            'mock_otp': otp_code  # Fallback return so the dev can still test it without real emails!
        }), 201


@app.route('/api/auth/verify-email', methods=['POST'])
def verify_email():
    data = request.json
    email = data.get('email')
    otp = data.get('otp')

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'User not found'}), 404

    if user.is_verified:
        return jsonify({'message': 'Account is already verified'}), 400

    # Validate OTP and Expiry
    if user.otp_code != str(otp):
        return jsonify({'message': 'Invalid verification code'}), 400
        
    if datetime.utcnow() > user.otp_expiry:
        return jsonify({'message': 'Verification code expired. Please request a new one.'}), 400

    # Activation Success
    user.is_verified = True
    user.otp_code = None
    user.otp_expiry = None
    db.session.commit()

    return jsonify({'message': 'Email verified successfully! You can now log in.'}), 200


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()
    
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'message': 'Invalid email or password'}), 401
        
    if not user.is_verified:
        return jsonify({'message': 'Please verify your email address first!'}), 403

    # Generate JWT Token
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': 'Login successful', 
        'access_token': access_token,
        'user': {
            'id': user.id,
            'name': user.name,
            'canteen_balance': float(user.canteen_balance),
            'mess_balance': float(user.mess_balance)
        }
    }), 200


# ==========================================
# APP SETUP & DB INITIALIZATION
# ==========================================

def init_db():
    with app.app_context():
        # Creates all tables mapped in models.py
        db.create_all()
        
        # Seed default menu items if the table is freshly generated
        if MenuItem.query.count() == 0:
            items = [
                MenuItem(name='Poha', price=20.00, is_popular=True),
                MenuItem(name='Chapati Bhaji', price=30.00, is_popular=False),
                MenuItem(name='Dal Rice', price=30.00, is_popular=False),
                MenuItem(name='Fried Rice', price=30.00, is_popular=False),
                MenuItem(name='Thali', price=57.00, is_popular=True),
                MenuItem(name='Tea', price=10.00, is_popular=False)
            ]
            db.session.bulk_save_objects(items)
            db.session.commit()
            print("Database initialized and default Canteen Menu seeded!")

if __name__ == '__main__':
    # Run DB Init
    init_db()
    
    # Start API server on localhost:5000
    app.run(debug=True, port=5000)
