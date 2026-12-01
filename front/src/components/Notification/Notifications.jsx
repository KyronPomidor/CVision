import { useEffect, useState } from "react";
import styles from "./Notifications.module.css";
import NotificationCard from "./NotificationCard";
import NotificationDialog from "./NotificationDialog";
import { getNotifications, markNotificationRead, markNotificationsRead } from "../../api/notifications";
import { errorMessage, mediaUrl } from "../../api/client";

function Notifications() {
  const [notifications, setNotifications] = useState(null);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let active = true;
    getNotifications().then((data) => { if (active) setNotifications(data); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, []);

  async function markRead(id) {
    setPending(true);
    setError(null);
    try {
      if (id == null) {
        await markNotificationsRead();
        setNotifications((previous) => previous.map((item) => ({ ...item, read: true })));
      } else {
        const updated = await markNotificationRead(id);
        setNotifications((previous) => previous.map((item) => item.id === id ? updated : item));
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  function openNotification(notification) {
    setSelectedId(notification.id);
    if (!notification.read && !pending) markRead(notification.id);
  }

  function renderNotification(notification) {
    const date = new Date(notification.createdAt);
    const today = date.toDateString() === new Date().toDateString();
    return <NotificationCard key={notification.id} company={notification.companyName}
      logo={mediaUrl(`/api/companies/${notification.companyId}/picture`)}
      time={today ? date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : date.toLocaleDateString("en-GB")}
      read={notification.read} onClick={() => openNotification(notification)} />;
  }

  const selected = notifications?.find((item) => item.id === selectedId);

  return (
    <>
    <div className={styles.Notifications} aria-label="Notifications">
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>Notifications</h2>
        <button type="button" className={styles.markAllButton} onClick={() => markRead()}
          disabled={pending || !notifications?.some((item) => !item.read)}>Mark all as read</button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className={styles.cardsList}>
        {notifications === null && !error && <p className={styles.empty}>Loading notifications...</p>}
        {notifications?.length === 0 && <p className={styles.empty}>No notifications yet.</p>}
        {notifications?.slice(0, 4).map(renderNotification)}
      </div>
      <button type="button" className={styles.viewAllButton} onClick={() => setShowAll(true)} disabled={!notifications?.length}>
        View all notifications <span className={styles.arrow} aria-hidden="true">→</span>
      </button>
    </div>
    {(selected || showAll) && <NotificationDialog title={selected ? selected.companyName : "All notifications"}
      onClose={() => { setSelectedId(null); setShowAll(false); }}>
      {selected ? <>
        <time className={styles.date}>{new Date(selected.createdAt).toLocaleString("en-GB")}</time>
        <p className={styles.fullMessage}>{selected.message}</p>
        <a className={styles.contact} href={`mailto:${selected.employerEmail}`}>{selected.employerEmail}</a>
        {showAll && <button type="button" className={styles.viewAllButton} onClick={() => setSelectedId(null)}>Back to notifications</button>}
      </> : <div className={styles.cardsList}>{notifications.map(renderNotification)}</div>}
      {error && <p role="alert">{error}</p>}
    </NotificationDialog>}
    </>
  );
}

export default Notifications;
