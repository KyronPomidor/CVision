import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import styles from "./CompanyProfilePage.module.css";
import CompanyHeaderCard from "./components/CompanyHeaderCard/CompanyHeaderCard";
import AboutCard from "./components/AboutCard/AboutCard";
import CompanyDetailsCard from "./components/CompanyDetailsCard/CompanyDetailsCard";
import JobOffersCard from "../../components/JobOffersCard/JobOffersCard";
import GalleryCard from "../../components/GalleryCard/GalleryCard";
import { getCompany, createCompany, updateCompany, uploadCompanyPicture } from "../../api/companies";
import { getCompanyMatches, getCurrentCompanyPostings } from "../../api/postings";
import { mapCompany, mapPosting } from "../../api/mappers";
import { errorMessage } from "../../api/client";

function CompanyProfilePage() {
  const { companyId } = useParams();
  const { user, company: ownCompany, setAccount } = useOutletContext();
  const navigate = useNavigate();
  const creating = companyId === "new";
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(!creating);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [draft, setDraft] = useState(creating ? { name: "", description: "", location: "", details: {} } : null);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const fileInput = useRef(null);
  const editing = draft !== null;
  const owner = user.role === "EMPLOYER" && (creating || company?.userId === user.id);

  useEffect(() => {
    if (creating) return;
    let active = true;
    async function load() {
      const data = await getCompany(companyId);
      let postings = [];
      if (user.role === "EMPLOYEE") postings = await getCompanyMatches(companyId);
      else if (data.userId === user.id) postings = await getCurrentCompanyPostings();
      if (active) {
        setCompany(data);
        setJobs(postings.filter((posting) => String(posting.company.id) === companyId).map(mapPosting));
      }
    }
    load().catch((err) => { if (active) setError(err); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [companyId, creating, user.id, user.role]);

  useEffect(() => {
    if (!logoPreview) return;
    return () => URL.revokeObjectURL(logoPreview);
  }, [logoPreview]);

  function cancel() {
    setDraft(null);
    setLogoFile(null);
    setLogoPreview(null);
    setActionError(null);
    if (creating) navigate(company?.id ? `/companies/${company.id}` : "/");
  }

  function changeDetails(key, value) {
    setDraft((previous) => ({ ...previous, details: { ...previous.details, [key]: value } }));
  }

  async function save(event) {
    event.preventDefault();
    if (!editing || !owner || saving) return;
    setSaving(true);
    setActionError(null);
    let detailsSaved = false;
    try {
      const details = { ...draft.details };
      for (const key of ["size", "founded"]) details[key] = details[key] === "" || details[key] == null ? null : Number(details[key]);
      const request = {
        name: draft.name.trim(), description: draft.description?.trim() || "", location: draft.location?.trim() || "",
        logo: company?.logo || null, photos: company?.photos || [], details,
      };
      let saved = await (company?.id ? updateCompany(request) : createCompany(request));
      detailsSaved = true;
      setCompany(saved);
      setAccount((previous) => ({ ...previous, company: saved }));
      if (logoFile) {
        saved = await uploadCompanyPicture(logoFile);
        if (saved.pictureUrl) saved = { ...saved, pictureUrl: `${saved.pictureUrl}?v=${Date.now()}` };
        setCompany(saved);
        setAccount((previous) => ({ ...previous, company: saved }));
      }
      setDraft(null);
      setLogoFile(null);
      setLogoPreview(null);
      if (creating) navigate(`/companies/${saved.id}`, { replace: true });
    } catch (err) {
      setActionError(detailsSaved ? `Company details saved, but the logo could not be uploaded. ${errorMessage(err)}` : errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (creating && user.role !== "EMPLOYER") return <p>Only employers can create a company.</p>;
  if (creating && ownCompany && !company) return <p>You already have a company. <a href={`/companies/${ownCompany.id}`}>View company</a></p>;
  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{errorMessage(error)}</p>;
  if (!creating && !company) return <p>Company not found.</p>;
  const displayed = mapCompany(editing ? { ...company, ...draft } : company);

  return (
    <form className={`${styles.CompanyProfilePage} ${editing ? styles.editing : ""}`} onSubmit={save}>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) {
          setLogoFile(file);
          setLogoPreview(URL.createObjectURL(file));
        }
      }} />
      <div className={styles.column}>
        <CompanyHeaderCard name={displayed.name} logo={logoPreview || displayed.logo} category={displayed.category}
          editing={editing} saving={saving} onNameChange={(name) => setDraft({ ...draft, name })}
          onUploadLogo={() => fileInput.current.click()} />
        <AboutCard name={displayed.name || "company"} description={displayed.description} perks={[]}
          editing={editing} saving={saving} onChange={(description) => setDraft({ ...draft, description })} />
        {displayed.gallery.length > 0 && <GalleryCard gallery={displayed.gallery} />}
        {owner && <div className={styles.actions}>
          {editing ? <>
            <button key="save" type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            <button type="button" className={styles.cancel} onClick={cancel} disabled={saving}>Cancel</button>
          </> : <button key="edit" type="button" onClick={(event) => {
            event.preventDefault();
            setDraft({ ...company, details: { ...company.details } });
          }}>Edit</button>}
        </div>}
        {actionError && <p role="alert">{actionError}</p>}
      </div>
      <div className={styles.column}>
        <CompanyDetailsCard details={displayed.details} editing={editing} saving={saving}
          onChange={changeDetails} location={displayed.location}
          onLocationChange={(location) => setDraft({ ...draft, location })} />
        {(jobs.length > 0 || owner && company?.id) && <JobOffersCard name={displayed.name} logo={displayed.logo} jobs={jobs}
          onCreate={owner && company?.id && !editing ? () => navigate("/jobs/new") : undefined} />}
        {user.role === "EMPLOYEE" && <p>Postings shown are limited to your matched opportunities.</p>}
      </div>
    </form>
  );
}

function CompanyProfileRoute() {
  const { companyId } = useParams();
  return <CompanyProfilePage key={companyId} />;
}

export default CompanyProfileRoute;
