export default function Loading() {
  return (
    <div className="container skeleton-shell" role="status" aria-label="טוען…">
      <span className="skeleton skeleton--title" aria-hidden="true" />
      <span className="skeleton skeleton--line" aria-hidden="true" />
      <div className="skeleton--cards" aria-hidden="true">
        <span className="skeleton skeleton--card" />
        <span className="skeleton skeleton--card" />
        <span className="skeleton skeleton--card" />
      </div>
    </div>
  );
}
