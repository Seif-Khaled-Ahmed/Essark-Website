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
    
    def get_all_seats(self):
        """Get all seats from Excel file"""
        try:
            df = pd.read_excel(self.seats_file, engine='openpyxl')
            seats = df.to_dict('records')
            return seats
        except Exception as e:
            print(f"Error reading seats file: {str(e)}")
            import traceback
            traceback.print_exc()
            return []
    
    def get_available_seats(self):
        """Get only available seats"""
        try:
            df = pd.read_excel(self.seats_file, engine='openpyxl')
            available_df = df[df['availability'] == 'available']
            seats = available_df.to_dict('records')
            return seats
        except Exception as e:
            print(f"Error reading available seats: {str(e)}")
            import traceback
            traceback.print_exc()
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
        try:
            df = pd.read_excel(self.seats_file, engine='openpyxl')
            user_seats_df = df[df['owner'] == usercode]
            seats = user_seats_df.to_dict('records')
            return seats
        except Exception as e:
            print(f"Error reading user seats: {str(e)}")
            import traceback
            traceback.print_exc()
            return []
    
    def purchase_seat(self, seat_code, usercode, user_name=None, user_email=None):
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
                
                # Get seat details before update
                previous_owner = df.at[seat_idx, 'owner']
                price = df.at[seat_idx, 'price']
                
                # Update seat
                df.at[seat_idx, 'owner'] = usercode
                df.at[seat_idx, 'availability'] = 'sold'
                df.at[seat_idx, 'purchase_date'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                
                # Save changes with explicit writer context
                with pd.ExcelWriter(self.seats_file, engine='openpyxl', mode='w') as writer:
                    df.to_excel(writer, index=False)
                
                print(f"Seat {seat_code} purchased successfully - file saved")
                
                # Get updated seat info
                updated_seat = df.iloc[seat_idx].to_dict()
                
                return {
                    'success': True,
                    'seat': updated_seat
                }
                
            except Exception as e:
                print(f"Error purchasing seat: {str(e)}")
                import traceback
                traceback.print_exc()
                return {'success': False, 'error': str(e)}
    
    def sell_seat(self, seat_code, usercode, new_price, user_name=None, user_email=None):
        """Sell a seat back - user puts seat back on market with new price"""
        with self.lock:
            try:
                df = pd.read_excel(self.seats_file, engine='openpyxl')
                
                # Find seat
                seat_index = df[df['seat_code'] == seat_code].index
                
                if len(seat_index) == 0:
                    return {'success': False, 'error': 'Seat not found'}
                
                seat_idx = seat_index[0]
                
                # Check if user owns this seat
                if df.at[seat_idx, 'owner'] != usercode:
                    return {'success': False, 'error': 'You do not own this seat'}
                
                # Check if seat is already available
                if df.at[seat_idx, 'availability'] == 'available':
                    return {'success': False, 'error': 'Seat is already available'}
                
                # Validate new price
                try:
                    new_price = float(new_price)
                    if new_price <= 0:
                        return {'success': False, 'error': 'Price must be greater than 0'}
                except (ValueError, TypeError):
                    return {'success': False, 'error': 'Invalid price format'}
                
                # Get seat details before update
                previous_price = df.at[seat_idx, 'price']
                
                # Update seat - make it available again with new price
                # IMPORTANT: Keep the owner as the current user, don't change to 'essark'
                df.at[seat_idx, 'price'] = new_price
                df.at[seat_idx, 'availability'] = 'available'
                df.at[seat_idx, 'purchase_date'] = 'none'
                
                # Save changes with explicit writer context
                with pd.ExcelWriter(self.seats_file, engine='openpyxl', mode='w') as writer:
                    df.to_excel(writer, index=False)
                
                print(f"Seat {seat_code} sold successfully - file saved")
                
                # Get updated seat info
                updated_seat = df.iloc[seat_idx].to_dict()
                
                return {
                    'success': True,
                    'seat': updated_seat
                }
                
            except Exception as e:
                print(f"Error selling seat: {str(e)}")
                import traceback
                traceback.print_exc()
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
    
    def initialize_seats_file(self):
        """Initialize the seats Excel file if it doesn't exist"""
        if not os.path.exists(self.seats_file):
            # Create empty DataFrame with proper columns
            df = pd.DataFrame(columns=[
                'seat_code', 
                'price', 
                'availability', 
                'owner', 
                'purchase_date',
                'institution',
                'program'
            ])
            df.to_excel(self.seats_file, index=False, engine='openpyxl')
            print(f"Created new seats file: {self.seats_file}")