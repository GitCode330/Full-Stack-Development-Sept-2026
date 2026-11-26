import { useEffect, useState } from 'react';
import api from '../../api/client';

const STATUSES = ['confirmed', 'checked_in', 'checked_out', 'cancelled'];

export default function BookingsTab() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, kind = 'success') => {
    setToast({ message, kind });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/api/bookings${params}`);
      setBookings(data.bookings);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, [filter]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await api.patch(`/api/bookings/${bookingId}/status`, { status: newStatus });
      showToast(`Booking status updated to ${newStatus}`);
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.error || 'Update failed', 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>All Bookings ({bookings.length})</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={styles.select}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: '#c00' }}>{error}</p>}

      {!loading && bookings.length === 0 && <p>No bookings found.</p>}

      {!loading && bookings.length > 0 && (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Guest</th>
              <th style={styles.th}>Room</th>
              <th style={styles.th}>Dates</th>
              <th style={styles.th}>Total</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id} style={styles.tr}>
                <td style={styles.td}>{b.user?.name}<br /><small style={{ color: '#888' }}>{b.user?.email}</small></td>
                <td style={styles.td}>Room {b.room?.roomNumber}<br /><small style={{ color: '#888' }}>{b.room?.roomType?.name}</small></td>
                <td style={styles.td}>
                  {new Date(b.checkInDate).toLocaleDateString()} → {new Date(b.checkOutDate).toLocaleDateString()}
                </td>
                <td style={styles.td}>${b.totalPrice}</td>
                <td style={styles.td}><span style={statusBadge(b.status)}>{b.status}</span></td>
                <td style={styles.td}>
                  <select
                    value={b.status}
                    onChange={(e) => handleStatusChange(b._id, e.target.value)}
                    disabled={b.status === 'checked_out' || b.status === 'cancelled'}
                    style={styles.select}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {toast && (
        <div style={{ ...styles.toast, background: toast.kind === 'error' ? '#c00' : '#0a2540' }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

function statusBadge(status) {
  const map = {
    confirmed: { background: '#d4edda', color: '#155724' },
    checked_in: { background: '#cce5ff', color: '#004085' },
    checked_out: { background: '#e2e3e5', color: '#383d41' },
    cancelled: { background: '#f8d7da', color: '#721c24' },
  };
  return { ...map[status], padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 'bold' };
}

const styles = {
  table: { width: '100%', borderCollapse: 'collapse', background: 'white',
           border: '1px solid #ddd', borderRadius: 8, overflow: 'hidden' },
  th: { textAlign: 'left', padding: 12, background: '#f5f7fa', borderBottom: '1px solid #ddd',
        fontSize: 13, color: '#555' },
  td: { padding: 12, borderBottom: '1px solid #eee', fontSize: 14 },
  tr: { verticalAlign: 'middle' },
  select: { padding: 6, fontSize: 13, border: '1px solid #ccc', borderRadius: 4 },
  toast: { position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
           color: 'white', padding: '12px 20px', borderRadius: 6,
           boxShadow: '0 4px 12px rgba(0,0,0,0.2)', zIndex: 2000 },
};