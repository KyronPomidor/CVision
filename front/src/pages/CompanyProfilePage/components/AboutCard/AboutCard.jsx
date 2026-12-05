import styles from "./AboutCard.module.css";
import typography from "../../../../Typography.module.css";
import Perk from "./Perk";

function AboutCard({ name, description, perks, editing, saving, onChange }) {
  return (
    <div className={styles.card}>
      <h2 className={typography.heading2}>About {name}</h2>
      {editing ? <textarea className={typography.mainText} aria-label="About company" placeholder="Tell us about your company"
        value={description || ""} onChange={(event) => onChange(event.target.value)} maxLength={5000} rows={6} disabled={saving} /> :
      <div className={`${typography.mainText} ${styles.text}`}>
        {(description || "")
          .split("\n")
          .filter(Boolean)
          .map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
      </div>}
      <div className={styles.perkRow}>
        {perks.map((type) => (
          <Perk key={type} type={type} />
        ))}
      </div>
    </div>
  );
}

export default AboutCard;
