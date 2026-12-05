import styles from "./CompanyDetailsCard.module.css";
import typography from "../../../../Typography.module.css";
import DetailRow from "./DetailRow";

import globe from "./assets/icons/globe.svg?react";
import mail from "./assets/icons/mail.svg?react";
import mapPin from "./assets/icons/map_pin.svg?react";
import users from "./assets/icons/users.svg?react";
import calendar from "./assets/icons/calendar.svg?react";

import linkedin from "./assets/socials/linkedin.svg?react";
import facebook from "./assets/socials/facebook.svg?react";
import instagram from "./assets/socials/instagram.svg?react";
import twitter from "./assets/socials/twitter.svg?react";

const DETAIL_ROWS = [
  { key: "website", label: "Website", icon: globe },
  { key: "email", label: "Contact Email", icon: mail },
  { key: "address", label: "Location", icon: mapPin },
  { key: "size", label: "Size", icon: users },
  { key: "founded", label: "Founded", icon: calendar },
];

const SOCIALS = [
  { key: "linkedin", label: "LinkedIn", icon: linkedin },
  { key: "twitter", label: "X", icon: twitter },
  { key: "instagram", label: "Instagram", icon: instagram },
  { key: "facebook", label: "Facebook", icon: facebook },
];

function CompanyDetailsCard({ details, editing, saving, onChange, location, onLocationChange }) {
  const { socials = {} } = details;
  const availableSocials = SOCIALS.filter(({ key }) => socials[key]);

  return (
    <div className={styles.card}>
      <h2 className={typography.heading2}>Company Details</h2>
      <div className={styles.details}>
        {DETAIL_ROWS.map(({ key, label, icon }) => (
          <DetailRow
            key={key}
            icon={icon}
            label={label}
            value={editing ? <input aria-label={label} placeholder={label} value={details[key] ?? ""}
              onChange={(event) => onChange(key, event.target.value)} disabled={saving}
              type={key === "email" ? "email" : key === "website" ? "url" : ["size", "founded"].includes(key) ? "number" : "text"}
              min={key === "size" ? 1 : key === "founded" ? 1800 : undefined}
              max={key === "size" ? 1000000 : key === "founded" ? new Date().getFullYear() : undefined}
              maxLength={key === "email" ? 254 : 255} /> : details[key] || "Not specified yet"}
          />
        ))}
      </div>
      {editing && <label className={typography.comment}>Company location
        <input aria-label="Company location" placeholder="City, country" value={location || ""}
          onChange={(event) => onLocationChange(event.target.value)} maxLength={255} disabled={saving} />
      </label>}
      {!editing && location && <DetailRow icon={mapPin} label="Company location" value={location} />}
      {editing ? SOCIALS.map(({ key, label }) => (
        <label key={key} className={typography.comment}>{label}
          <input type="url" aria-label={label} placeholder="https://" value={details[key] || ""}
            onChange={(event) => onChange(key, event.target.value)} maxLength={255} disabled={saving} />
        </label>
      )) : availableSocials.length > 0 && (
        <div className={styles.social}>
          <span className={typography.mainTextImportant}>Social Media</span>
          <div className={styles.socialList}>
            {availableSocials.map(({ key, label, icon: Icon }) => (
              <a
                key={key}
                href={socials[key]}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className={styles.socialLink}
              >
                <Icon className={styles.socialIcon} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CompanyDetailsCard;
