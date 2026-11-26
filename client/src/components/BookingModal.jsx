import { useState } from 'react';

export default function BookingModal({ room, onClose, onConfirm }) {
  const [guests, setGuests] = useState(1);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const price = room.priceOverride ?? room.roomType?.basePrice ?? 0;
  const capacity = room.roomType?.capacity ?? 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onConfirm({ guests: Number(guests), notes });
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2>Book Room {room.roomNumber}</h2>
        <p style={styles.sub}>
          {room.roomType?.name} · ${price}/night · capacity {capacity}
        </p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Guests
            <input
              type="number" min={1} max={capacity} value={guests}
              onChange={(e) => setGuests(e.target.value)}
              style={styles.input}
            />
          </label>
          <label style={styles.label}>
            Notes (optional)
            <textarea
              value={notes} onChange={(e) => setNotes(e.target.value)}
              rows={2} style={styles.input}
            />
          </label>
          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.actions}>
            <button type="button" onClick={onClose} style={styles.cancel} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" style={styles.submit} disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
  },
  modal: {
    background: 'white', borderRadius: 8, padding: 24,
    width: '90%', maxWidth: 420, boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
  },
  sub: { color: '#666', marginBottom: 16 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  label: { display: 'flex', flexDirection: 'column', fontSize: 13, color: '#555', gap: 4 },
  input: { padding: 8, fontSize: 14, border: '1px solid #ccc', borderRadius: 4 },
  error: { color: '#c00', background: '#fee', padding: 8, borderRadius: 4, fontSize: 14 },
  actions: { display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 },
  cancel: { padding: '8px 16px', background: '#eee', border: '1px solid #ccc', borderRadius: 4, cursor: 'pointer' },
  submit: { padding: '8px 16px', background: '#0a66c2', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' },
};