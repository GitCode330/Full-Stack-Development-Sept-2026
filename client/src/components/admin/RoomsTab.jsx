import { useEffect, useState, useCallback } from 'react';
import api from '../../api/client';
import RoomFormModal from './RoomFormModal';

export default function RoomsTab() {
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, kind = 'success') => {
    setToast({ message, kind });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomsRes, typesRes] = await Promise.all([
        api.get('/api/rooms'),
        api.get('/api/roomtypes'),
      ]);
      setRooms(roomsRes.data.rooms);
      setRoomTypes(typesRes.data.roomTypes);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleCreate = () => {
    setEditingRoom(null);
    setShowForm(true);
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setShowForm(true);
  };

  const handleDelete = async (room) => {
    if (!window.confirm(`Delete Room ${room.roomNumber}? This cannot be undone.`)) return;
    try {
      await api.delete(`/api/rooms/${room._id}`);
      showToast(`Room ${room.roomNumber} deleted`);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  const handleSubmit = async (payload) => {
    if (editingRoom) {
      await api.put(`/api/rooms/${editingRoom._id}`, payload);
      showToast(`Room ${payload.roomNumber} updated`);
    } else {
      await api.post('/api/rooms', payload);
      showToast(`Room ${payload.roomNumber} created`);
    }
    setShowForm(false);
    fetchAll();
  };

  if (loading) return <p>Loading rooms...</p>;
  if (error) return <p style={{ color: '#c00' }}>{error}</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Rooms ({rooms.length})</h2>
        <button onClick={handleCreate} style={styles.createBtn}>+ Create Room</button>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Number</th>
            <th style={styles.th}>Type</th>
            <th style={styles.th}>Floor</th>
            <th style={styles.th}>Price</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room._id} style={styles.tr}>
              <td style={styles.td}><strong>{room.roomNumber}</strong></td>
              <td style={styles.td}>{room.roomType?.name || '—'}</td>
              <td style={styles.td}>{room.floor}</td>
              <td style={styles.td}>
                ${room.priceOverride ?? room.roomType?.basePrice ?? 0}
                {room.priceOverride != null && <span style={styles.override}>(override)</span>}
              </td>
              <td style={styles.td}>
                <span style={statusBadge(room.status)}>{room.status}</span>
              </td>
              <td style={styles.td}>
                <button onClick={() => handleEdit(room)} style={styles.actionBtn}>Edit</button>
                <button onClick={() => handleDelete(room)} style={styles.deleteBtn}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showForm && (
        <RoomFormModal
          existingRoom={editingRoom}
          roomTypes={roomTypes}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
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

function statusBadge(status) {
  const map = {
    available: { background: '#d4edda', color: '#155724' },
    occupied: { background: '#fff3cd', color: '#856404' },
    maintenance: { background: '#f8d7da', color: '#721c24' },
  };
  return {
    ...map[status],
    padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 'bold',
  };
}

const styles = {
  table: { width: '100%', borderCollapse: 'collapse', background: 'white',
           border: '1px solid #ddd', borderRadius: 8, overflow: 'hidden' },
  th: { textAlign: 'left', padding: 12, background: '#f5f7fa',
        borderBottom: '1px solid #ddd', fontSize: 13, color: '#555' },
  td: { padding: 12, borderBottom: '1px solid #eee', fontSize: 14 },
  tr: { verticalAlign: 'middle' },
  createBtn: { padding: '8px 16px', background: '#0a66c2', color: 'white',
               border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' },
  actionBtn: { padding: '4px 12px', background: '#0a66c2', color: 'white',
               border: 'none', borderRadius: 4, cursor: 'pointer', marginRight: 6, fontSize: 13 },
  deleteBtn: { padding: '4px 12px', background: '#e05c5c', color: 'white',
               border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 },
  override: { color: '#888', fontSize: 11, marginLeft: 4 },
  toast: { position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
           color: 'white', padding: '12px 20px', borderRadius: 6,
           boxShadow: '0 4px 12px rgba(0,0,0,0.2)', zIndex: 2000 },
};