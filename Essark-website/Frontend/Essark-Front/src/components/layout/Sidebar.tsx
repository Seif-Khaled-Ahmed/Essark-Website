import { useAuth } from '../../contexts/AuthContext';
import styles from '../../styles/Sidebar.module.css';

interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
}

function Sidebar({ activePage, onPageChange }: SidebarProps) {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  return (
    <aside className={styles.sidebar}>
      {currentUser.type === 'user' ? (
        <nav>
          <h3 className={styles.sidebarTitle}>Navigation</h3>
          <ul className={styles.navMenu}>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'marketplace' ? styles.active : ''}`}
                onClick={() => onPageChange('marketplace')}
              >
                Marketplace
              </button>
            </li>
            <li className={styles.navItem}>
              {/* <button 
                className={`${styles.navLink} ${activePage === 'myOrders' ? styles.active : ''}`}
                onClick={() => onPageChange('myOrders')}
              >
                My Orders
              </button> */}
            </li>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'mySeats' ? styles.active : ''}`}
                onClick={() => onPageChange('mySeats')}
              >
                My Seats
              </button>
            </li>
          </ul>
        </nav>
      ) : (
        <nav>
          <h3 className={styles.sidebarTitle}>Admin Dashboard</h3>
          <ul className={styles.navMenu}>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'dashboard' ? styles.active : ''}`}
                onClick={() => onPageChange('dashboard')}
              >
                Dashboard
              </button>
            </li>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'pendingApprovals' ? styles.active : ''}`}
                onClick={() => onPageChange('pendingApprovals')}
              >
                Pending Approvals
              </button>
            </li>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'seatManagement' ? styles.active : ''}`}
                onClick={() => onPageChange('seatManagement')}
              >
                Seat Management
              </button>
            </li>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'userManagement' ? styles.active : ''}`}
                onClick={() => onPageChange('userManagement')}
              >
                User Management
              </button>
            </li>
            <li className={styles.navItem}>
              <button 
                className={`${styles.navLink} ${activePage === 'orderHistory' ? styles.active : ''}`}
                onClick={() => onPageChange('orderHistory')}
              >
                Order History
              </button>
            </li>
          </ul>
        </nav>
      )}
    </aside>
  );
}

export default Sidebar;