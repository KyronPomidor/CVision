import { useState } from "react";
import { errorMessage } from "../../api/client";
import { logout, enableTwoFactor, disableTwoFactor } from "../../api/auth";
import styles from "./SettingsMenu.module.css";

function SettingsMenu({ onOpenProfile }) {
  const [message, setMessage] = useState(null);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function changeTwoFactor(action, successMessage) {
    setPending(true);
    setMessage(null);
    setFailed(false);
    try {
      await action();
      setMessage(successMessage);
    } catch (err) {
      setFailed(true);
      setMessage(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.menu} aria-label="Account settings">
      <div className={styles.header}>
        <h2 className={styles.title}>Settings</h2>
        <p className={styles.subtitle}>Manage your account</p>
      </div>
      <div className={styles.section}>
        <p className={styles.sectionLabel}>Account</p>
        <button type="button" className={styles.menuItem} onClick={onOpenProfile}>
          <span className={styles.iconBox}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>
          </span>
          <span className={styles.itemContent}>
            <span className={styles.text}>Profile settings</span>
            <span className={styles.hint}>Update your personal information</span>
          </span>
        </button>
      </div>
      <div className={styles.section}>
        <p className={styles.sectionLabel}>Security</p>
        <button type="button" className={styles.menuItem} disabled={pending}
          onClick={() => changeTwoFactor(enableTwoFactor, "2FA enabled.")}>
          <span className={styles.iconBox}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Z" />
              <path d="m8.5 12 2.5 2.5 4.5-5" />
            </svg>
          </span>
          <span className={styles.itemContent}>
            <span className={styles.text}>Enable 2FA</span>
            <span className={styles.hint}>Add a sign-in verification step</span>
          </span>
        </button>
        <button type="button" className={styles.menuItem} disabled={pending}
          onClick={() => changeTwoFactor(disableTwoFactor, "2FA disabled.")}>
          <span className={`${styles.iconBox} ${styles.neutralIcon}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 7.5-2M12 14v3" />
            </svg>
          </span>
          <span className={styles.itemContent}>
            <span className={styles.text}>Disable 2FA</span>
            <span className={styles.hint}>Use your password to sign in</span>
          </span>
        </button>
      </div>
      {message && <p className={`${styles.message} ${failed ? styles.error : ""}`} role={failed ? "alert" : "status"}>{message}</p>}
      <div className={styles.footer}>
        <button type="button" className={`${styles.menuItem} ${styles.signOut}`} onClick={logout} disabled={pending}>
          <span className={styles.iconBox}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M14 8l4 4-4 4M8 12h10" />
            </svg>
          </span>
          <span className={styles.text}>Sign out</span>
        </button>
      </div>
    </div>
  );
}

export default SettingsMenu;
