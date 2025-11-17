import { useData } from '../../contexts/DataContext';
import pageStyles from '../../styles/Page.module.css';
import tableStyles from '../../styles/DataTable.module.css';

function MyOrders() {
  const { myOrders } = useData();

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>My Orders</h1>
        <p className={pageStyles.pageSubtitle}>Track your seat purchase orders</p>
      </div>

      <div className={pageStyles.sectionCard}>
        <table className={tableStyles.dataTable}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Seat ID</th>
              <th>Date</th>
              <th>Status</th>
              <th>Admin Notes</th>
            </tr>
          </thead>
          <tbody>
            {myOrders.map(order => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.seatId}</td>
                <td>{new Date(order.date).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge status-${order.status}`}>
                    {order.status}
                  </span>
                </td>
                <td>{order.adminNotes || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MyOrders;