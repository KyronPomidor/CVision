import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import styles from "./ProfilePage.module.css";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import CVInformationCard from "./components/CVInformationCard/CVInformationCard";
import { getApplication, getApplicantCV } from "../../api/applications";
import { getProfile } from "../../api/profiles";
import { mapCVInformation } from "../../api/mappers";
import { errorMessage, optionalResource } from "../../api/client";

function CandidateProfilePage() {
  const { applicationId } = useParams();
  const { user } = useOutletContext();
  const [candidate, setCandidate] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user.role !== "EMPLOYER") return;
    let active = true;
    async function load() {
      const application = await getApplication(applicationId);
      const [profile, cv] = await Promise.all([
        application.profileId == null ? null : optionalResource(getProfile(application.profileId)),
        optionalResource(getApplicantCV(application.jobPostingId, application.id)),
      ]);
      if (active) setCandidate({ application, profile, cv });
    }
    load().catch((err) => { if (active) setError(err); });
    return () => { active = false; };
  }, [applicationId, user.id, user.role]);

  if (user.role !== "EMPLOYER") return <p>Only employers can review candidates.</p>;
  if (error) return <p role="alert">{errorMessage(error)}</p>;
  if (!candidate) return <p>Loading...</p>;
  const { application, profile, cv } = candidate;

  return (
    <div className={styles.ProfilePage}>
      <ProfileCard variant="candidate" name={profile?.name || `Candidate #${application.userId}`}
        email={application.email} location={profile?.location} aboutMe={profile?.description} />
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
