import { useState } from "react";
import styles from "./NotificationCard.module.css";
import reachOutLogo from "./assets/chat-logo.svg";

function NotificationCard({ logo, company, time, read, onClick }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <button type="button" className={styles.notificationCard} onClick={onClick}>
      <span className={styles.avatarBox}>
        {logo && !imageFailed ? <img src={logo} alt="" className={styles.avatar} onError={() => setImageFailed(true)} />
          : <span className={`${styles.avatar} ${styles.initialAvatar}`} aria-hidden="true">{company?.trim().charAt(0).toUpperCase() || "?"}</span>}
        <img src={reachOutLogo} alt="" className={styles.badgeIcon} />
      </span>
      <span className={styles.textBlock}>
        <span className={styles.company}>{company}</span>
        <span className={styles.message}>reaches out to you</span>
      </span>
      <span className={styles.metaBox}>
        <span className={styles.time}>{time}</span>
        {!read && <span className={styles.unreadDot} aria-label="Unread" />}
      </span>
      <span className={styles.readArrow} aria-hidden="true">❯</span>
    </button>
  );
}

export default NotificationCard;
