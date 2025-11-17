import { useData } from '../../contexts/DataContext';
import pageStyles from '../../styles/Page.module.css';
import tableStyles from '../../styles/DataTable.module.css';

function UserManagement() {
  const { allUsers, ownedSeats, allOrders } = useData();

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>User Management</h1>
        <p className={pageStyles.pageSubtitle}>Manage registered users</p>
      </div>

      <div className={pageStyles.sectionCard}>
        <table className={tableStyles.dataTable}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Seats Owned</th>
              <th>Total Orders</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {allUsers.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone || '-'}</td>
                <td>{ownedSeats.filter(s => s.owner === user.email).length}</td>
                <td>{allOrders.filter(o => o.userId === user.id).length}</td>
                <td>
                  <button className="btn btn-secondary btn-sm">
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserManagement;