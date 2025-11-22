export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  type: 'admin' | 'user';
}

export interface Seat {
  seat_code: string;        // Primary identifier
  price: number;
  institution: string;
  program: string;
  availability: string;     // 'available', 'sold', etc.
  owner: string;           // 'essark' or usercode
  purchase_date?: string;  // Optional, only if purchased
  
  // You might also have these from your old structure - keep if needed
  id?: string;             // Keep for backward compatibility if needed
  status?: string;         // Keep if you're using it elsewhere
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  seatId: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
}

export interface Activity {
  action: string;
  timestamp: string;
  user: string;
}