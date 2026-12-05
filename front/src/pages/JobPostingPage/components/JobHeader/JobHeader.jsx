import { Link } from "react-router-dom";
import styles from "./JobHeader.module.css";
import typography from "../../../../Typography.module.css";

function JobHeader({ className = "", logo, jobName, companyName, companyId, editing, saving, onNameChange, ...props }) {
  return (
    <div className={`${className} ${styles.container}`} {...props}>
      {logo && <img src={logo} alt="logo" className={styles.logo} />}
      <div>
        {editing ? <input className={typography.heading1} aria-label="Job title" placeholder="Job title" value={jobName}
          onChange={(event) => onNameChange(event.target.value)} required minLength={3} maxLength={150} disabled={saving} />
          : <h1 className={typography.heading1}>{jobName}</h1>}
        <h2 className={`${styles.companyName} ${typography.h2}`}>
          <Link to={`/companies/${companyId}`} style={{ color: "inherit", textDecoration: "none" }}>
            {companyName}
          </Link>
        </h2>
      </div>
    </div>
  );
}

export default JobHeader;
