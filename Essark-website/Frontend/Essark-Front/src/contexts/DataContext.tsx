import { createContext, useContext, useState } from 'react';
import type { ReactNode } from "react";

import type { Seat, Order, User as UserType, Activity } from '../types';

interface DataContextType {
  // User data
  emptySeats: Seat[];
  listedSeats: Seat[];
  myOrders: Order[];
  ownedSeats: Seat[];
  
  // Admin data
  allSeats: Seat[];
  pendingOrders: Order[];
  allOrders: Order[];
  allUsers: UserType[];
  activities: Activity[];
  
  // Setters
  setEmptySeats: (seats: Seat[]) => void;
  setListedSeats: (seats: Seat[]) => void;
  setMyOrders: (orders: Order[]) => void;
  setOwnedSeats: (seats: Seat[]) => void;
  setAllSeats: (seats: Seat[]) => void;
  setPendingOrders: (orders: Order[]) => void;
  setAllOrders: (orders: Order[]) => void;
  setAllUsers: (users: UserType[]) => void;
  setActivities: (activities: Activity[]) => void;
  
  // Actions
  loadAllData: (user: UserType) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [emptySeats, setEmptySeats] = useState<Seat[]>([]);
  const [listedSeats, setListedSeats] = useState<Seat[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [ownedSeats, setOwnedSeats] = useState<Seat[]>([]);
  const [allSeats, setAllSeats] = useState<Seat[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [allUsers, setAllUsers] = useState<UserType[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  const loadAllData = async (user: UserType) => {
    try {
      // Load marketplace data
      const emptySeatsResponse = await fetch('/api/seats/empty', {
        credentials: 'include'
      });
      if (emptySeatsResponse.ok) {
        const data = await emptySeatsResponse.json();
        setEmptySeats(data);
      }
      
      const listedSeatsResponse = await fetch('/api/seats/listed', {
        credentials: 'include'
      });
      if (listedSeatsResponse.ok) {
        const data = await listedSeatsResponse.json();
        setListedSeats(data);
      }
      
      // Load user-specific data
      const myOrdersResponse = await fetch('/api/orders/my', {
        credentials: 'include'
      });
      if (myOrdersResponse.ok) {
        const data = await myOrdersResponse.json();
        setMyOrders(data);
      }
      
      const ownedSeatsResponse = await fetch('/api/seats/owned', {
        credentials: 'include'
      });
      if (ownedSeatsResponse.ok) {
        const data = await ownedSeatsResponse.json();
        setOwnedSeats(data);
      }
      
      // Load admin-specific data if admin
      if (user.type === 'admin') {
        const allSeatsResponse = await fetch('/api/seats/all', {
          credentials: 'include'
        });
        if (allSeatsResponse.ok) {
          const data = await allSeatsResponse.json();
          setAllSeats(data);
        }
        
        const pendingOrdersResponse = await fetch('/api/orders/pending', {
          credentials: 'include'
        });
        if (pendingOrdersResponse.ok) {
          const data = await pendingOrdersResponse.json();
          setPendingOrders(data);
        }
        
        const allOrdersResponse = await fetch('/api/orders/all', {
          credentials: 'include'
        });
        if (allOrdersResponse.ok) {
          const data = await allOrdersResponse.json();
          setAllOrders(data);
        }
        
        const allUsersResponse = await fetch('/api/users/all', {
          credentials: 'include'
        });
        if (allUsersResponse.ok) {
          const data = await allUsersResponse.json();
          setAllUsers(data);
        }
        
        const activitiesResponse = await fetch('/api/activities', {
          credentials: 'include'
        });
        if (activitiesResponse.ok) {
          const data = await activitiesResponse.json();
          setActivities(data);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  return (
    <DataContext.Provider
      value={{
        emptySeats,
        listedSeats,
        myOrders,
        ownedSeats,
        allSeats,
        pendingOrders,
        allOrders,
        allUsers,
        activities,
        setEmptySeats,
        setListedSeats,
        setMyOrders,
        setOwnedSeats,
        setAllSeats,
        setPendingOrders,
        setAllOrders,
        setAllUsers,
        setActivities,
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