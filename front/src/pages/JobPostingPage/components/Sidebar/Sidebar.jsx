import styles from "./Sidebar.module.css";
import JobDetails from "./JobDetails";
import CompanyBenefits from "./CompanyBenefits";

function Sidebar({ className = "", data, perks, editing, saving, onChange, ...props }) {
  return (
    <div className={`${className} ${styles.sidebar}`} {...props}>
      <div className={styles.sticky}>
        <JobDetails data={data} editing={editing} saving={saving} onChange={onChange} />
        {perks?.length > 0 && <CompanyBenefits perks={perks} />}
      </div>
    </div>
  );
}

export default Sidebar;
