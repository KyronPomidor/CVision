import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Header.module.css";
import Notifications from "../Notification/Notifications";
import ProfileSettings from "../SettingsMenu/ProfileSettings";
import SettingsMenu from "../SettingsMenu/SettingsMenu";
import mainLogo from "../../../../Logo.svg";
import SearchLogo from "../../assets/search-icon.svg?react";
import SettingsLogo from "./assets/settings-icon.svg?react";
import NotificationLogo from "./assets/notification-icon.svg?react";
import profileLogo from "../../assets/user-icon.svg";
import { mediaUrl } from "../../api/client";

function Header({ user, profile, company, setAccount }) {
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false);

  function toggleMenu(menu) {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  }

  return (
    <header className={styles.header}>
      <div className={styles.logoBox}>
        <Link to="/">
          <img src={mainLogo} alt="mainLogo" className={styles.mainLogo} />
        </Link>
      </div>

      <div className={styles.searchBox}>
        <form
          className={styles.searchBar}
          onSubmit={(event) => {
            event.preventDefault();
            const query = new FormData(event.currentTarget).get("q");
            navigate(`/?q=${encodeURIComponent(query)}`);
          }}
        >
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Job title, Salary, or Companies...."
            aria-label="Search jobs"

            name="q"
          />

          <button type="submit" className={styles.searchButton} aria-label="Search button">
            <SearchLogo className={styles.searchLogo} />
          </button>
        </form>
      </div>
      <div className={styles.toolsBox}>
        <div className={styles.toolsChoose}>
          <div className={styles.settingsRelative}>
            <button
              type="button"
              className={styles.settingsButton}
              aria-label="Settings button"
              onClick={() => toggleMenu("settings")}
            >
              <SettingsLogo className={styles.settingsLogo} />
            </button>

            {openMenu === "settings" && <SettingsMenu onOpenProfile={() => { setOpenMenu(null); setProfileSettingsOpen(true); }} />}
          </div>

          <button
            type="button"
            className={styles.notificationButton}
            aria-label="Notification button"
            onClick={() => toggleMenu("notifications")}
          >
            <NotificationLogo className={styles.notificationLogo} />
          </button>

          <Link to={user?.role === "EMPLOYER" ? "/companies" : "/profile"} className={styles.profileButton}
            aria-label={user?.role === "EMPLOYER" ? "Company button" : "Profile button"}>
            <img
              src={profile?.photo || mediaUrl(company?.pictureUrl || company?.logo) || profileLogo}
              alt="profileLogo"
              className={styles.profileLogo}
            />
          </Link>
        </div>
      </div>

      {openMenu === "notifications" && <Notifications />}
      {profileSettingsOpen && <ProfileSettings user={user} profile={profile} setAccount={setAccount} onClose={() => setProfileSettingsOpen(false)} />}
    </header>
  );
}

export default Header;
