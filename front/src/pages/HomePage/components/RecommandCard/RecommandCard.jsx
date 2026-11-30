import styles from "./RecommandCard.module.css";
import typography from "../../../../Typography.module.css";
import BookLogo from "./assets/book-logo.svg?react";
import JobCard from "./JobCard";

function RecommandCard({ children, jobs = [], title = "Recommended Opportunities", actionLabel = "Apply", emptyMessage = "No matching opportunities." }) {
  return (
    <div className={styles.RecommandCard}>
      <div className={styles.header}>
        <BookLogo className={styles.headerIcon} />
        <h2 className={`${typography.heading1} ${styles.headerTitle}`}>{title}</h2>
      </div>

      <div className={styles.jobsList}>
        {!jobs.length && <p className={`${typography.mainText} ${styles.emptyMessage}`}>{emptyMessage}</p>}
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            actionLabel={actionLabel}
            logo={job.logo}
            title={job.title}
            company={job.company?.name}
            postedAt={job.postedAt}
            employmentType={job.employmentType}
            salary={job.salary}
            experience={job.experience}
            matchPercent={job.matchPercent}
            isStarred={job.isStarred}
            onToggleStar={job.onToggleStar}
            onApply={() => job.onApply?.(job.id)}
          />
        ))}
      </div>
      {children}
    </div>
  );
}

export default RecommandCard;
