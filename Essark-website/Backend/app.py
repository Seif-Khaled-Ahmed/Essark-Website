from flask import Flask, request, jsonify, session
from flask_cors import CORS
from datetime import datetime, timedelta
import os
from functools import wraps
from auth import authenticate_user, get_user_by_id
from excel_manager import ExcelManager

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False  # Set to True in production with HTTPS
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_NAME'] = 'session'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=7)

# Enable CORS with credentials
CORS(app, 
     supports_credentials=True, 
     origins=['http://localhost:3000', 'http://localhost:5173'],
     allow_headers=['Content-Type'],
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
# Initialize Excel Manager
excel_manager = ExcelManager()


def login_required(f):
    """Decorator to protect routes that require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    return decorated_function


@app.route('/api/auth/login', methods=['POST'])
def login():
    """Handle user login"""
    try:
        data = request.get_json()
        email = data.get('email', '').strip()
        password = data.get('password', '')

        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400

        # Authenticate user
        user = authenticate_user(email, password)
        
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401

        # Create session
        session.permanent = True
        session['user_id'] = user['usercode']
        session['user_email'] = user['email_address']
        session['user_type'] = user['type']

        return jsonify({
            'user': {
                'id': user['usercode'],  # Keep 'id' for React compatibility
                'usercode': user['usercode'],
                'name': user['fullname'],  # Keep 'name' for React compatibility
                'fullname': user['fullname'],
                'email': user['email_address'],  # Keep 'email' for React compatibility
                'email_address': user['email_address'],
                'phone_number': user['phone_number'],
                'national_id': user['national_id'],
                'type': user['type']
            }
        }), 200

    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({'error': 'An error occurred during login'}), 500


@app.route('/api/auth/check-email', methods=['POST'])
def check_email():
    """Check if email is available for registration"""
    try:
        data = request.get_json()
        email_address = data.get('email_address', '').strip()
        
        if not email_address:
            return jsonify({'error': 'Email address is required'}), 400
        
        # Check if email exists
        existing_user = excel_manager.get_user_by_email(email_address)
        
        if existing_user:
            return jsonify({'available': False, 'message': 'Email already registered'}), 200
        else:
            return jsonify({'available': True, 'message': 'Email available'}), 200
    
    except Exception as e:
        print(f"Email check error: {str(e)}")
        return jsonify({'error': 'Failed to check email availability'}), 500


@app.route('/api/auth/signup', methods=['POST'])
def signup():
    """Handle user registration/signup"""
    try:
        data = request.get_json()
        
        # Extract and validate fields
        fullname = data.get('fullname', '').strip()
        email_address = data.get('email_address', '').strip()
        phone_number = data.get('phone_number', '').strip()
        national_id = data.get('national_id', '').strip()
        password = data.get('password', '')
        
        # Validation
        if not fullname:
            return jsonify({'error': 'Full name is required'}), 400
        
        if not email_address:
            return jsonify({'error': 'Email address is required'}), 400
        
        if not phone_number:
            return jsonify({'error': 'Phone number is required'}), 400
        
        if not national_id:
            return jsonify({'error': 'National ID is required'}), 400
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        if len(password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters'}), 400
        
        # Validate national ID format (14 digits)
        if not national_id.isdigit() or len(national_id) != 14:
            return jsonify({'error': 'National ID must be exactly 14 digits'}), 400
        
        # Check if email already exists
        existing_user = excel_manager.get_user_by_email(email_address)
        if existing_user:
            return jsonify({'error': 'Email address already registered'}), 409
        
        # Check if national ID already exists
        users = excel_manager.get_all_users()
        for user in users:
            if user.get('national_id') == national_id:
                return jsonify({'error': 'National ID already registered'}), 409
        
        # Create new user (default type is 'user')
        usercode = excel_manager.add_user(
            fullname=fullname,
            email_address=email_address,
            phone_number=phone_number,
            national_id=national_id,
            password=password,
            user_type='user'
        )
        
        if not usercode:
            return jsonify({'error': 'Failed to create user account'}), 500
        
        # Get the newly created user
        new_user = excel_manager.get_user_by_id(usercode)
        
        if not new_user:
            return jsonify({'error': 'User created but could not be retrieved'}), 500
        
        # Log the signup activity
        excel_manager.log_activity(
            action=f"New user {fullname} signed up",
            user_id=usercode
        )
        
        # Create session for the new user (auto-login after signup)
        session.permanent = True
        session['user_id'] = usercode
        session['user_email'] = email_address
        session['user_type'] = 'user'
        
        # Return user data (without password)
        return jsonify({
            'user': {
                'id': usercode,
                'usercode': usercode,
                'name': fullname,
                'fullname': fullname,
                'email': email_address,
                'email_address': email_address,
                'phone_number': phone_number,
                'national_id': national_id,
                'type': 'user'
            },
            'message': 'Account created successfully'
        }), 201

    except Exception as e:
        print(f"Signup error: {str(e)}")
        return jsonify({'error': 'An error occurred during signup'}), 500


@app.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    """Handle user logout"""
    user_id = session.get('user_id')
    user_email = session.get('user_email')
    
    # Log the logout activity
    if user_id:
        user = get_user_by_id(user_id)
        if user:
            excel_manager.log_activity(
                action=f"{user['fullname']} logged out",
                user_id=user_id
            )
    
    session.clear()
    return jsonify({'message': 'Logged out successfully'}), 200


@app.route('/api/auth/me', methods=['GET'])
def get_current_user():
    """Get current logged-in user info"""
    # Check if user is logged in
    user_id = session.get('user_id')
    
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401
    
    user = get_user_by_id(user_id)
    
    if not user:
        # User ID in session but user doesn't exist - clear session
        session.clear()
        return jsonify({'error': 'User not found'}), 404

    return jsonify({
        'user': {
            'id': user['usercode'],
            'usercode': user['usercode'],
            'name': user['fullname'],
            'fullname': user['fullname'],
            'email': user['email_address'],
            'email_address': user['email_address'],
            'phone_number': user['phone_number'],
            'national_id': user['national_id'],
            'type': user['type'],
            'createdAt': datetime.now().isoformat()  # Add this field for frontend
        }
    }), 200

@app.route('/api/activities/log', methods=['POST'])
@login_required
def log_activity():
    """Log user activity"""
    try:
        data = request.get_json()
        action = data.get('action', '')
        user_id = data.get('userId') or session.get('user_id')

        if not action:
            return jsonify({'error': 'Action is required'}), 400

        # Log the activity
        excel_manager.log_activity(action, user_id)

        return jsonify({'message': 'Activity logged successfully'}), 200

    except Exception as e:
        print(f"Activity logging error: {str(e)}")
        return jsonify({'error': 'Failed to log activity'}), 500


@app.route('/api/activities', methods=['GET'])
@login_required
def get_activities():
    """Get all activities (admin only)"""
    user_type = session.get('user_type')
    
    if user_type != 'admin':
        return jsonify({'error': 'Unauthorized - Admin access required'}), 403

    try:
        activities = excel_manager.get_all_activities()
        return jsonify({'activities': activities}), 200
    except Exception as e:
        print(f"Error fetching activities: {str(e)}")
        return jsonify({'error': 'Failed to fetch activities'}), 500


@app.route('/api/users', methods=['GET'])
@login_required
def get_users():
    """Get all users (admin only)"""
    user_type = session.get('user_type')
    
    if user_type != 'admin':
        return jsonify({'error': 'Unauthorized - Admin access required'}), 403

    try:
        users = excel_manager.get_all_users()
        # Remove passwords from response
        safe_users = [{k: v for k, v in user.items() if k != 'password'} for user in users]
        return jsonify({'users': safe_users}), 200
    except Exception as e:
        print(f"Error fetching users: {str(e)}")
        return jsonify({'error': 'Failed to fetch users'}), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'Backend is running'}), 200


if __name__ == '__main__':
    # Ensure Excel files exist
    excel_manager.initialize_files()
    
    print("=" * 50)
    print("ESSARK Backend Server Starting...")
    print("=" * 50)
    print("Available endpoints:")
    print("  POST /api/auth/signup")
    print("  POST /api/auth/login")
    print("  POST /api/auth/logout")
    print("  GET  /api/auth/me")
    print("  POST /api/activities/log")
    print("  GET  /api/activities (admin only)")
    print("  GET  /api/users (admin only)")
    print("  GET  /health")
    print("=" * 50)
    
    app.run(debug=True, host='0.0.0.0', port=5000)