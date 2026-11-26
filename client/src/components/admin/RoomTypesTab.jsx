import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function RoomTypesTab() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: 'Double', basePrice: 100, capacity: 2, amenities: '' });
  const [toast, setToast] = useState(null);

  const showToast = (message, kind = 'success') => {
    setToast({ message, kind });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/roomtypes');
      setTypes(data.roomTypes);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTypes(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        basePrice: Number(form.basePrice),
        capacity: Number(form.capacity),
        amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean),
      };
      await api.post('/api/roomtypes', payload);
      showToast(`Room type ${payload.name} created`);
      setShowForm(false);
      setForm({ name: 'Double', basePrice: 100, capacity: 2, amenities: '' });
      fetchTypes();
    } catch (err) {
      showToast(err.response?.data?.error || 'Create failed', 'error');
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: '#c00' }}>{error}</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Room Types ({types.length})</h2>
        <button onClick={() => setShowForm((v) => !v)} style={styles.createBtn}>
          {showForm ? 'Close' : '+ Create Room Type'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Name
            <select value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={styles.input}>
              <option>Single</option><option>Double</option><option>Twin</option>
              <option>Suite</option><option>Family</option>
            </select>
          </label>
          <label style={styles.label}>Base Price ($)
            <input type="number" min={1} value={form.basePrice}
                   onChange={(e) => setForm({ ...form, basePrice: e.target.value })} style={styles.input} />
          </label>
          <label style={styles.label}>Capacity
            <input type="number" min={1} max={10} value={form.capacity}
                   onChange={(e) => setForm({ ...form, capacity: e.target.value })} style={styles.input} />
          </label>
          <label style={styles.label}>Amenities (comma-separated)
            <input value={form.amenities}
                   onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                   placeholder="WiFi, TV, Minibar" style={styles.input} />
          </label>
          <button type="submit" style={styles.createBtn}>Create</button>
        </form>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Name</th>
            <th style={styles.th}>Base Price</th>
            <th style={styles.th}>Capacity</th>
            <th style={styles.th}>Amenities</th>
          </tr>
        </thead>
        <tbody>
          {types.map((t) => (
            <tr key={t._id} style={styles.tr}>
              <td style={styles.td}><strong>{t.name}</strong></td>
              <td style={styles.td}>${t.basePrice}</td>
              <td style={styles.td}>{t.capacity}</td>
              <td style={styles.td}>{(t.amenities || []).join(', ') || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {toast && (
        <div style={{ ...styles.toast, background: toast.kind === 'error' ? '#c00' : '#0a2540' }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

const styles = {
  table: { width: '100%', borderCollapse: 'collapse', background: 'white',
           border: '1px solid #ddd', borderRadius: 8, overflow: 'hidden', marginTop: 12 },
  th: { textAlign: 'left', padding: 12, background: '#f5f7fa', borderBottom: '1px solid #ddd',
        fontSize: 13, color: '#555' },
  td: { padding: 12, borderBottom: '1px solid #eee', fontSize: 14 },
  tr: { verticalAlign: 'middle' },
  createBtn: { padding: '8px 16px', background: '#0a66c2', color: 'white',
               border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' },
  form: { background: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16,
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 12, alignItems: 'end' },
  label: { display: 'flex', flexDirection: 'column', fontSize: 13, color: '#555', gap: 4 },
  input: { padding: 8, fontSize: 14, border: '1px solid #ccc', borderRadius: 4 },
  toast: { position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
           color: 'white', padding: '12px 20px', borderRadius: 6,
           boxShadow: '0 4px 12px rgba(0,0,0,0.2)', zIndex: 2000 },
};