import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useSeats } from '../../hooks/useSeats';
import SeatCard from '../shared/SeatCard';
import SearchControls from '../shared/SearchControls';
import pageStyles from '../../styles/Page.module.css';
import seatStyles from '../../styles/SeatCard.module.css';

function Marketplace() {
  const { availableSeats } = useData();  // Only available seats now
  const { purchaseSeat } = useSeats();
  const [searchValue, setSearchValue] = useState('');
  const [filterValue, setFilterValue] = useState('');

  const filteredSeats = () => {
    let seats = availableSeats;  // Use availableSeats
    
    if (searchValue) {
      seats = seats.filter(seat => 
        seat.seat_code?.toLowerCase().includes(searchValue.toLowerCase()) ||
        seat.institution?.toLowerCase().includes(searchValue.toLowerCase()) ||
        seat.program?.toLowerCase().includes(searchValue.toLowerCase())
      );
    }
    
    if (filterValue === 'essark') {
      seats = seats.filter(seat => seat.owner === 'essark');
    } else if (filterValue === 'user') {
      seats = seats.filter(seat => seat.owner !== 'essark');
    }
    
    return seats;
  };

  const essarkSeats = filteredSeats().filter(s => s.owner === 'essark');
  const userSeats = filteredSeats().filter(s => s.owner !== 'essark');

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>Marketplace</h1>
        <p className={pageStyles.pageSubtitle}>Browse and purchase educational seats</p>
      </div>

      <SearchControls
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filterValue={filterValue}
        onFilterChange={setFilterValue}
        filterOptions={[
          { value: '', label: 'All Categories' },
          { value: 'essark', label: 'Direct from Platform' },
          { value: 'user', label: 'For Sale by Users' }
        ]}
        searchPlaceholder="Search by Seat ID, Institution, or Program..."
      />

      <div className={pageStyles.sectionCard}>
        <div className={pageStyles.sectionHeader}>
          <h2 className={pageStyles.sectionTitle}>Seats from Platform</h2>
          <span className={pageStyles.sectionCount}>{essarkSeats.length} available</span>
        </div>
        <div className={seatStyles.seatsGrid}>
          {essarkSeats.length > 0 ? (
            essarkSeats.map(seat => (
              <SeatCard
                key={seat.seat_code}
                seat={seat}
                onAction={purchaseSeat}
                actionLabel="Purchase"
              />
            ))
          ) : (
            <p>No seats available from platform</p>
          )}
        </div>
      </div>

      <div className={pageStyles.sectionCard}>
        <div className={pageStyles.sectionHeader}>
          <h2 className={pageStyles.sectionTitle}>Seats for Sale by Users</h2>
          <span className={pageStyles.sectionCount}>{userSeats.length} available</span>
        </div>
        <div className={seatStyles.seatsGrid}>
          {userSeats.length > 0 ? (
            userSeats.map(seat => (
              <SeatCard
                key={seat.seat_code}
                seat={seat}
                onAction={purchaseSeat}
                actionLabel="Purchase"
                showListedBy
              />
            ))
          ) : (
            <p>No seats listed by users</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Marketplace;