import pandas as pd
import os
from datetime import datetime
import hashlib
import threading


class ExcelManager:
    """Manages Excel file operations for users and activities"""
    
    def __init__(self, data_dir='data'):
        self.data_dir = data_dir
        self.users_file = os.path.join(data_dir, 'users.xlsx')
        self.activities_file = os.path.join(data_dir, 'activities.xlsx')
        self.lock = threading.Lock()  # Thread-safe file operations
        
        # Create data directory if it doesn't exist
        os.makedirs(data_dir, exist_ok=True)
    
    def hash_password(self, password):
        """Hash a password using SHA-256"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    def generate_usercode(self, count):
        """Generate usercode in format U-001, U-002, etc."""
        return f"U-{count:03d}"
    
    def initialize_files(self):
        """Initialize Excel files with demo data if they don't exist"""
        
        # Initialize users file
        if not os.path.exists(self.users_file):
            print(f"Creating users file: {self.users_file}")
            
            # Demo users with your specified structure
            demo_password_hash = self.hash_password('123456')
            timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            
            users_data = {
                'signup_timestamp': [timestamp, timestamp, timestamp, timestamp],
                'fullname': ['Adham Hassan', 'Ahmed Ali', 'Sarky Mohamed', 'Marwan Admin'],
                'email_address': [
                    'adham@essark.com',
                    'ahmed@essark.com',
                    'sarky@essark.com',
                    'marwan@essark.com'
                ],
                'phone_number': ['+20 100 000 0001', '+20 100 000 0002', '+20 100 000 0003', '+20 100 000 0004'],
                'national_id': ['12345678901234', '12345678901235', '12345678901236', '12345678901237'],
                'usercode': ['U-001', 'U-002', 'U-003', 'U-004'],
                'password': [demo_password_hash] * 4,
                'type': ['user', 'user', 'user', 'admin']
            }
            
            df_users = pd.DataFrame(users_data)
            df_users.to_excel(self.users_file, index=False, engine='openpyxl')
            print(f"✓ Users file created with {len(users_data['usercode'])} demo users")
        
        # Initialize activities file
        if not os.path.exists(self.activities_file):
            print(f"Creating activities file: {self.activities_file}")
            
            activities_data = {
                'id': [],
                'action': [],
                'user_id': [],
                'timestamp': []
            }
            
            df_activities = pd.DataFrame(activities_data)
            df_activities.to_excel(self.activities_file, index=False, engine='openpyxl')
            print(f"✓ Activities file created")
    
    def get_all_users(self):
        """Get all users from Excel file"""
        with self.lock:
            try:
                df = pd.read_excel(self.users_file, engine='openpyxl')
                return df.to_dict('records')
            except Exception as e:
                print(f"Error reading users file: {str(e)}")
                return []
    
    def get_user_by_email(self, email):
        """Get a user by email"""
        users = self.get_all_users()
        for user in users:
            if user['email_address'].lower() == email.lower():
                return user
        return None
    
    def get_user_by_id(self, user_id):
        """Get a user by usercode"""
        users = self.get_all_users()
        for user in users:
            if user['usercode'] == user_id:
                return user
        return None
    
    def add_user(self, fullname, email_address, phone_number, national_id, password, user_type='user'):
        """Add a new user to the Excel file"""
        with self.lock:
            try:
                df = pd.read_excel(self.users_file, engine='openpyxl')
                
                # Generate usercode
                user_count = len(df)
                usercode = self.generate_usercode(user_count + 1)
                
                # Hash the password
                password_hash = self.hash_password(password)
                
                # Create new user
                new_user = pd.DataFrame([{
                    'signup_timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'fullname': fullname,
                    'email_address': email_address,
                    'phone_number': phone_number,
                    'national_id': national_id,
                    'usercode': usercode,
                    'password': password_hash,
                    'type': user_type
                }])
                
                # Append to existing data
                df = pd.concat([df, new_user], ignore_index=True)
                df.to_excel(self.users_file, index=False, engine='openpyxl')
                
                return usercode
            except Exception as e:
                print(f"Error adding user: {str(e)}")
                return None
    
    def update_user(self, usercode, **kwargs):
        """Update user information"""
        with self.lock:
            try:
                df = pd.read_excel(self.users_file, engine='openpyxl')
                
                # Find user index
                user_index = df[df['usercode'] == usercode].index
                
                if len(user_index) == 0:
                    return False
                
                # Update fields
                for key, value in kwargs.items():
                    if key in df.columns and key != 'usercode':
                        if key == 'password':
                            value = self.hash_password(value)
                        df.at[user_index[0], key] = value
                
                df.to_excel(self.users_file, index=False, engine='openpyxl')
                return True
            except Exception as e:
                print(f"Error updating user: {str(e)}")
                return False
    
    def log_activity(self, action, user_id=None):
        """Log an activity to the Excel file"""
        with self.lock:
            try:
                df = pd.read_excel(self.activities_file, engine='openpyxl')
                
                # Generate activity ID
                activity_count = len(df)
                activity_id = f"activity_{activity_count + 1}"
                
                # Create new activity
                new_activity = pd.DataFrame([{
                    'id': activity_id,
                    'action': action,
                    'user_id': user_id if user_id else 'system',
                    'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                }])
                
                # Append to existing data
                df = pd.concat([df, new_activity], ignore_index=True)
                df.to_excel(self.activities_file, index=False, engine='openpyxl')
                
                return activity_id
            except Exception as e:
                print(f"Error logging activity: {str(e)}")
                return None
    
    def get_all_activities(self, limit=None):
        """Get all activities from Excel file"""
        with self.lock:
            try:
                df = pd.read_excel(self.activities_file, engine='openpyxl')
                
                # Sort by timestamp descending (most recent first)
                if not df.empty:
                    df = df.sort_values('timestamp', ascending=False)
                
                if limit:
                    df = df.head(limit)
                
                return df.to_dict('records')
            except Exception as e:
                print(f"Error reading activities file: {str(e)}")
                return []
    
    def get_user_activities(self, user_id, limit=None):
        """Get activities for a specific user"""
        with self.lock:
            try:
                df = pd.read_excel(self.activities_file, engine='openpyxl')
                
                # Filter by user_id
                df = df[df['user_id'] == user_id]
                
                # Sort by timestamp descending
                if not df.empty:
                    df = df.sort_values('timestamp', ascending=False)
                
                if limit:
                    df = df.head(limit)
                
                return df.to_dict('records')
            except Exception as e:
                print(f"Error reading user activities: {str(e)}")
                return []