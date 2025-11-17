import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import StatCard from '../shared/StatCard';
import pageStyles from '../../styles/Page.module.css';

function Dashboard() {
  const { allSeats, activities, loadAllData } = useData();
  const { currentUser } = useAuth();

  const stats = {
    available: allSeats.filter(s => s.status === 'available').length,
    pending: allSeats.filter(s => s.status === 'pending').length,
    sold: allSeats.filter(s => s.status === 'sold').length
  };

  const handleExportAllData = async () => {
    try {
      const response = await fetch('/api/admin/export', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `essark-data-export-${new Date().toISOString()}.json`;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const handleResetPendingSeats = async () => {
    if (!window.confirm('Are you sure you want to clear all pending seats?')) return;
    
    try {
      const response = await fetch('/api/admin/reset-pending', {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok && currentUser) {
        await loadAllData(currentUser);
      }
    } catch (error) {
      console.error('Error resetting pending seats:', error);
    }
  };

  const handleResetAllData = async () => {
    if (!window.confirm('Are you sure you want to reset the entire system? This cannot be undone!')) return;
    
    try {
      const response = await fetch('/api/admin/reset-all', {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok && currentUser) {
        await loadAllData(currentUser);
      }
    } catch (error) {
      console.error('Error resetting system:', error);
    }
  };

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>Admin Dashboard</h1>
        <p className={pageStyles.pageSubtitle}>System overview and management</p>
      </div>

      <div className={pageStyles.statsGrid}>
        <StatCard label="Total Seats" value="2,000" />
        <StatCard label="Available" value={stats.available} />
        <StatCard label="Pending" value={stats.pending} />
        <StatCard label="Sold" value={stats.sold} />
      </div>

      <div className={pageStyles.adminControls}>
        <h4>Quick Actions</h4>
        <div className={pageStyles.controlButtons}>
          <button className="btn btn-primary" onClick={handleExportAllData}>
            Export All Data
          </button>
          <button className="btn btn-warning" onClick={handleResetPendingSeats}>
            Clear Pending Seats
          </button>
          <button className="btn btn-danger" onClick={handleResetAllData}>
            Reset System
          </button>
        </div>
      </div>

      <div className={pageStyles.sectionCard}>
        <div className={pageStyles.sectionHeader}>
          <h2 className={pageStyles.sectionTitle}>Recent Activity</h2>
        </div>
        <div>
          {activities.slice(0, 10).map((activity, index) => (
            <div key={index} className={pageStyles.activityItem}>
              <span className={pageStyles.activityUser}>{activity.user}</span>
              <span className={pageStyles.activityAction}>{activity.action}</span>
              <span className={pageStyles.activityTime}>
                {new Date(activity.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;