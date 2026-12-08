import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { FolderKanban, Plus, Search, MoreHorizontal, Pencil, Trash2, Users, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { api, getApiError } from "../lib/api";
import type { Project } from "../types";
import { Button, EmptyState, Input, Loader, Modal } from "../components/ui";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | "member" | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("MEMBER");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try { const { data } = await api.get<Project[]>("/projects"); setProjects(data); }
    catch (e) { setError(getApiError(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const filtered = projects.filter(p => `${p.name} ${p.description || ""}`.toLowerCase().includes(query.toLowerCase()));

  function openCreate() { setSelected(null); setName(""); setDescription(""); setError(""); setModal("create"); }
  function openEdit(project: Project) { setSelected(project); setName(project.name); setDescription(project.description || ""); setError(""); setModal("edit"); }
  function openMember(project: Project) { setSelected(project); setMemberEmail(""); setMemberRole("MEMBER"); setError(""); setModal("member"); }

  async function saveProject(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (modal === "edit" && selected) await api.put(`/projects/${selected.id}`, { name, description: description || null });
      else await api.post("/projects", { name, description: description || null });
      setModal(null); await load();
    } catch (err) { setError(getApiError(err)); } finally { setBusy(false); }
  }

  async function addMember(e: FormEvent) {
    e.preventDefault(); if (!selected) return; setBusy(true); setError("");
    try {
      await api.post(`/projects/${selected.id}/members`, { email: memberEmail, role: memberRole });
      setModal(null);
    } catch (err) { setError(getApiError(err)); } finally { setBusy(false); }
  }

  async function removeProject(project: Project) {
    if (!window.confirm(`Delete "${project.name}" and its tasks? This cannot be undone.`)) return;
    try { await api.delete(`/projects/${project.id}`); await load(); }
    catch (err) { setError(getApiError(err)); }
  }

  if (loading) return <Loader />;
  return (
    <div className="page-stack">
      <div className="page-toolbar"><div><p className="muted">Organize your work into focused spaces.</p></div><Button onClick={openCreate}><Plus size={17}/> New project</Button></div>
      {error && !modal && <div className="alert-error">{error}</div>}
      <div className="search-wrap"><Search size={17}/><Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search projects..."/></div>
      {filtered.length === 0 ? <div className="panel"><EmptyState title={query ? "No matching projects" : "Your first project starts here"} description={query ? "Try a different search term." : "Create a project and invite teammates to collaborate."} action={!query && <Button onClick={openCreate}><Plus size={16}/> Create project</Button>}/></div> :
        <div className="project-cards">{filtered.map((project, i) => <article className="project-card" key={project.id}>
          <div className="project-card-top"><div className={`project-icon color-${i % 4}`}><FolderKanban size={20}/></div><div className="menu-actions"><button className="icon-btn" title="Add member" onClick={() => openMember(project)}><Users size={17}/></button><button className="icon-btn" title="Edit project" onClick={() => openEdit(project)}><Pencil size={16}/></button><button className="icon-btn danger-text" title="Delete project" onClick={() => removeProject(project)}><Trash2 size={16}/></button></div></div>
          <Link to={`/projects/${project.id}`} className="project-card-title">{project.name}<ArrowUpRight size={16}/></Link>
          <p>{project.description || "No description provided."}</p>
          <div className="project-card-foot"><span><Users size={14}/> Workspace</span><span>Created {new Date(project.created_at).toLocaleDateString()}</span></div>
        </article>)}</div>}
      {modal && <Modal title={modal === "create" ? "Create project" : modal === "edit" ? "Edit project" : "Add project member"} onClose={() => setModal(null)}>
        {modal === "member" ? <form className="modal-form" onSubmit={addMember}><p className="muted">Invite an existing MiniTask user to <b>{selected?.name}</b>.</p><label>Email address<Input type="email" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} placeholder="teammate@example.com" required/></label><label>Role<select className="input" value={memberRole} onChange={e => setMemberRole(e.target.value)}><option value="MEMBER">Member</option><option value="ADMIN">Admin</option></select></label>{error && <div className="alert-error">{error}</div>}<div className="modal-actions"><Button variant="secondary" type="button" onClick={() => setModal(null)}>Cancel</Button><Button type="submit" loading={busy}>Add member</Button></div></form> :
          <form className="modal-form" onSubmit={saveProject}><label>Project name<Input value={name} onChange={e => setName(e.target.value)} placeholder="Website redesign" minLength={2} maxLength={150} required/></label><label>Description<textarea className="input textarea" value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this project about?" rows={4}/></label>{error && <div className="alert-error">{error}</div>}<div className="modal-actions"><Button variant="secondary" type="button" onClick={() => setModal(null)}>Cancel</Button><Button type="submit" loading={busy}>{modal === "edit" ? "Save changes" : "Create project"}</Button></div></form>}
      </Modal>}
    </div>
  );
}
