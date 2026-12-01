import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useOutletContext, useSearchParams } from "react-router-dom";
import styles from "./JobPostingPage.module.css";
import JobPostingEditor from "./JobPostingEditor";
import JobHeader from "./components/JobHeader/JobHeader";
import JobDescription from "./components/JobDescription/JobDescription";
import Sidebar from "./components/Sidebar/Sidebar";
import GalleryCard from "../../components/GalleryCard/GalleryCard";
import JobOffersCard from "../../components/JobOffersCard/JobOffersCard";
import {
  getJobPosting,
  getCurrentCompanyPostings,
  getCompanyMatches,
  getPostingApplicants,
  updateRequiredYears,
} from "../../api/postings";
import { createApplication, getCurrentApplications } from "../../api/applications";
import { getProfile } from "../../api/profiles";
import typography from "../../Typography.module.css";
import { getCurrentCV } from "../../api/cv";
import { errorMessage, optionalResource } from "../../api/client";
import { useJobActivity } from "../../api/jobActivity";
import { mapPosting } from "../../api/mappers";

function JobPostingPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useOutletContext();
  const { saved, toggleSaved } = useJobActivity(user.id);
  const [applied, setApplied] = useState([]);
  const [job, setJob] = useState(null);
  const [companyJobs, setCompanyJobs] = useState([]);
  const [applicants, setApplicants] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const posting = mapPosting(await getJobPosting(jobId));
      if (active) setJob(posting);
      if (user.role === "EMPLOYER" && posting.company.userId === user.id) {
        const [others, applications] = await Promise.all([
          getCurrentCompanyPostings(),
          getPostingApplicants(jobId),
        ]);
        const enriched = await Promise.all(applications.map(async (application) => ({
          ...application,
          profile: application.profileId == null ? null : await optionalResource(getProfile(application.profileId)),
        })));
        if (active) {
          setCompanyJobs(others.filter((item) => item.id !== posting.id).map(mapPosting));
          setApplicants(enriched);
        }
      } else if (user.role === "EMPLOYEE") {
        const [matches, applications] = await Promise.all([
          getCompanyMatches(posting.company.id),
          getCurrentApplications(),
        ]);
        if (active) {
          setApplied(applications.map((application) => application.jobPostingId));
        }
        if (active)
          setCompanyJobs(
            matches
              .filter((item) => item.company.id === posting.company.id && item.id !== posting.id)
              .map(mapPosting),
          );
      }
    }
    load()
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [jobId, user.id, user.role]);

  async function apply() {
    if (applying || applied.includes(job.id) || job.status === "CLOSED") return;
    setApplying(true);
    setMessage(null);
    try {
      const cv = await getCurrentCV();
      await createApplication({ jobPostingId: job.id, cvId: cv.id, status: "APPLIED" });
      setApplied((previous) => [...previous, job.id]);
      setMessage("Application submitted.");
    } catch (err) {
      setMessage(
        err.response?.status === 404
          ? "Upload a CV on your profile before applying."
          : errorMessage(err),
      );
    } finally {
      setApplying(false);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{errorMessage(error)}</p>;
  if (!job) return <p>Job not found.</p>;
  const owner = user.role === "EMPLOYER" && job.company.userId === user.id;
  if (owner && searchParams.get("edit") === "true") return <JobPostingEditor posting={job} />;

  return (
    <div className={styles.page}>
      <JobHeader
        className={`${styles.card} ${styles.jobHeader}`}
        logo={job.logo}
        jobName={job.title}
        companyName={job.company.name}
        companyId={job.company.id}
      />
      <JobDescription
        className={`${styles.card} ${styles.jobDescription}`}
        skills={job.skills}
        onSaveYears={user.role === "EMPLOYER" && job.company.userId === user.id
          ? async (skillId, years) => setJob(mapPosting(await updateRequiredYears(job.id, skillId, years)))
          : undefined}
        onApply={user.role === "EMPLOYEE" ? apply : undefined}
        applying={applying}
        applied={applied.includes(job.id)}
        closed={job.status === "CLOSED"}
        isStarred={saved.includes(job.id)}
        onToggleStar={user.role === "EMPLOYEE" ? () => toggleSaved(job.id) : undefined}
        onEdit={owner ? () => navigate(`/jobs/${job.id}?edit=true`) : undefined}
        description={job.description}
      />
      <Sidebar className={`${styles.sidebar}`} data={job.details} perks={[]} />
      {job.gallery.length > 0 && (
        <GalleryCard className={styles.companyGallery} gallery={job.gallery} />
      )}
      {message && <p role="status">{message}</p>}
      {user.role === "EMPLOYER" && job.company.userId === user.id && (
        <section className={`${styles.card} ${styles.applications}`}>
          <h2 className={typography.heading2}>Applications</h2>
          {applicants === null ? (
            <p>Loading applications...</p>
          ) : applicants.length ? (
            applicants.map((application) => (
              <article key={application.id} className={styles.applicant}>
                <Link to={`/applications/${application.id}/candidate`} className={styles.avatar}
                  aria-label={`View ${application.profile?.name || "candidate"} profile`}>
                  {application.profile?.name?.trim().charAt(0).toUpperCase() || "?"}
                </Link>
                <div className={styles.applicantInfo}>
                  <h3 className={typography.mainTextImportant}>{application.profile?.name || `Candidate #${application.userId}`}</h3>
                  {application.email && <a href={`mailto:${application.email}`}>{application.email}</a>}
                </div>
                <span className={styles.applicationStatus}>{application.status === "APPLIED" ? "Applied" : application.status}</span>
              </article>
            ))
          ) : (
            <p>No applications yet.</p>
          )}
        </section>
      )}
      {(companyJobs.length > 0 || user.role === "EMPLOYER" && job.company.userId === user.id) && (
        <JobOffersCard
          className={`${styles.card} ${styles.jobOffers} `}
          name={job.company.name}
          logo={job.logo}
          jobs={companyJobs}
          onCreate={user.role === "EMPLOYER" && job.company.userId === user.id ? () => navigate("/jobs/new") : undefined}
        />
      )}
    </div>
  );
}

function JobPostingRoute() {
  const { jobId } = useParams();
  const [searchParams] = useSearchParams();
  return jobId === "new" ? <JobPostingEditor /> : <JobPostingPage key={`${jobId}-${searchParams.get("edit")}`} />;
}

export default JobPostingRoute;
