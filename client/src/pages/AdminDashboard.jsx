import { useState } from 'react';
import RoomsTab from '../components/admin/RoomsTab';
import BookingsTab from '../components/admin/BookingsTab';
import RoomTypesTab from '../components/admin/RoomTypesTab';

export default function AdminDashboard() {
  const [tab, setTab] = useState('rooms');

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <h1>Admin Dashboard</h1>

      <div style={styles.tabs}>
        <TabButton active={tab === 'rooms'} onClick={() => setTab('rooms')}>Rooms</TabButton>
        <TabButton active={tab === 'bookings'} onClick={() => setTab('bookings')}>Bookings</TabButton>
        <TabButton active={tab === 'roomtypes'} onClick={() => setTab('roomtypes')}>Room Types</TabButton>
      </div>

      <div style={{ marginTop: 20 }}>
        {tab === 'rooms' && <RoomsTab />}
        {tab === 'bookings' && <BookingsTab />}
        {tab === 'roomtypes' && <RoomTypesTab />}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={active ? styles.tabActive : styles.tab}>
      {children}
    </button>
  );
}

const styles = {
  tabs: { display: 'flex', gap: 4, borderBottom: '2px solid #ddd' },
  tab: {
    padding: '10px 20px', border: 'none', background: 'transparent',
    cursor: 'pointer', fontSize: 15, color: '#555',
    borderBottom: '3px solid transparent',
  },
  tabActive: {
    padding: '10px 20px', border: 'none', background: 'transparent',
    cursor: 'pointer', fontSize: 15, color: '#0a66c2', fontWeight: 'bold',
    borderBottom: '3px solid #0a66c2',
  },
};