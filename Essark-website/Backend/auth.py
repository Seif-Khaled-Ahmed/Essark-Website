import hashlib
from excel_manager import ExcelManager

excel_manager = ExcelManager()


def hash_password(password):
    """Hash a password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()


def verify_password(password, hashed_password):
    """Verify a password against a hash"""
    return hash_password(password) == hashed_password


def authenticate_user(email, password):
    """Authenticate user with email and password"""
    users = excel_manager.get_all_users()
    
    for user in users:
        # Skip users with invalid email
        if not user.get('email_address') or not isinstance(user['email_address'], str):
            continue
            
        if user['email_address'].lower() == email.lower():
            # Check password
            if verify_password(password, user['password']):
                # Return user data without password
                return {
                    'usercode': user['usercode'],
                    'fullname': user['fullname'],
                    'email_address': user['email_address'],
                    'phone_number': user['phone_number'],
                    'national_id': user['national_id'],
                    'type': user.get('type', 'user')  # Default to 'user' if type is missing
                }
            else:
                return None
    
    return None

def get_user_by_id(user_id):
    """Get user by usercode"""
    users = excel_manager.get_all_users()
    
    for user in users:
        if user['usercode'] == user_id:
            # Return user data without password
            return {
                'usercode': user['usercode'],
                'fullname': user['fullname'],
                'email_address': user['email_address'],
                'phone_number': user['phone_number'],
                'national_id': user['national_id'],
                'type': user['type']
            }
    
    return None


def get_user_by_email(email):
    """Get user by email"""
    users = excel_manager.get_all_users()
    
    for user in users:
        # Skip users with invalid email
        if not user.get('email_address') or not isinstance(user['email_address'], str):
            continue
            
        if user['email_address'].lower() == email.lower():
            # Return user data without password
            return {
                'usercode': user['usercode'],
                'fullname': user['fullname'],
                'email_address': user['email_address'],
                'phone_number': user['phone_number'],
                'national_id': user['national_id'],
                'type': user.get('type', 'user')
            }
    
    return None