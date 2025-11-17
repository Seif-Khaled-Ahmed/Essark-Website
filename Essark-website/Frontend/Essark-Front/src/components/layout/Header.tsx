import { useAuth } from '../../contexts/AuthContext';
import styles from '../../styles/Header.module.css';

function Header() {
  const { currentUser, logout } = useAuth();

  if (!currentUser) return null;

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.logo}>ESSARK</div>
        <div className={styles.headerInfo}>
          <div className={styles.userDisplay}>
            <span className={styles.userName}>{currentUser.name}</span>
            <span className={styles.userEmail}>{currentUser.email}</span>
          </div>
          {currentUser.type === 'admin' && (
            <span className={styles.adminIndicator}>ADMIN</span>
          )}
          <button className={styles.logoutBtn} onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;