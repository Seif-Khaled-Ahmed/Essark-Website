export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  type: 'admin' | 'user';
}

export interface Seat {
  id: string;
  status: 'available' | 'pending' | 'sold' | 'listed';
  owner?: string;
  listedBy?: string;
  description?: string;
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