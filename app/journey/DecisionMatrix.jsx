export function DecisionMatrix({ matrix }) {
  if (!matrix?.rows?.length) return null;
  return (
    <div className="decision-matrix">
      {matrix.title && <h4 className="decision-matrix-title">{matrix.title}</h4>}
      <div className="decision-matrix-table" role="table">
        <div className="decision-matrix-row decision-matrix-row--head" role="row">
          <span role="columnheader">Situation</span>
          <span role="columnheader">Action</span>
          <span role="columnheader">Owner</span>
          <span role="columnheader">Level</span>
        </div>
        {matrix.rows.map((row, i) => (
          <div className="decision-matrix-row" role="row" key={i}>
            <span role="cell">{row.condition}</span>
            <span role="cell">{row.action}</span>
            <span role="cell">{row.owner}</span>
            <span role="cell" className="decision-matrix-threshold">
              {row.threshold}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
