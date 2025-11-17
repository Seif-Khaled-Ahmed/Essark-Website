import type { Seat } from '../../types';
import styles from '../../styles/SeatCard.module.css';

interface SeatCardProps {
  seat: Seat;
  onAction?: (seatId: string) => void;
  actionLabel?: string;
  showListedBy?: boolean;
}

function SeatCard({ seat, onAction, actionLabel, showListedBy }: SeatCardProps) {
  return (
    <div className={`${styles.seatCard} ${styles[seat.status]}`}>
      <div className={styles.seatId}>{seat.id}</div>
      <div className={styles.seatStatus}>{seat.status}</div>
      {seat.description && (
        <div className={styles.seatDescription}>{seat.description}</div>
      )}
      {showListedBy && seat.listedBy && (
        <div className={styles.seatListedBy}>Listed by: {seat.listedBy}</div>
      )}
      {onAction && actionLabel && (
        <button 
          className="btn btn-primary"
          onClick={() => onAction(seat.id)}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default SeatCard;