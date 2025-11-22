import { createContext, useContext, useState } from 'react';
import type { ReactNode } from "react";

import type { Seat, Order, User as UserType, Activity } from '../types';

interface DataContextType {
  // User data
  availableSeats: Seat[];  // Changed from emptySeats
  mySeats: Seat[];         // Changed from ownedSeats
  myOrders: Order[];       // Note: Orders system not implemented in backend yet
  
  // Admin data
  allSeats: Seat[];
  allUsers: UserType[];
  activities: Activity[];
  statistics: any | null;  // Added for admin statistics
  
  // Setters
  setAvailableSeats: (seats: Seat[]) => void;
  setMySeats: (seats: Seat[]) => void;
  setMyOrders: (orders: Order[]) => void;
  setAllSeats: (seats: Seat[]) => void;
  setAllUsers: (users: UserType[]) => void;
  setActivities: (activities: Activity[]) => void;
  setStatistics: (stats: any) => void;
  
  // Actions
  loadAllData: (user: UserType) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [availableSeats, setAvailableSeats] = useState<Seat[]>([]);
  const [mySeats, setMySeats] = useState<Seat[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [allSeats, setAllSeats] = useState<Seat[]>([]);
  const [allUsers, setAllUsers] = useState<UserType[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [statistics, setStatistics] = useState<any | null>(null);

  const loadAllData = async (user: UserType) => {
    try {
      // Load available seats (public endpoint)
      const availableSeatsResponse = await fetch('http://localhost:5000/api/seats/available', {
        credentials: 'include'
      });
      if (availableSeatsResponse.ok) {
        const data = await availableSeatsResponse.json();
        setAvailableSeats(data.seats || []);
      }
      
      // Load user's purchased seats (requires login)
      const mySeatsResponse = await fetch('http://localhost:5000/api/seats/my-seats', {
        credentials: 'include'
      });
      if (mySeatsResponse.ok) {
        const data = await mySeatsResponse.json();
        setMySeats(data.seats || []);
      }
      
      // Note: Orders system not implemented in backend yet
      // You can add this endpoint when you implement orders
      // const myOrdersResponse = await fetch('http://localhost:5000/api/orders/my', {
      //   credentials: 'include'
      // });
      // if (myOrdersResponse.ok) {
      //   const data = await myOrdersResponse.json();
      //   setMyOrders(data);
      // }
      
      // Load admin-specific data if admin
      if (user.type === 'admin') {
        // Get all seats (with filters support)
        const allSeatsResponse = await fetch('http://localhost:5000/api/seats', {
          credentials: 'include'
        });
        if (allSeatsResponse.ok) {
          const data = await allSeatsResponse.json();
          setAllSeats(data.seats || []);
        }
        
        // Get statistics
        const statsResponse = await fetch('http://localhost:5000/api/seats/statistics', {
          credentials: 'include'
        });
        if (statsResponse.ok) {
          const data = await statsResponse.json();
          setStatistics(data.statistics || null);
        }
        
        // Get all users
        const allUsersResponse = await fetch('http://localhost:5000/api/users', {
          credentials: 'include'
        });
        if (allUsersResponse.ok) {
          const data = await allUsersResponse.json();
          setAllUsers(data.users || []);
        }
        
        // Get activities
        const activitiesResponse = await fetch('http://localhost:5000/api/activities', {
          credentials: 'include'
        });
        if (activitiesResponse.ok) {
          const data = await activitiesResponse.json();
          setActivities(data.activities || []);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  return (
    <DataContext.Provider
      value={{
        availableSeats,
        mySeats,
        myOrders,
        allSeats,
        allUsers,
        activities,
        statistics,
        setAvailableSeats,
        setMySeats,
        setMyOrders,
        setAllSeats,
        setAllUsers,
        setActivities,
        setStatistics,
        loadAllData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
}