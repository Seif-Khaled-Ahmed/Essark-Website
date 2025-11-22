import { useData } from '../../contexts/DataContext';
import { useSeats } from '../../hooks/useSeats';
import SeatCard from '../shared/SeatCard';
import pageStyles from '../../styles/Page.module.css';
import seatStyles from '../../styles/SeatCard.module.css';

function MySeats() {
  const { mySeats } = useData(); // Changed from ownedSeats
  const { listSeat } = useSeats();

  const handleListSeat = (seatCode: string) => {
    const description = prompt('Enter listing description:');
    if (description) {
      listSeat(seatCode, description);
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
          <span className={pageStyles.sectionCount}>{mySeats.length} seats</span>
        </div>
        <div className={seatStyles.seatsGrid}>
          {mySeats.length > 0 ? (
            mySeats.map(seat => (
              <SeatCard
                key={seat.seat_code}
                seat={seat}
                onAction={seat.availability === 'sold' ? handleListSeat : undefined}
                actionLabel={seat.availability === 'sold' ? 'List for Sale' : undefined}
              />
            ))
          ) : (
            <p>You don't own any seats yet. Visit the marketplace to purchase seats!</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default MySeats;