import styles from "./CompanyHeaderCard.module.css";
import typography from "../../../../Typography.module.css";

function CompanyHeaderCard({ name, logo, category, editing, saving, onNameChange, onUploadLogo }) {
  return (
    <div className={styles.card}>
      <div className={styles.row}>
        {editing ? (
          <button type="button" className={styles.logoButton} onClick={onUploadLogo} disabled={saving} aria-label="Upload company logo">
            {logo ? <img className={styles.logo} src={logo} alt={`${name} logo`} /> : "Upload logo"}
          </button>
        ) : logo && <img className={styles.logo} src={logo} alt={`${name} logo`} />}
        <div className={styles.info}>
          {editing ? <input className={typography.heading1} aria-label="Company name" placeholder="Company name"
            value={name} onChange={(event) => onNameChange(event.target.value)} required minLength={2} maxLength={100} disabled={saving} />
            : <h1 className={typography.heading1}>{name}</h1>}
          {category && (
            <span className={`${typography.mainTextImportant} ${styles.tag}`}>{category}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default CompanyHeaderCard;
