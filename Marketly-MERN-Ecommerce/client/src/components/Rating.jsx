export default function Rating({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <span className="rating" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= full ? 'star on' : 'star'}>★</span>
      ))}
      {count !== undefined && <span className="muted"> ({count})</span>}
    </span>
  );
}
