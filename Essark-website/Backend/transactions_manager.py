import pandas as pd
import os
from datetime import datetime
import threading


class TransactionsManager:
    """Manages Excel file operations for transaction logging"""
    
    def __init__(self, data_dir='data'):
        self.data_dir = data_dir
        self.transactions_file = os.path.join(data_dir, 'transactions.xlsx')
        self.lock = threading.Lock()  # Thread-safe file operations
        
        # Create data directory if it doesn't exist
        os.makedirs(data_dir, exist_ok=True)
    
    def initialize_transactions_file(self):
        """Initialize transactions Excel file if it doesn't exist"""
        
        if not os.path.exists(self.transactions_file):
            print(f"Creating transactions file: {self.transactions_file}")
            
            # Create empty transactions file with headers
            transactions_data = {
                'transaction_id': [],
                'transaction_type': [],  # 'purchase' or 'sell'
                'seat_code': [],
                'user_id': [],
                'user_name': [],
                'user_email': [],
                'price': [],
                'timestamp': [],
                'previous_owner': [],  # For sell transactions
                'previous_price': []   # For sell transactions
            }
            
            df_transactions = pd.DataFrame(transactions_data)
            df_transactions.to_excel(self.transactions_file, index=False, engine='openpyxl')
            print(f"✓ Transactions file created")
    
    def generate_transaction_id(self):
        """Generate a unique transaction ID"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                
                if len(df) == 0:
                    return 'TXN-0001'
                
                # Get the last transaction ID and increment
                last_id = df['transaction_id'].iloc[-1]
                number = int(last_id.split('-')[1]) + 1
                return f'TXN-{number:04d}'
                
            except Exception as e:
                print(f"Error generating transaction ID: {str(e)}")
                return f'TXN-{datetime.now().strftime("%Y%m%d%H%M%S")}'
    
    def log_purchase(self, seat_code, user_id, user_name, user_email, price, 
                     previous_owner='essark', previous_price=None):
        """Log a purchase transaction"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                
                transaction_id = self.generate_transaction_id()
                
                # Create new transaction record
                new_transaction = pd.DataFrame([{
                    'transaction_id': transaction_id,
                    'transaction_type': 'purchase',
                    'seat_code': seat_code,
                    'user_id': user_id,
                    'user_name': user_name,
                    'user_email': user_email,
                    'price': price,
                    'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'previous_owner': previous_owner,
                    'previous_price': previous_price if previous_price else price
                }])
                
                # Append to existing data
                df = pd.concat([df, new_transaction], ignore_index=True)
                df.to_excel(self.transactions_file, index=False, engine='openpyxl')
                
                return {
                    'success': True,
                    'transaction_id': transaction_id
                }
                
            except Exception as e:
                print(f"Error logging purchase transaction: {str(e)}")
                return {'success': False, 'error': str(e)}
    
    def log_sell(self, seat_code, user_id, user_name, user_email, price, 
                 previous_price):
        """Log a sell transaction"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                
                transaction_id = self.generate_transaction_id()
                
                # Create new transaction record
                new_transaction = pd.DataFrame([{
                    'transaction_id': transaction_id,
                    'transaction_type': 'sell',
                    'seat_code': seat_code,
                    'user_id': user_id,
                    'user_name': user_name,
                    'user_email': user_email,
                    'price': price,  # New selling price
                    'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'previous_owner': user_id,
                    'previous_price': previous_price  # Original purchase price
                }])
                
                # Append to existing data
                df = pd.concat([df, new_transaction], ignore_index=True)
                df.to_excel(self.transactions_file, index=False, engine='openpyxl')
                
                return {
                    'success': True,
                    'transaction_id': transaction_id
                }
                
            except Exception as e:
                print(f"Error logging sell transaction: {str(e)}")
                return {'success': False, 'error': str(e)}
    
    def get_all_transactions(self):
        """Get all transactions"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                # Sort by timestamp descending (most recent first)
                df = df.sort_values('timestamp', ascending=False)
                return df.to_dict('records')
            except Exception as e:
                print(f"Error reading transactions: {str(e)}")
                return []
    
    def get_user_transactions(self, user_id):
        """Get all transactions for a specific user"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                user_transactions = df[df['user_id'] == user_id]
                # Sort by timestamp descending
                user_transactions = user_transactions.sort_values('timestamp', ascending=False)
                return user_transactions.to_dict('records')
            except Exception as e:
                print(f"Error reading user transactions: {str(e)}")
                return []
    
    def get_seat_transactions(self, seat_code):
        """Get all transactions for a specific seat (transaction history)"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                seat_transactions = df[df['seat_code'] == seat_code]
                # Sort by timestamp ascending (oldest to newest for history)
                seat_transactions = seat_transactions.sort_values('timestamp', ascending=True)
                return seat_transactions.to_dict('records')
            except Exception as e:
                print(f"Error reading seat transactions: {str(e)}")
                return []
    
    def get_transactions_by_type(self, transaction_type):
        """Get all transactions of a specific type (purchase or sell)"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                filtered = df[df['transaction_type'] == transaction_type]
                filtered = filtered.sort_values('timestamp', ascending=False)
                return filtered.to_dict('records')
            except Exception as e:
                print(f"Error reading transactions by type: {str(e)}")
                return []
    
    def get_transactions_statistics(self):
        """Get statistics about transactions"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                
                if len(df) == 0:
                    return {
                        'total_transactions': 0,
                        'total_purchases': 0,
                        'total_sells': 0,
                        'total_revenue': 0,
                        'average_purchase_price': 0,
                        'average_sell_price': 0,
                        'most_active_user': None,
                        'most_traded_seat': None
                    }
                
                purchases = df[df['transaction_type'] == 'purchase']
                sells = df[df['transaction_type'] == 'sell']
                
                stats = {
                    'total_transactions': len(df),
                    'total_purchases': len(purchases),
                    'total_sells': len(sells),
                    'total_revenue': purchases['price'].sum() if len(purchases) > 0 else 0,
                    'average_purchase_price': purchases['price'].mean() if len(purchases) > 0 else 0,
                    'average_sell_price': sells['price'].mean() if len(sells) > 0 else 0,
                    'most_active_user': df['user_id'].mode()[0] if len(df) > 0 else None,
                    'most_traded_seat': df['seat_code'].mode()[0] if len(df) > 0 else None
                }
                
                return stats
                
            except Exception as e:
                print(f"Error calculating transaction statistics: {str(e)}")
                return {}
    
    def get_recent_transactions(self, limit=10):
        """Get most recent transactions"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                df = df.sort_values('timestamp', ascending=False)
                return df.head(limit).to_dict('records')
            except Exception as e:
                print(f"Error reading recent transactions: {str(e)}")
                return []
    
    def get_transactions_by_date_range(self, start_date, end_date):
        """Get transactions within a date range"""
        with self.lock:
            try:
                # Initialize file if it doesn't exist
                if not os.path.exists(self.transactions_file):
                    self.initialize_transactions_file()
                
                df = pd.read_excel(self.transactions_file, engine='openpyxl')
                df['timestamp'] = pd.to_datetime(df['timestamp'])
                
                mask = (df['timestamp'] >= start_date) & (df['timestamp'] <= end_date)
                filtered = df.loc[mask]
                filtered = filtered.sort_values('timestamp', ascending=False)
                
                return filtered.to_dict('records')
            except Exception as e:
                print(f"Error reading transactions by date range: {str(e)}")
                return []