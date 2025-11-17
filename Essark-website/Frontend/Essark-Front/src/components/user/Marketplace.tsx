import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useSeats } from '../../hooks/useSeats';
import SeatCard from '../shared/SeatCard';
import SearchControls from '../shared/SearchControls';
import pageStyles from '../../styles/Page.module.css';
import seatStyles from '../../styles/SeatCard.module.css';

function Marketplace() {
  const { emptySeats, listedSeats } = useData();
  const { purchaseSeat } = useSeats();
  const [searchValue, setSearchValue] = useState('');
  const [filterValue, setFilterValue] = useState('');

  const filteredSeats = () => {
    let seats = [...emptySeats, ...listedSeats];
    
    if (searchValue) {
      seats = seats.filter(seat => 
        seat.id.toLowerCase().includes(searchValue.toLowerCase())
      );
    }
    
    if (filterValue === 'available') {
      seats = seats.filter(seat => seat.status === 'available');
    } else if (filterValue === 'listed') {
      seats = seats.filter(seat => seat.status === 'listed');
    }
    
    return seats;
  };

  const emptySeatsFiltered = filteredSeats().filter(s => s.status === 'available');
  const listedSeatsFiltered = filteredSeats().filter(s => s.status === 'listed');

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
          { value: 'available', label: 'Empty Seats' },
          { value: 'listed', label: 'For Sale by Users' }
        ]}
        searchPlaceholder="Search by Seat ID..."
      />

      <div className={pageStyles.sectionCard}>
        <div className={pageStyles.sectionHeader}>
          <h2 className={pageStyles.sectionTitle}>Empty Seats (Direct from Platform)</h2>
          <span className={pageStyles.sectionCount}>{emptySeatsFiltered.length} available</span>
        </div>
        <div className={seatStyles.seatsGrid}>
          {emptySeatsFiltered.map(seat => (
            <SeatCard
              key={seat.id}
              seat={seat}
              onAction={purchaseSeat}
              actionLabel="Purchase"
            />
          ))}
        </div>
      </div>

      <div className={pageStyles.sectionCard}>
        <div className={pageStyles.sectionHeader}>
          <h2 className={pageStyles.sectionTitle}>Seats for Sale by Users</h2>
          <span className={pageStyles.sectionCount}>{listedSeatsFiltered.length} available</span>
        </div>
        <div className={seatStyles.seatsGrid}>
          {listedSeatsFiltered.map(seat => (
            <SeatCard
              key={seat.id}
              seat={seat}
              onAction={purchaseSeat}
              actionLabel="Purchase"
              showListedBy
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Marketplace;