import { useAuth } from '../context/AuthContext';

export default function MyBookings() {
  const { user } = useAuth();
  return (
    <div style={{ padding: 20, maxWidth: 900, margin: '0 auto' }}>
      <h1>My Bookings</h1>
      <p>Hi {user.name}. Your bookings will appear here in Phase 3B.</p>
    </div>
  );
}