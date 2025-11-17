import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import SearchControls from '../shared/SearchControls';
import pageStyles from '../../styles/Page.module.css';
import tableStyles from '../../styles/DataTable.module.css';

function SeatManagement() {
  const { allSeats } = useData();
  const [searchValue, setSearchValue] = useState('');
  const [filterValue, setFilterValue] = useState('');

  const filteredSeats = () => {
    let seats = [...allSeats];
    
    if (searchValue) {
      seats = seats.filter(seat => 
        seat.id.toLowerCase().includes(searchValue.toLowerCase())
      );
    }
    
    if (filterValue) {
      seats = seats.filter(seat => seat.status === filterValue);
    }
    
    return seats;
  };

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.pageHeader}>
        <h1 className={pageStyles.pageTitle}>Seat Management</h1>
        <p className={pageStyles.pageSubtitle}>Manage all seats in the system</p>
      </div>

      <SearchControls
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filterValue={filterValue}
        onFilterChange={setFilterValue}
        filterOptions={[
          { value: '', label: 'All Status' },
          { value: 'available', label: 'Available' },
          { value: 'pending', label: 'Pending' },
          { value: 'sold', label: 'Sold' },
          { value: 'listed', label: 'Listed' }
        ]}
        searchPlaceholder="Search seats..."
      />

      <div className={pageStyles.sectionCard}>
        <table className={tableStyles.dataTable}>
          <thead>
            <tr>
              <th>Seat ID</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Listed By</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSeats().map(seat => (
              <tr key={seat.id}>
                <td>{seat.id}</td>
                <td>
                  <span className={`status-badge status-${seat.status}`}>
                    {seat.status}
                  </span>
                </td>
                <td>{seat.owner || '-'}</td>
                <td>{seat.listedBy || '-'}</td>
                <td>{seat.description || '-'}</td>
                <td>
                  <button className="btn btn-secondary btn-sm">
                    Edit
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

export default SeatManagement;