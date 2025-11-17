import { useState, useEffect } from 'react';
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
import styles from '../styles/MainApp.module.css';

function MainApp() {
  const { currentUser, isLoading } = useAuth();
  const { loadAllData } = useData();
  const [activePage, setActivePage] = useState<string>('marketplace');

  // All hooks must be called BEFORE any conditional returns
  useEffect(() => {
    console.log('🔄 MainApp useEffect - currentUser:', currentUser);
    if (currentUser) {
      if (currentUser.type === 'admin') {
        setActivePage('dashboard');
      } else {
        setActivePage('marketplace');
      }
      
      loadAllData(currentUser);
    }
  }, [currentUser, loadAllData]);

  // NOW we can do conditional rendering
  if (isLoading) {
    console.log('⏳ Showing loading state');
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#ffffff'
      }}>
        Loading...
      </div>
    );
  }

  if (!currentUser) {
    console.log('🚫 No currentUser, returning null');
    return null;
  }

  console.log('✅ Rendering MainApp content');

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