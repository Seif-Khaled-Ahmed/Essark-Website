import styles from '../../styles/SearchControls.module.css';

interface SearchControlsProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  filterValue: string;
  onFilterChange: (value: string) => void;
  filterOptions: { value: string; label: string }[];
  searchPlaceholder?: string;
}

function SearchControls({
  searchValue,
  onSearchChange,
  filterValue,
  onFilterChange,
  filterOptions,
  searchPlaceholder = "Search..."
}: SearchControlsProps) {
  return (
    <div className={styles.searchControls}>
      <input 
        type="text" 
        className={styles.searchInput}
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select 
        className={styles.filterSelect}
        value={filterValue}
        onChange={(e) => onFilterChange(e.target.value)}
      >
        {filterOptions.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SearchControls;