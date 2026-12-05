import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import styles from "./JobPostingPage.module.css";
import editorStyles from "./JobPostingEditor.module.css";
import descriptionStyles from "./components/JobDescription/JobDescription.module.css";
import typography from "../../Typography.module.css";
import JobHeader from "./components/JobHeader/JobHeader";
import Sidebar from "./components/Sidebar/Sidebar";
import { createJobPosting, updateJobPosting } from "../../api/postings";
import { getAllSkills } from "../../api/skills";
import { errorMessage } from "../../api/client";
import { mapCompany } from "../../api/mappers";

function JobPostingEditor({ posting }) {
  const { user, company } = useOutletContext();
  const navigate = useNavigate();
  const [title, setTitle] = useState(posting?.title || "");
  const [description, setDescription] = useState(posting?.description || "");
  const [details, setDetails] = useState({ experience: 0, ...posting?.details });
  const [skills, setSkills] = useState(null);
  const [requirements, setRequirements] = useState(() => Object.fromEntries(
    (posting?.skills || []).map((skill) => [skill.id, skill.yearsOfExperience ?? 0]),
  ));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [skillsError, setSkillsError] = useState(null);

  useEffect(() => {
    if (user.role !== "EMPLOYER" || !company) return;
    let active = true;
    getAllSkills().then((data) => { if (active) setSkills(data); })
      .catch((err) => { if (active) setSkillsError(err); });
    return () => { active = false; };
  }, [user.role, company]);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const request = {
        title: title.trim(), description: description.trim(),
        details: {
          ...details,
          jobType: details.jobType || null,
          schedule: details.schedule || null,
          workSetting: details.workSetting || null,
          salary: details.salary === "" || details.salary == null ? null : Number(details.salary),
          experience: Number(details.experience),
        },
        requiredYearsBySkill: Object.fromEntries(Object.entries(requirements).map(([id, years]) => [id, Number(years)])),
      };
      const saved = await (posting ? updateJobPosting(posting.id, request) : createJobPosting(request));
      navigate(`/jobs/${saved.id}`, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (user.role !== "EMPLOYER") return <p>Only employers can create job postings.</p>;
  if (!company) return <p>Create your company first. <Link to="/companies/new">Create company</Link></p>;
  const displayedCompany = mapCompany(company);

  return (
    <form className={`${styles.page} ${editorStyles.editor}`} onSubmit={save}>
      <JobHeader className={`${styles.card} ${styles.jobHeader}`} logo={displayedCompany.logo}
        jobName={title} companyName={company.name} companyId={company.id}
        editing saving={saving} onNameChange={setTitle} />
      <div className={`${styles.card} ${styles.jobDescription} ${descriptionStyles.container}`}>
        <h2 className={typography.heading2}>Job Description</h2>
        <textarea aria-label="Job description" placeholder="Describe the role and responsibilities" rows={8}
          className={typography.mainText} value={description} maxLength={10000}
          onChange={(event) => setDescription(event.target.value)} disabled={saving} />
        <h3 className={typography.mainTextImportant}>Necessary Skills</h3>
        {skillsError ? <p role="alert">{errorMessage(skillsError)}</p> : skills === null ? <p>Loading skills...</p> : (
          <select aria-label="Add required skill" value="" disabled={saving || Object.keys(requirements).length >= 50}
            onChange={(event) => {
              if (event.target.value) setRequirements({ ...requirements, [event.target.value]: 0 });
            }}>
            <option value="">Add a skill</option>
            {skills.filter((skill) => !(skill.id in requirements)).map((skill) => (
              <option key={skill.id} value={skill.id}>{skill.name}</option>
            ))}
          </select>
        )}
        <div className={descriptionStyles.skillsRow}>
          {Object.entries(requirements).map(([id, years]) => (
            <div className={`${descriptionStyles.skillPill} ${editorStyles.requirement}`} key={id}>
              <label>{skills?.find((skill) => String(skill.id) === id)?.name} · Required years
                <input type="number" min="0" max="60" step="1" required value={years} disabled={saving}
                  aria-label={`Required years for ${skills?.find((skill) => String(skill.id) === id)?.name}`}
                  onChange={(event) => setRequirements({ ...requirements, [id]: event.target.value })} />
              </label>
              <button type="button" aria-label={`Remove ${skills?.find((skill) => String(skill.id) === id)?.name}`} disabled={saving}
                onClick={() => setRequirements((previous) => Object.fromEntries(Object.entries(previous).filter(([key]) => key !== id)))}>×</button>
            </div>
          ))}
        </div>
        <div className={editorStyles.actions}>
          <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
          <button type="button" className={editorStyles.cancel} disabled={saving}
            onClick={() => navigate(posting ? `/jobs/${posting.id}` : `/companies/${company.id}`)}>Cancel</button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
      <Sidebar className={styles.sidebar} data={details} perks={[]} editing saving={saving}
        onChange={(key, value) => setDetails({ ...details, [key]: value })} />
    </form>
  );
}

export default JobPostingEditor;
