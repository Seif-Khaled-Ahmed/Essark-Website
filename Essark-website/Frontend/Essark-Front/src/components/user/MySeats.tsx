import { useData } from '../../contexts/DataContext';
import { useSeats } from '../../hooks/useSeats';
import SeatCard from '../shared/SeatCard';
import pageStyles from '../../styles/Page.module.css';
import seatStyles from '../../styles/SeatCard.module.css';

function MySeats() {
  const { ownedSeats } = useData();
  const { listSeat } = useSeats();

  const handleListSeat = (seatId: string) => {
    const description = prompt('Enter listing description:');
    if (description) {
      listSeat(seatId, description);
    }
  };

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>My Seats</h1>
        <p className={pageStyles.pageSubtitle}>Manage your owned seats</p>
      </div>

      <div className={pageStyles.sectionCard}>
        <div className={pageStyles.sectionHeader}>
          <h2 className={pageStyles.sectionTitle}>Owned Seats</h2>
          <span className={pageStyles.sectionCount}>{ownedSeats.length} seats</span>
        </div>
        <div className={seatStyles.seatsGrid}>
          {ownedSeats.map(seat => (
            <SeatCard
              key={seat.id}
              seat={seat}
              onAction={seat.status !== 'listed' ? handleListSeat : undefined}
              actionLabel={seat.status !== 'listed' ? 'List for Sale' : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default MySeats;