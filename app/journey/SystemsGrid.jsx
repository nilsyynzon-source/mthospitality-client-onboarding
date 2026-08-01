export function SystemsGrid({ items }) {
  if (!items?.length) return null;
  return (
    <div className="systems-grid">
      {items.map((sys, i) => (
        <div className="systems-grid-item" key={i}>
          <p className="systems-grid-name">{sys.name}</p>
          <p className="systems-grid-purpose">{sys.purpose}</p>
          {sys.link && (
            <a className="systems-grid-link" href={sys.link}>
              Open →
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
