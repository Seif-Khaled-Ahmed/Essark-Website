import { useData } from '../../contexts/DataContext';
import { useOrders } from '../../hooks/useOrders';
import pageStyles from '../../styles/Page.module.css';
import tableStyles from '../../styles/DataTable.module.css';

function PendingApprovals() {
  const { pendingOrders } = useData();
  const { approveOrder, rejectOrder } = useOrders();

  const handleApprove = (orderId: string) => {
    const notes = prompt('Enter admin notes (optional):');
    approveOrder(orderId, notes || '');
  };

  const handleReject = (orderId: string) => {
    const notes = prompt('Enter rejection reason:');
    if (notes) {
      rejectOrder(orderId, notes);
    }
  };

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>Pending Approvals</h1>
        <p className={pageStyles.pageSubtitle}>Review and approve seat purchase orders</p>
      </div>

      <div className={pageStyles.sectionCard}>
        <table className={tableStyles.dataTable}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User</th>
              <th>Email</th>
              <th>Seat ID</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingOrders.map(order => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.userName}</td>
                <td>{order.userEmail}</td>
                <td>{order.seatId}</td>
                <td>{new Date(order.date).toLocaleDateString()}</td>
                <td>
                  <div className={tableStyles.actionButtons}>
                    <button 
                      className="btn btn-success btn-sm"
                      onClick={() => handleApprove(order.id)}
                    >
                      Approve
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleReject(order.id)}
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PendingApprovals;