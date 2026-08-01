import { motion } from "framer-motion";

export function SectionBody({ section }) {
  if (section.kind === "text") {
    return <p className="content-card-body">{section.body}</p>;
  }
  return (
    <ul className={`content-card-items content-card-items--${section.kind}`}>
      {section.items.map((it, i) => (
        <li key={i} className={`content-card-item tone-${it.tone ?? "default"}`}>
          <span className="content-card-item-title">{it.title}</span>
          {it.detail && <span className="content-card-item-detail">{it.detail}</span>}
          {it.meta && <span className="content-card-item-meta">{it.meta}</span>}
        </li>
      ))}
    </ul>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export function ContentCard({ section }) {
  return (
    <motion.div className="content-card" variants={cardVariants} whileHover={{ y: -2 }}>
      <h3 className="content-card-label">{section.label}</h3>
      <SectionBody section={section} />
    </motion.div>
  );
}
