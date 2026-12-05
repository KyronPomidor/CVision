import { useEffect, useRef, useState } from "react";
import NotificationDialog from "../Notification/NotificationDialog";
import styles from "./ProfileSettings.module.css";
import { createProfile, getCurrentProfile, updateProfile, uploadProfilePicture } from "../../api/profiles";
import { errorMessage, optionalResource } from "../../api/client";
import { mapProfile } from "../../api/mappers";

function ProfileSettings({ user, profile, setAccount, onClose }) {
  const [name, setName] = useState(profile?.name || user.accountName);
  const [phone, setPhone] = useState(profile?.phone || "");
  const [location, setLocation] = useState(profile?.location || "");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const photoInput = useRef(null);
  const candidate = user.role === "EMPLOYEE";

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    let detailsSaved = false;
    try {
      // The profile editor also uses this endpoint; preserve About me and CV summary fields.
      const latest = await optionalResource(getCurrentProfile());
      const request = {
        name: name.trim(), phone: phone.trim(), location: location.trim(),
        education: latest?.education, experience: latest?.experience, description: latest?.description,
      };
      let updated = await (latest ? updateProfile(request) : createProfile(request));
      detailsSaved = true;
      setAccount((previous) => ({ ...previous, profile: mapProfile(updated, user) }));
      if (candidate && photo) {
        updated = await uploadProfilePicture(photo);
        const mapped = mapProfile(updated, user);
        if (mapped.photo) mapped.photo += `?v=${Date.now()}`;
        setAccount((previous) => ({ ...previous, profile: mapped }));
      }
      onClose();
    } catch (err) {
      setError(detailsSaved ? `Your information was saved, but the photo could not be uploaded. ${errorMessage(err)}` : errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <NotificationDialog title="Profile settings" onClose={onClose} busy={saving} closeLabel="Close profile settings">
      <form className={styles.form} onSubmit={save}>
        {candidate && <div className={styles.photoRow}>
          {preview || profile?.photo ? <img src={preview || profile.photo} alt="Profile preview" className={styles.avatar} />
            : <span className={`${styles.avatar} ${styles.initial}`}>{name.trim().charAt(0).toUpperCase() || "?"}</span>}
          <button type="button" className={styles.secondary} onClick={() => photoInput.current.click()} disabled={saving}>Upload photo</button>
          <input ref={photoInput} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) { setPhoto(file); setPreview(URL.createObjectURL(file)); }
          }} />
        </div>}
        <label>Name
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={3} maxLength={100} disabled={saving} autoComplete="name" />
        </label>
        <label>Phone
          <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={30}
            placeholder="Phone number" disabled={saving} autoComplete="tel" />
        </label>
        <label>Location
          <input value={location} onChange={(event) => setLocation(event.target.value)} maxLength={255}
            placeholder="City, country" disabled={saving} autoComplete="address-level2" />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="submit" className={styles.primary} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
          <button type="button" className={styles.secondary} onClick={onClose} disabled={saving}>Cancel</button>
        </div>
      </form>
    </NotificationDialog>
  );
}

export default ProfileSettings;
