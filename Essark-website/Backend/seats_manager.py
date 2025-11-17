import pandas as pd
import os
from datetime import datetime
import threading


class SeatsManager:
    """Manages Excel file operations for educational seats"""
    
    def __init__(self, data_dir='data'):
        self.data_dir = data_dir
        self.seats_file = os.path.join(data_dir, 'seats.xlsx')
        self.lock = threading.Lock()  # Thread-safe file operations
        
        # Create data directory if it doesn't exist
        os.makedirs(data_dir, exist_ok=True)
    
    def initialize_seats_file(self):
        """Initialize seats Excel file with demo data if it doesn't exist"""
        
        if not os.path.exists(self.seats_file):
            print(f"Creating seats file: {self.seats_file}")
            
            # Demo seats data
            seats_data = {
                'seat_code': [
                    'SEAT-0001', 'SEAT-0002', 'SEAT-0003', 'SEAT-0004', 'SEAT-0005',
                    'SEAT-0006', 'SEAT-0007', 'SEAT-0008', 'SEAT-0009', 'SEAT-0010'
                ],
                'price': [
                    20000, 20000, 20000, 20000, 20000,
                    25000, 25000, 25000, 30000, 30000
                ],
                'availability': [
                    'available', 'available', 'sold', 'available', 'available',
                    'available', 'sold', 'available', 'available', 'available'
                ],
                'owner': [
                    'essark', 'essark', 'U-001', 'essark', 'essark',
                    'essark', 'U-002', 'essark', 'essark', 'essark'
                ],
                'purchase_date': [
                    'none', 'none', '2025-10-15 14:30:00', 'none', 'none',
                    'none', '2025-10-20 16:45:00', 'none', 'none', 'none'
                ],
                'institution': [
                    'Cairo University', 'Cairo University', 'Cairo University', 
                    'Alexandria University', 'Alexandria University',
                    'Ain Shams University', 'Ain Shams University', 'Ain Shams University',
                    'Mansoura University', 'Mansoura University'
                ],
                'program': [
                    'Computer Science', 'Engineering', 'Medicine',
                    'Computer Science', 'Business',
                    'Engineering', 'Medicine', 'Law',
                    'Computer Science', 'Engineering'
                ]
            }
            
            df_seats = pd.DataFrame(seats_data)
            df_seats.to_excel(self.seats_file, index=False, engine='openpyxl')
            print(f"✓ Seats file created with {len(seats_data['seat_code'])} demo seats")
    
    def get_all_seats(self):
        """Get all seats from Excel file"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                return df.to_dict('records')
            except Exception as e:
                print(f"Error reading seats file: {str(e)}")
                return []
    
    def get_available_seats(self):
        """Get only available seats"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                available_df = df[df['availability'] == 'available']
                return available_df.to_dict('records')
            except Exception as e:
                print(f"Error reading available seats: {str(e)}")
                return []
    
    def get_seat_by_code(self, seat_code):
        """Get a specific seat by its code"""
        seats = self.get_all_seats()
        for seat in seats:
            if seat['seat_code'] == seat_code:
                return seat
        return None
    
    def get_user_seats(self, usercode):
        """Get all seats owned by a specific user"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                user_seats_df = df[df['owner'] == usercode]
                return user_seats_df.to_dict('records')
            except Exception as e:
                print(f"Error reading user seats: {str(e)}")
                return []
    
    def purchase_seat(self, seat_code, usercode):
        """Purchase a seat - change owner and availability"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                
                # Find seat
                seat_index = df[df['seat_code'] == seat_code].index
                
                if len(seat_index) == 0:
                    return {'success': False, 'error': 'Seat not found'}
                
                seat_idx = seat_index[0]
                
                # Check if seat is available
                if df.at[seat_idx, 'availability'] != 'available':
                    return {'success': False, 'error': 'Seat is not available'}
                
                # Update seat
                df.at[seat_idx, 'owner'] = usercode
                df.at[seat_idx, 'availability'] = 'sold'
                df.at[seat_idx, 'purchase_date'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                
                # Save changes
                df.to_excel(self.seats_file, index=False, engine='openpyxl')
                
                # Get updated seat info
                updated_seat = df.iloc[seat_idx].to_dict()
                
                return {
                    'success': True,
                    'seat': updated_seat
                }
                
            except Exception as e:
                print(f"Error purchasing seat: {str(e)}")
                return {'success': False, 'error': str(e)}
    
    def add_seat(self, seat_code, price, institution, program, availability='available', owner='essark'):
        """Add a new seat (admin only)"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                
                # Check if seat code already exists
                if seat_code in df['seat_code'].values:
                    return {'success': False, 'error': 'Seat code already exists'}
                
                # Create new seat
                new_seat = pd.DataFrame([{
                    'seat_code': seat_code,
                    'price': price,
                    'availability': availability,
                    'owner': owner,
                    'purchase_date': 'none' if availability == 'available' else datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'institution': institution,
                    'program': program
                }])
                
                # Append to existing data
                df = pd.concat([df, new_seat], ignore_index=True)
                df.to_excel(self.seats_file, index=False, engine='openpyxl')
                
                return {'success': True, 'seat_code': seat_code}
                
            except Exception as e:
                print(f"Error adding seat: {str(e)}")
                return {'success': False, 'error': str(e)}
    
    def update_seat(self, seat_code, **kwargs):
        """Update seat information (admin only)"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                
                # Find seat index
                seat_index = df[df['seat_code'] == seat_code].index
                
                if len(seat_index) == 0:
                    return {'success': False, 'error': 'Seat not found'}
                
                seat_idx = seat_index[0]
                
                # Update fields
                for key, value in kwargs.items():
                    if key in df.columns and key != 'seat_code':
                        df.at[seat_idx, key] = value
                
                df.to_excel(self.seats_file, index=False, engine='openpyxl')
                
                return {'success': True}
                
            except Exception as e:
                print(f"Error updating seat: {str(e)}")
                return {'success': False, 'error': str(e)}
    
    def delete_seat(self, seat_code):
        """Delete a seat (admin only)"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                
                # Check if seat exists
                if seat_code not in df['seat_code'].values:
                    return {'success': False, 'error': 'Seat not found'}
                
                # Remove seat
                df = df[df['seat_code'] != seat_code]
                df.to_excel(self.seats_file, index=False, engine='openpyxl')
                
                return {'success': True}
                
            except Exception as e:
                print(f"Error deleting seat: {str(e)}")
                return {'success': False, 'error': str(e)}
    
    def get_seats_by_institution(self, institution):
        """Get all seats for a specific institution"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                institution_seats = df[df['institution'] == institution]
                return institution_seats.to_dict('records')
            except Exception as e:
                print(f"Error reading institution seats: {str(e)}")
                return []
    
    def get_seats_by_program(self, program):
        """Get all seats for a specific program"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                program_seats = df[df['program'] == program]
                return program_seats.to_dict('records')
            except Exception as e:
                print(f"Error reading program seats: {str(e)}")
                return []
    
    def get_seats_statistics(self):
        """Get statistics about seats"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                
                stats = {
                    'total_seats': len(df),
                    'available_seats': len(df[df['availability'] == 'available']),
                    'sold_seats': len(df[df['availability'] == 'sold']),
                    'total_revenue': df[df['availability'] == 'sold']['price'].sum(),
                    'average_price': df['price'].mean(),
                    'institutions': df['institution'].unique().tolist(),
                    'programs': df['program'].unique().tolist()
                }
                
                return stats
                
            except Exception as e:
                print(f"Error calculating statistics: {str(e)}")
                return {}