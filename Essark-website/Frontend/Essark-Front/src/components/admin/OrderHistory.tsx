import { useData } from '../../contexts/DataContext';
import pageStyles from '../../styles/Page.module.css';
import tableStyles from '../../styles/DataTable.module.css';

function OrderHistory() {
  const { allOrders } = useData();

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>Order History</h1>
        <p className={pageStyles.pageSubtitle}>Complete order history</p>
      </div>

      <div className={pageStyles.sectionCard}>
        <table className={tableStyles.dataTable}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User</th>
              <th>Seat ID</th>
              <th>Date</th>
              <th>Status</th>
              <th>Admin Notes</th>
            </tr>
          </thead>
          <tbody>
            {allOrders.map(order => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.userName}</td>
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

export default OrderHistory;