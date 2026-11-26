import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <div style={{ padding: 20, maxWidth: 900, margin: '0 auto' }}>
      <h1>Welcome{user ? `, ${user.name}` : ''}!</h1>
      <p>Room search and booking will appear here in Phase 3B.</p>
      {!user && <p>Please <a href="/login">log in</a> or <a href="/register">register</a> to book a room.</p>}
    </div>
  );
}