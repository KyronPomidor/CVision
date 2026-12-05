import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import styles from "./ProfilePage.module.css";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import CVInformationCard from "./components/CVInformationCard/CVInformationCard";
import { getApplication, getApplicantCV } from "../../api/applications";
import { getHireStatus, sendHire } from "../../api/notifications";
import { getProfile } from "../../api/profiles";
import { mapCVInformation } from "../../api/mappers";
import { errorMessage, optionalResource } from "../../api/client";

function CandidateProfilePage() {
  const { applicationId } = useParams();
  const { user } = useOutletContext();
  const [candidate, setCandidate] = useState(null);
  const [error, setError] = useState(null);
  const [hireSent, setHireSent] = useState(false);
  const [hiring, setHiring] = useState(false);
  const [hireError, setHireError] = useState(null);

  useEffect(() => {
    if (user.role !== "EMPLOYER") return;
    let active = true;
    async function load() {
      const application = await getApplication(applicationId);
      const [profile, cv, sent] = await Promise.all([
        application.profileId == null ? null : optionalResource(getProfile(application.profileId)),
        optionalResource(getApplicantCV(application.jobPostingId, application.id)),
        getHireStatus(application.id),
      ]);
      if (active) {
        setCandidate({ application, profile, cv });
        setHireSent(sent);
      }
    }
    load().catch((err) => { if (active) setError(err); });
    return () => { active = false; };
  }, [applicationId, user.id, user.role]);

  async function hire() {
    if (hiring || hireSent) return;
    setHiring(true);
    setHireError(null);
    try {
      await sendHire(candidate.application.id);
      setHireSent(true);
    } catch (err) {
      setHireError(errorMessage(err));
    } finally {
      setHiring(false);
    }
  }

  if (user.role !== "EMPLOYER") return <p>Only employers can review candidates.</p>;
  if (error) return <p role="alert">{errorMessage(error)}</p>;
  if (!candidate) return <p>Loading...</p>;
  const { application, profile, cv } = candidate;

  return (
    <div className={styles.ProfilePage}>
      <div>
      <ProfileCard variant="candidate" name={profile?.name || `Candidate #${application.userId}`}
        email={application.email} phone={profile?.phone} location={profile?.location} aboutMe={profile?.description}
        onHire={hire} hiring={hiring} hireSent={hireSent} />
      {hireError && <p role="alert">{hireError}</p>}
      </div>
      <CVInformationCard information={mapCVInformation(cv, profile)}
        education={profile?.education} experienceSummary={profile?.experience} />
    </div>
  );
}

function CandidateProfileRoute() {
  const { applicationId } = useParams();
  return <CandidateProfilePage key={applicationId} />;
}

export default CandidateProfileRoute;
