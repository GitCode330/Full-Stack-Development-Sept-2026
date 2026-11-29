import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>🏨 Hotel Booking</Link>
      <div style={styles.links}>
        <NavLink to="/" style={navLinkStyle}>Home</NavLink>
        {user && user.role !== 'admin' && (
        <NavLink to="/my-bookings" style={navLinkStyle}>My Bookings</NavLink>
        )}
        {user?.role === 'admin' && (
          <NavLink to="/admin" style={navLinkStyle}>Admin</NavLink>
        )}
        {user ? (
          <>
            <span style={styles.userInfo}>
              {user.name} <small>({user.role})</small>
            </span>
            <button onClick={handleLogout} style={styles.button}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login" style={navLinkStyle}>Login</NavLink>
            <NavLink to="/register" style={navLinkStyle}>Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 24px', background: '#0a2540', color: 'white',
  },
  brand: { color: 'white', textDecoration: 'none', fontWeight: 'bold', fontSize: '18px' },
  links: { display: 'flex', gap: '16px', alignItems: 'center' },
  userInfo: { color: '#a0c4e0', fontSize: '14px' },
  button: {
    background: '#e05c5c', color: 'white', border: 'none',
    padding: '6px 12px', borderRadius: '4px', cursor: 'pointer',
  },
};

function navLinkStyle({ isActive }) {
  return {
    color: isActive ? '#ffd966' : 'white',
    textDecoration: 'none',
    fontWeight: isActive ? 'bold' : 'normal',
  };
}