import styles from "./ProfileCard.module.css";
import typography from "../../Typography.module.css";

import ContactInfo from "./ContactInfo";
import AboutMe from "./AboutMe";
import Achievements from "./Achievements";
import UploadIcon from "./assets/upload-logo.svg?react";
import PencilLogo from "../../assets/pencil-logo.svg?react";
import defaultPhoto from "../../assets/user-icon.svg";

function ProfileCard({
  variant = "home",
  name,
  photo,
  email,
  phone,
  location,
  aboutMe,
  activeJobs,
  onSelectJobs,
  appliedJobs,
  savedJobs,
  cvViews,
  reachouts,
  onEditProfile,
  onUploadCV,
  onUploadPhoto,
  editing,
  saving,
  onSave,
  description,
  onDescriptionChange,
  onCancel,
  onHire,
  hiring,
  hireSent,
}) {
  const isProfileVariant = variant === "profile";
  const isEmployerVariant = variant === "employer";
  const isCandidateVariant = variant === "candidate";

  return (
    <div className={`${styles.profileCard} ${isProfileVariant || isCandidateVariant ? styles.profileVariant : ""}`}>
      <div className={styles.photoBox}>
        {isEmployerVariant || isCandidateVariant ? (
          <span className={`${styles.profileLogo} ${styles.initialAvatar}`} aria-hidden="true">
            {name?.trim().charAt(0).toUpperCase() || "?"}
          </span>
        ) : editing ? (
          <button
            type="button"
            className={styles.photoButton}
            aria-label="Upload profile photo"
            title="Upload profile photo"
            onClick={onUploadPhoto}
            disabled={saving}
          >
            <img
              src={photo || defaultPhoto}
              alt={`${name} profile`}
              className={styles.profileLogo}
            />
          </button>
        ) : (
          <img src={photo || defaultPhoto} alt={`${name} profile`} className={styles.profileLogo} />
        )}
        <h2 className={`${styles.profileName} ${typography.heading2}`}>{name}</h2>
      </div>

      <ContactInfo email={email} phone={phone} location={location} emailOnly={isEmployerVariant} />

      {!isEmployerVariant && <AboutMe
        aboutMe={aboutMe}
        onEditProfile={onEditProfile}
        showEditButton={!isProfileVariant && !isCandidateVariant}
        editing={editing}
        saving={saving}
        description={description}
        onDescriptionChange={onDescriptionChange}
      />}

      {isEmployerVariant ? null : isCandidateVariant ? (
        <button type="button" className={`${styles.editButtonBottom} ${hireSent ? styles.hireSent : ""}`} onClick={onHire} disabled={hiring || hireSent || !onHire}>
          {hiring ? "Sending..." : hireSent ? "Sent" : "Hire"}
        </button>
      ) : isProfileVariant ? (
        <div className={styles.profileActions}>
          {!editing && (
            <button
              type="button"
              className={styles.uploadCvButton}
              onClick={onUploadCV}
              disabled={!onUploadCV}
            >
              <UploadIcon className={styles.uploadIcon} />
              <p className={`${styles.uploadContent} ${typography.heading2}`}>Upload CV</p>
            </button>
          )}
          <button
            type="button"
            className={styles.editButtonBottom}
            onClick={editing ? onSave : onEditProfile}
            disabled={saving}
          >
            {!editing && <PencilLogo className={styles.pencilLogo} />}
            <p className={`${styles.editContent} ${typography.heading2}`}>
              {editing ? (saving ? "Saving..." : "Save") : "Edit"}
            </p>
          </button>
          {editing && (
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
      ) : appliedJobs ? (
        <Achievements
          activeJobs={activeJobs}
          onSelectJobs={onSelectJobs}
          appliedJobs={appliedJobs}
          savedJobs={savedJobs}
          cvViews={cvViews}
          reachouts={reachouts}
        />
      ) : (
        <p>Activity statistics are not supported yet.</p>
      )}
    </div>
  );
}

export default ProfileCard;
