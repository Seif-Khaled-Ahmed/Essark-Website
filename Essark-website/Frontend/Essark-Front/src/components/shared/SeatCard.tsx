import { useState } from 'react';
import type { Seat } from '../../types';
import styles from '../../styles/SeatCard.module.css';

interface SeatCardProps {
  seat: Seat;
  onAction?: (seatCode: string) => void;
  actionLabel?: string;
  showListedBy?: boolean;
}

function SeatCard({ seat, onAction, actionLabel, showListedBy }: SeatCardProps) {
  const [showPurchasePopup, setShowPurchasePopup] = useState(false);
  const [showSellPopup, setShowSellPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sellPrice, setSellPrice] = useState('');

  const handlePurchase = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`http://localhost:5000/api/seats/${seat.seat_code}/purchase`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to purchase seat');
        setIsLoading(false);
        return;
      }

      // Success - show message and reload
      alert(data.message || `Seat ${seat.seat_code} purchased successfully!`);
      setShowPurchasePopup(false);
      window.location.reload();
    } catch (err) {
      setError('An error occurred during purchase');
      console.error('Purchase error:', err);
      setIsLoading(false);
    }
  };

  const handleSell = async () => {
    if (!sellPrice || parseFloat(sellPrice) <= 0) {
      setError('Please enter a valid price');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`http://localhost:5000/api/seats/${seat.seat_code}/sell`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price: parseFloat(sellPrice)
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to sell seat');
        setIsLoading(false);
        return;
      }

      // Success - show message and reload
      alert(data.message || `Seat ${seat.seat_code} listed for sale at EGP ${sellPrice}!`);
      setShowSellPopup(false);
      window.location.reload();
    } catch (err) {
      setError('An error occurred while selling seat');
      console.error('Sell error:', err);
      setIsLoading(false);
    }
  };

  const handleButtonClick = () => {
    if (actionLabel === 'Purchase') {
      setShowPurchasePopup(true);
    } else if (actionLabel === 'List for Sale') {
      setShowSellPopup(true);
    } else if (onAction) {
      onAction(seat.seat_code);
    }
  };

  return (
    <>
      <div className={`${styles.seatCard} ${styles[seat.availability]}`}>
        <div className={styles.seatId}>{seat.seat_code}</div>
        
        <div className={styles.seatInfo}>
          <div className={styles.owner}>Owner: {seat.owner}</div>
        </div>
        
        <div className={styles.seatPrice}>EGP {seat.price.toLocaleString()}</div>
        
        <div className={styles.seatStatus}>
          <span className={`status-badge status-${seat.availability}`}>
            {seat.availability}
          </span>
        </div>
        
        {showListedBy && seat.owner !== 'essark' && (
          <div className={styles.seatListedBy}>Listed by: {seat.owner}</div>
        )}
        
        {onAction && actionLabel && (
          <button 
            className="btn btn-primary"
            onClick={handleButtonClick}
          >
            {actionLabel}
          </button>
        )}
      </div>

      {/* Purchase Confirmation Popup */}
      {showPurchasePopup && (
        <div className={styles.popupOverlay} onClick={() => setShowPurchasePopup(false)}>
          <div className={styles.popupContent} onClick={(e) => e.stopPropagation()}>
            <h2>Confirm Purchase</h2>
            
            <div className={styles.popupDetails}>
              <p><strong>Seat Code:</strong> {seat.seat_code}</p>
              <p><strong>Owner:</strong> {seat.owner}</p>
              <p><strong>Price:</strong> EGP {seat.price.toLocaleString()}</p>
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}

            <div className={styles.popupActions}>
              <button 
                className="btn btn-primary"
                onClick={handlePurchase}
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : 'Confirm Purchase'}
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowPurchasePopup(false)}
                disabled={isLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sell Seat Popup */}
      {showSellPopup && (
        <div className={styles.popupOverlay} onClick={() => setShowSellPopup(false)}>
          <div className={styles.popupContent} onClick={(e) => e.stopPropagation()}>
            <h2>List Seat for Sale</h2>
            
            <div className={styles.popupDetails}>
              <p><strong>Seat Code:</strong> {seat.seat_code}</p>
              <p><strong>Owner:</strong> {seat.owner}</p>
              <p><strong>Original Price:</strong> EGP {seat.price.toLocaleString()}</p>
            </div>

            <div className={styles.priceInput}>
              <label htmlFor="sellPrice">Selling Price (EGP):</label>
              <input
                type="number"
                id="sellPrice"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="Enter selling price"
                min="0"
                step="100"
              />
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}

            <div className={styles.popupActions}>
              <button 
                className="btn btn-primary"
                onClick={handleSell}
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : 'List for Sale'}
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowSellPopup(false);
                  setSellPrice('');
                  setError('');
                }}
                disabled={isLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SeatCard;