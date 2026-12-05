import styles from "./JobOffersCard.module.css";
import typography from "../../Typography.module.css";
import MiniJobCard from "./MiniJobCard";

function JobOffersCard({ className = "", name, logo, jobs, onCreate }) {
  return (
    <div className={`${className} ${styles.card}`}>
      <h2 className={typography.heading2}>Job offers from {name}</h2>
      <ul className={styles.jobList}>
        {jobs.map((job) => (
          <MiniJobCard key={job.id} logo={logo} {...job} />
        ))}
      </ul>
      {onCreate && <button type="button" className={styles.addButton} onClick={onCreate} aria-label="Create job posting">+</button>}
    </div>
  );
}

export default JobOffersCard;
