export default function RoomCard({ room, onBook }) {
  const price = room.priceOverride ?? room.roomType?.basePrice ?? 0;
  const capacity = room.roomType?.capacity ?? 0;
  const typeName = room.roomType?.name ?? 'Unknown';
  const amenities = room.roomType?.amenities ?? [];

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.roomNumber}>Room {room.roomNumber}</h3>
        <span style={styles.type}>{typeName}</span>
      </div>
      <div style={styles.info}>
        <p style={styles.line}><strong>Floor:</strong> {room.floor}</p>
        <p style={styles.line}><strong>Capacity:</strong> {capacity} guests</p>
        <p style={styles.line}><strong>Status:</strong> <span style={statusStyle(room.status)}>{room.status}</span></p>
        {amenities.length > 0 && (
          <p style={styles.line}><strong>Amenities:</strong> {amenities.join(', ')}</p>
        )}
      </div>
      <div style={styles.footer}>
        <div style={styles.price}>${price}<small>/night</small></div>
        <button
          onClick={() => onBook(room)}
          disabled={room.status !== 'available'}
          style={room.status === 'available' ? styles.bookBtn : styles.disabledBtn}
        >
          {room.status === 'available' ? 'Book Now' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
}

function statusStyle(status) {
  const map = {
    available: { color: 'green', fontWeight: 'bold' },
    occupied: { color: 'orange', fontWeight: 'bold' },
    maintenance: { color: 'red', fontWeight: 'bold' },
  };
  return map[status] || {};
}

const styles = {
  card: {
    border: '1px solid #ddd', borderRadius: 8, padding: 16,
    background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', flexDirection: 'column', gap: 12,
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
  roomNumber: { margin: 0, fontSize: 18 },
  type: { background: '#e8f0fe', color: '#0a66c2', padding: '2px 8px', borderRadius: 4, fontSize: 12 },
  info: { fontSize: 14, color: '#444' },
  line: { margin: '4px 0' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  price: { fontSize: 22, fontWeight: 'bold', color: '#0a2540' },
  bookBtn: { background: '#0a66c2', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 4, cursor: 'pointer' },
  disabledBtn: { background: '#ccc', color: '#666', border: 'none', padding: '8px 16px', borderRadius: 4, cursor: 'not-allowed' },
};