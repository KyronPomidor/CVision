import styles from "./JobDetails.module.css";
import typography from "../../../../Typography.module.css";

import DocIcon from "./assets/document_search.svg?react";
import HomeIcon from "./assets/home_work.svg?react";
import PinIcon from "../../../../assets/location-logo.svg?react";
import CoinIcon from "./assets/coins.svg?react";
import ClockIcon from "../../../../assets/clock-logo.svg?react";
import BriefcaseIcon from "../../../../assets/briefcase-logo.svg?react";
import GraduationIcon from "./assets/graduation_hat.svg?react";
import MailIcon from "../../../../assets/mail-icon.svg?react";

const JOB_DETAILS_CONFIG = [
  { key: "jobType", icon: DocIcon, label: "Job Type" },
  { key: "workSetting", icon: HomeIcon, label: "Work Setting" },
  { key: "location", icon: PinIcon, label: "Location" },
  {
    key: "salary",
    icon: CoinIcon,
    label: "Salary",
    format: (value) => value.toLocaleString(),
  },
  { key: "schedule", icon: ClockIcon, label: "Schedule" },
  {
    key: "experience",
    icon: BriefcaseIcon,
    label: "Experience",
    format: (value) => `${value} years`,
  },
  { key: "education", icon: GraduationIcon, label: "Education" },
  { key: "contactEmail", icon: MailIcon, label: "Contact Email" },
];

const OPTIONS = {
  jobType: ["Full-time Contract", "Temporary Contract", "Internship", "Volunteer"],
  schedule: ["Full-time", "Part-time", "Hybrid", "Flexible"],
  workSetting: ["Remote", "On-site", "Hybrid"],
};

function JobDetails({ data, editing, saving, onChange }) {
  return (
    <div className={styles.container}>
      <h2 className={typography.heading2}>Job Details</h2>
      <div className={styles.grid}>
        {JOB_DETAILS_CONFIG.map(({ key, icon: Icon, label, format }) => {
          const rawValue = data[key];
          const displayValue =
            rawValue == null || rawValue === "" ? "Not specified yet" : format ? format(rawValue) : rawValue;

          return (
            <div key={key} className={styles.row}>
              <Icon className={styles.icon} />
              <span className={typography.comment}>{label}</span>
              <span className={`${typography.comment} ${styles.value}`}>{editing ? OPTIONS[key] ? (
                <select aria-label={label} value={rawValue || ""} onChange={(event) => onChange(key, event.target.value)} disabled={saving}>
                  <option value="">Select {label.toLowerCase()}</option>
                  {OPTIONS[key].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              ) : <input aria-label={label} placeholder={label} value={rawValue ?? ""} disabled={saving}
                onChange={(event) => onChange(key, event.target.value)}
                type={key === "contactEmail" ? "email" : ["salary", "experience"].includes(key) ? "number" : "text"}
                min={["salary", "experience"].includes(key) ? 0 : undefined}
                max={key === "experience" ? 60 : key === "salary" ? 9999999999.99 : undefined}
                step={key === "salary" ? "0.01" : key === "experience" ? "1" : undefined}
                required={key === "experience"} maxLength={key === "contactEmail" ? 254 : 255} />
                : displayValue}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default JobDetails;
