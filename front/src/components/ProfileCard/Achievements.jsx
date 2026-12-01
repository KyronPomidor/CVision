import styles from "./Achievements.module.css";
import typography from "../../Typography.module.css";
import BagLogo from "./assets/bag-logo.svg?react";
import StarLogo from "../../assets/star-logo.svg?react";

function Achievements({ appliedJobs = [], savedJobs = [], activeJobs, onSelectJobs }) {
  return (
    <div className={styles.achievements}>
      <div className={styles.jobSection}>
        <div className={styles.jobSection_leftPart}>
          <button type="button" className={styles.activityButton}
            aria-pressed={activeJobs === "applied"} onClick={() => onSelectJobs?.("applied")}>
            <div className={styles.appliedJobs_contactItem}>
              <BagLogo className={styles.bagLogo} />
              <span className={typography.heading2}>{appliedJobs.length}</span>
            </div>
            <span className={typography.mainTextImportant}>Applied Jobs</span>
          </button>
        </div>
        <div className={styles.jobSection_rightPart}>
          <button type="button" className={`${styles.activityButton} ${styles.savedJobs}`}
            aria-pressed={activeJobs === "saved"} onClick={() => onSelectJobs?.("saved")}>
            <div className={styles.savedJobs_contactItem}>
              <StarLogo className={styles.starLogo} />
              <span className={typography.heading2}>{savedJobs.length}</span>
            </div>
            <span className={typography.mainTextImportant}>Saved Jobs</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Achievements;
