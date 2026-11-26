import { useEffect, useState } from 'react';
import api from '../api/client';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/bookings/me');
      setBookings(data.bookings);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.delete(`/api/bookings/${id}`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel');
    }
  };

  if (loading) return <div style={{ padding: 24 }}>Loading...</div>;
  if (error) return <div style={{ padding: 24, color: '#c00' }}>{error}</div>;

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1>My Bookings</h1>
      {bookings.length === 0 && <p>You have no bookings yet.</p>}
      {bookings.map((b) => (
        <div key={b._id} style={styles.card}>
          <div>
            <h3 style={{ margin: 0 }}>
              Room {b.room?.roomNumber} — {b.room?.roomType?.name}
            </h3>
            <p style={styles.line}>
              {new Date(b.checkInDate).toLocaleDateString()} → {new Date(b.checkOutDate).toLocaleDateString()}
              {' · '}{b.guests} guest{b.guests > 1 ? 's' : ''}
            </p>
            <p style={styles.line}>
              <strong>Total:</strong> ${b.totalPrice} · <strong>Status:</strong>{' '}
              <span style={statusStyle(b.status)}>{b.status}</span>
            </p>
          </div>
          {(b.status === 'confirmed') && (
            <button onClick={() => handleCancel(b._id)} style={styles.cancelBtn}>
              Cancel Booking
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function statusStyle(status) {
  const map = {
    confirmed: { color: 'green', fontWeight: 'bold' },
    checked_in: { color: '#0a66c2', fontWeight: 'bold' },
    checked_out: { color: '#666' },
    cancelled: { color: '#c00' },
  };
  return map[status] || {};
}

const styles = {
  card: {
    background: 'white', border: '1px solid #ddd', borderRadius: 8,
    padding: 16, marginBottom: 12,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16,
  },
  line: { color: '#555', margin: '4px 0', fontSize: 14 },
  cancelBtn: {
    background: '#e05c5c', color: 'white', border: 'none',
    padding: '8px 16px', borderRadius: 4, cursor: 'pointer', flexShrink: 0,
  },
};