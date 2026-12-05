import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import styles from "./HomePage.module.css";
import cardStyles from "./EmployerHomePage.module.css";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import jobStyles from "./components/RecommandCard/JobCard.module.css";
import skillStyles from "../ProfilePage/components/CVInformationCard/TechnicalSkills.module.css";
import BookLogo from "./components/RecommandCard/assets/book-logo.svg?react";
import listStyles from "./components/RecommandCard/RecommandCard.module.css";
import typography from "../../Typography.module.css";
import { getCurrentCompanyPostings, getPostingApplicants } from "../../api/postings";
import { getProfile } from "../../api/profiles";
import { errorMessage, optionalResource } from "../../api/client";
import { skillLabel } from "../../components/skillLabel";

function EmployerHomePage() {
  const { user, company, profile } = useOutletContext();
  const [candidates, setCandidates] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!company) return [];
      const postings = await getCurrentCompanyPostings();
      const applications = (await Promise.all(postings.map((posting) => getPostingApplicants(posting.id)))).flat();
      const unique = new Map();
      for (const application of applications) {
        if (!unique.has(application.userId)) unique.set(application.userId, application);
      }
      return Promise.all([...unique.values()].map(async (application) => ({
        userId: application.userId,
        applicationId: application.id,
        profile: application.profileId == null ? null : await optionalResource(getProfile(application.profileId)),
      })));
    }
    load().then((data) => {
      if (active) setCandidates(data);
    }).catch((err) => {
      if (active) setError(err);
    });
    return () => { active = false; };
  }, [user.id, company]);

  return (
    <div className={styles.HomePage}>
      <div className={styles.employerProfile}>
        <ProfileCard variant="employer" name={profile?.name || user.accountName} email={user.email} phone={profile?.phone} location={profile?.location} />
        <Link className={styles.companyButton} to={company ? `/companies/${company.id}` : "/companies/new"}>
          {company ? company.name : "Create company"}
        </Link>
      </div>
      <section className={listStyles.RecommandCard} aria-label="Applicants">
        <div className={listStyles.header}>
          <BookLogo className={listStyles.headerIcon} />
          <h2 className={`${typography.heading1} ${listStyles.headerTitle}`}>Applicants</h2>
        </div>
        {error ? <p role="alert">{errorMessage(error)}</p> : candidates === null ? (
          <p className={listStyles.emptyMessage}>Loading applicants...</p>
        ) : (
          <div className={listStyles.jobsList}>
            {!candidates.length && <p className={listStyles.emptyMessage}>No applicants yet.</p>}
            {candidates.map(({ userId, applicationId, profile }) => (
              <article key={userId} className={jobStyles.jobCard}>
                <div className={jobStyles.companyInfo}>
                  <Link to={`/applications/${applicationId}/candidate`} className={cardStyles.avatar} aria-label={`View ${profile?.name || "candidate"} profile`}>{profile?.name?.trim().charAt(0).toUpperCase() || "?"}</Link>
                  <h3 className={typography.heading2}>{profile?.name || `Candidate #${userId}`}</h3>
                </div>
                <div>
                  <h4 className={typography.mainTextImportant}>About me</h4>
                  <p className={`${typography.mainText} ${cardStyles.description}`}>{profile?.description || "Not specified yet"}</p>
                </div>
                <div>
                  <h4 className={typography.mainTextImportant}>Technical Skills</h4>
                  <div className={skillStyles.skillsList}>
                    {profile?.skills?.length ? profile.skills.map((skill) => (
                      <span key={skill.id ?? skill.skillId} className={`${typography.mainTextImportant} ${skillStyles.skillPill}`}>
                        {skillLabel(skill.skillName, skill.yearsOfExperience)}
                      </span>
                    )) : <p className={listStyles.emptyMessage}>No skills specified yet.</p>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default EmployerHomePage;
