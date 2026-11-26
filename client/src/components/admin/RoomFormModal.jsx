import { useState, useEffect } from 'react';

export default function RoomFormModal({ existingRoom, roomTypes, onClose, onSubmit }) {
  const isEdit = Boolean(existingRoom);
  const [form, setForm] = useState({
    roomNumber: '',
    roomType: '',
    floor: 1,
    status: 'available',
    priceOverride: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingRoom) {
      setForm({
        roomNumber: existingRoom.roomNumber,
        roomType: existingRoom.roomType?._id || existingRoom.roomType || '',
        floor: existingRoom.floor,
        status: existingRoom.status,
        priceOverride: existingRoom.priceOverride ?? '',
        description: existingRoom.description || '',
      });
    }
  }, [existingRoom]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        roomNumber: form.roomNumber,
        roomType: form.roomType,
        floor: Number(form.floor),
        status: form.status,
        priceOverride: form.priceOverride === '' ? null : Number(form.priceOverride),
        description: form.description || undefined,
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? 'Edit Room' : 'Create Room'}</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Room Number
            <input name="roomNumber" value={form.roomNumber} onChange={handleChange}
                   required style={styles.input} />
          </label>
          <label style={styles.label}>Room Type
            <select name="roomType" value={form.roomType} onChange={handleChange}
                    required style={styles.input}>
              <option value="">Select type</option>
              {roomTypes.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} — ${t.basePrice}/night (cap {t.capacity})
                </option>
              ))}
            </select>
          </label>
          <label style={styles.label}>Floor
            <input name="floor" type="number" min={0} value={form.floor}
                   onChange={handleChange} required style={styles.input} />
          </label>
          <label style={styles.label}>Status
            <select name="status" value={form.status} onChange={handleChange} style={styles.input}>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </label>
          <label style={styles.label}>Price Override ($, optional)
            <input name="priceOverride" type="number" min={0} value={form.priceOverride}
                   onChange={handleChange} placeholder="Leave blank for base price" style={styles.input} />
          </label>
          <label style={styles.label}>Description (optional)
            <textarea name="description" value={form.description} onChange={handleChange}
                      rows={2} style={styles.input} />
          </label>
          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.actions}>
            <button type="button" onClick={onClose} style={styles.cancel} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" style={styles.submit} disabled={submitting}>
              {submitting ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Room')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
             display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: 'white', borderRadius: 8, padding: 24, width: '90%',
           maxWidth: 480, boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
           maxHeight: '90vh', overflowY: 'auto' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  label: { display: 'flex', flexDirection: 'column', fontSize: 13, color: '#555', gap: 4 },
  input: { padding: 8, fontSize: 14, border: '1px solid #ccc', borderRadius: 4 },
  error: { color: '#c00', background: '#fee', padding: 8, borderRadius: 4, fontSize: 14 },
  actions: { display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 },
  cancel: { padding: '8px 16px', background: '#eee', border: '1px solid #ccc',
            borderRadius: 4, cursor: 'pointer' },
  submit: { padding: '8px 16px', background: '#0a66c2', color: 'white',
            border: 'none', borderRadius: 4, cursor: 'pointer' },
};