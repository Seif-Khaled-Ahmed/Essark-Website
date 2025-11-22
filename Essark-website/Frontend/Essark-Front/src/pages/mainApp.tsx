import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Marketplace from '../components/user/Marketplace';
import MyOrders from '../components/user/MyOrders';
import MySeats from '../components/user/MySeats';
import Dashboard from '../components/admin/Dashboard';
import PendingApprovals from '../components/admin/PendingApprovals';
import SeatManagement from '../components/admin/SeatManagement';
import UserManagement from '../components/admin/UserManagement';
import OrderHistory from '../components/admin/OrderHistory';
import styles from '../styles/mainApp.module.css';

const REFRESH_INTERVAL = 30000; // Refresh every 30 seconds

function MainApp() {
  const { currentUser, isLoading } = useAuth();
  const { loadAllData } = useData();
  const [activePage, setActivePage] = useState<string>('marketplace');

  // Load data when user first arrives
  useEffect(() => {
    if (currentUser) {
      console.log('🔄 Initial data load for user:', currentUser.name);
      
      if (currentUser.type === 'admin') {
        setActivePage('dashboard');
      } else {
        setActivePage('marketplace');
      }
      
      loadAllData(currentUser);
    }
  }, [currentUser?.id]); // Only re-run if user ID changes (login/logout)

  // Set up periodic refresh
  useEffect(() => {
    if (!currentUser) return;

    console.log('⏰ Setting up data refresh interval');
    const interval = setInterval(() => {
      console.log('🔄 Periodic data refresh');
      loadAllData(currentUser);
    }, REFRESH_INTERVAL);

    return () => {
      console.log('🛑 Clearing data refresh interval');
      clearInterval(interval);
    };
  }, [currentUser?.id, loadAllData]); // Re-setup if user changes

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#f5f9f9'
      }}>
        Loading...
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  const renderPage = () => {
    if (activePage === 'marketplace') return <Marketplace />;
    if (activePage === 'myOrders') return <MyOrders />;
    if (activePage === 'mySeats') return <MySeats />;
    
    if (currentUser.type === 'admin') {
      if (activePage === 'dashboard') return <Dashboard />;
      if (activePage === 'pendingApprovals') return <PendingApprovals />;
      if (activePage === 'seatManagement') return <SeatManagement />;
      if (activePage === 'userManagement') return <UserManagement />;
      if (activePage === 'orderHistory') return <OrderHistory />;
    }
    
    return <Marketplace />;
  };

  return (
    <div className={styles.mainApp}>
      <Header />
      
      <div className={styles.appLayout}>
        <Sidebar activePage={activePage} onPageChange={setActivePage} />
        
        <main className={styles.mainContent}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default MainApp;