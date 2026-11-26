export default function RoomFilters({ filters, onChange, onReset }) {
  return (
    <div style={styles.bar}>
      <label style={styles.label}>
        Check-in
        <input
          type="date"
          value={filters.checkIn}
          onChange={(e) => onChange({ ...filters, checkIn: e.target.value })}
          style={styles.input}
        />
      </label>
      <label style={styles.label}>
        Check-out
        <input
          type="date"
          value={filters.checkOut}
          onChange={(e) => onChange({ ...filters, checkOut: e.target.value })}
          style={styles.input}
        />
      </label>
      <label style={styles.label}>
        Type
        <select
          value={filters.type}
          onChange={(e) => onChange({ ...filters, type: e.target.value })}
          style={styles.input}
        >
          <option value="">All types</option>
          <option value="Single">Single</option>
          <option value="Double">Double</option>
          <option value="Twin">Twin</option>
          <option value="Suite">Suite</option>
          <option value="Family">Family</option>
        </select>
      </label>
      <button onClick={onReset} style={styles.resetBtn}>Reset</button>
    </div>
  );
}

const styles = {
  bar: {
    display: 'flex', gap: 16, padding: 16, background: 'white',
    border: '1px solid #ddd', borderRadius: 8, marginBottom: 20,
    flexWrap: 'wrap', alignItems: 'flex-end',
  },
  label: { display: 'flex', flexDirection: 'column', fontSize: 13, color: '#555', gap: 4 },
  input: { padding: 8, fontSize: 14, border: '1px solid #ccc', borderRadius: 4 },
  resetBtn: { padding: '8px 16px', background: '#eee', border: '1px solid #ccc', borderRadius: 4, cursor: 'pointer' },
};