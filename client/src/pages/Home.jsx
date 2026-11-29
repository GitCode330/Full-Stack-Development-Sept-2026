import { useEffect, useState, useCallback, useRef } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useAvailabilityUpdates } from '../hooks/useSocket';
import RoomFilters from '../components/RoomFilters';
import RoomCard from '../components/RoomCard';
import BookingModal from '../components/BookingModal';

const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

export default function Home() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ checkIn: today, checkOut: tomorrow, type: '' });
  const [bookingRoom, setBookingRoom] = useState(null);
  const [toast, setToast] = useState(null);
  const debounceRef = useRef(null);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filters.checkIn && filters.checkOut) {
        params.set('checkIn', filters.checkIn);
        params.set('checkOut', filters.checkOut);
      }
      const { data } = await api.get(`/api/rooms?${params.toString()}`);
      setRooms(data.rooms);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, [filters.checkIn, filters.checkOut]);

  // Debounced fetch when date filters change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchRooms(), 400);
    return () => clearTimeout(debounceRef.current);
  }, [fetchRooms]);

  // Real-time: refetch when someone books/cancels (only if it affects our date range)
  useAvailabilityUpdates(useCallback((event) => {
    const evIn = new Date(event.checkInDate);
    const evOut = new Date(event.checkOutDate);
    const curIn = new Date(filters.checkIn);
    const curOut = new Date(filters.checkOut);
    const overlaps = evIn < curOut && evOut > curIn;
    if (overlaps) {
      fetchRooms();
      showToast(`Room ${event.roomNumber || ''} availability changed — refreshing`, 'info');
    }
  }, [filters.checkIn, filters.checkOut, fetchRooms]));

  const showToast = (message, kind = 'success') => {
    setToast({ message, kind });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBook = (room) => {
    if (!user) {
      showToast('Please log in to book a room', 'error');
      return;
    }
    setBookingRoom(room);
  };

  const handleConfirmBooking = async ({ guests, notes }) => {
    const payload = {
      roomId: bookingRoom._id,
      checkInDate: filters.checkIn,
      checkOutDate: filters.checkOut,
      guests,
      notes,
    };
    const { data } = await api.post('/api/bookings', payload);
    setBookingRoom(null);
    showToast(`Booked! Total: $${data.booking.totalPrice}`, 'success');
    fetchRooms();   // refresh list
  };

  const handleReset = () => {
    setFilters({ checkIn: today, checkOut: tomorrow, type: '' });
  };

  // Client-side type filter
  const visibleRooms = filters.type
    ? rooms.filter((r) => r.roomType?.name === filters.type)
    : rooms;

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <h1>Find Your Room</h1>
      <RoomFilters filters={filters} onChange={setFilters} onReset={handleReset} />

      {loading && <p>Loading rooms...</p>}
      {error && <p style={{ color: '#c00' }}>{error}</p>}
      {!loading && visibleRooms.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
          <p>No rooms available for these dates.</p>
          <button onClick={handleReset} style={{ marginTop: 8 }}>Reset filters</button>
        </div>
      )}

      <div style={{ marginTop: 24, marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>
          Available Rooms
          {!loading && visibleRooms.length > 0 && (
            <span style={{ color: '#666', fontSize: 14, fontWeight: 'normal', marginLeft: 8 }}>
              ({visibleRooms.length} found)
            </span>
          )}
        </h2>
        {filters.checkIn && filters.checkOut && (
          <p style={{ color: '#666', fontSize: 13, margin: '4px 0 0' }}>
           Available for {new Date(filters.checkIn).toLocaleDateString()} → {new Date(filters.checkOut).toLocaleDateString()}
         </p>
        )}
      </div>

      <div style={styles.grid}>
        {visibleRooms.map((room) => (
          <RoomCard key={room._id} room={room} onBook={handleBook} />
        ))}
      </div>

      {bookingRoom && (
        <BookingModal
          room={bookingRoom}
          onClose={() => setBookingRoom(null)}
          onConfirm={handleConfirmBooking}
        />
      )}

      {toast && (
        <div style={{ ...styles.toast, background: toast.kind === 'error' ? '#c00' : '#0a2540' }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 16,
  },
  toast: {
    position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
    color: 'white', padding: '12px 20px', borderRadius: 6,
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)', zIndex: 2000,
  },
};