import { useEffect, useRef } from "react";
import styles from "./Notifications.module.css";

function NotificationDialog({ title, onClose, children, busy = false, closeLabel = "Close notification" }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
  }, []);

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="notification-dialog-title" onClose={() => { if (!busy) onClose(); }}
      onCancel={(event) => { if (busy) event.preventDefault(); }}
      onClick={(event) => { if (!busy && event.target === event.currentTarget) onClose(); }}>
      <div className={styles.dialogContent}>
        <div className={styles.header}>
          <h2 id="notification-dialog-title" className={styles.headerTitle}>{title}</h2>
          <button type="button" className={styles.closeButton} onClick={onClose} disabled={busy} aria-label={closeLabel}>×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export default NotificationDialog;
