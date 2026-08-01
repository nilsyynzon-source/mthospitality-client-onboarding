export function PromptCard({ eyebrow, title, meta }) {
  return (
    <div className="prompt-card">
      {eyebrow && <span className="prompt-card-eyebrow">{eyebrow}</span>}
      <p className="prompt-card-title">{title}</p>
      {meta && <span className="prompt-card-meta">{meta}</span>}
    </div>
  );
}
