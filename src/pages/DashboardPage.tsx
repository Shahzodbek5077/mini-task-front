import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, CheckCircle2, CircleDashed, Clock3, FolderKanban, Plus, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { api, getApiError } from "../lib/api";
import type { Project, Task } from "../types";
import { Button, EmptyState, Loader } from "../components/ui";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get<Project[]>("/projects"), api.get<Task[]>("/tasks")])
      .then(([p, t]) => { setProjects(p.data); setTasks(t.data); })
      .catch(err => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const completed = useMemo(() => tasks.filter(t => t.status === "DONE").length, [tasks]);
  const inProgress = useMemo(() => tasks.filter(t => t.status === "IN_PROGRESS").length, [tasks]);
  const todo = useMemo(() => tasks.filter(t => t.status === "TODO").length, [tasks]);

  if (loading) return <Loader />;
  return (
    <div className="page-stack">
      {error && <div className="alert-error">{error}</div>}
      <section className="welcome-banner">
        <div><div className="welcome-kicker"><Sparkles size={14}/> YOUR WORKSPACE AT A GLANCE</div><h2>Make today count.</h2><p>A little progress every day adds up to big results.</p></div>
        <div className="banner-art"><div className="art-card"><div className="art-line long"/><div className="art-line"/><div className="art-check"><CheckCircle2 size={18}/> Task completed</div></div><div className="art-orb"/></div>
      </section>
      <section className="stats-grid">
        <StatCard icon={<FolderKanban size={19}/>} label="Total projects" value={projects.length} tone="violet"/>
        <StatCard icon={<CircleDashed size={19}/>} label="To do" value={todo} tone="blue"/>
        <StatCard icon={<Clock3 size={19}/>} label="In progress" value={inProgress} tone="amber"/>
        <StatCard icon={<CheckCircle2 size={19}/>} label="Completed" value={completed} tone="green"/>
      </section>
      <section className="content-grid">
        <div className="panel">
          <div className="panel-heading"><div><h3>Recent projects</h3><p>Your active workspaces</p></div><Link to="/projects" className="text-link">View all <ArrowUpRight size={15}/></Link></div>
          {projects.length === 0 ? <EmptyState title="No projects yet" description="Create your first project to start organizing tasks." action={<Link to="/projects" className="btn btn-primary">Create project</Link>}/> :
            <div className="project-list">{projects.slice(0, 5).map((project, i) => <Link className="project-row" to={`/projects/${project.id}`} key={project.id}><div className={`project-icon color-${i % 4}`}><FolderKanban size={18}/></div><div className="project-row-info"><strong>{project.name}</strong><span>{project.description || "No description"}</span></div><ArrowUpRight size={16} className="row-arrow"/></Link>)}</div>}
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h3>Task progress</h3><p>Across all your projects</p></div></div>
          <div className="progress-number">{completed}<span>/{tasks.length}</span></div><p className="muted small-copy">Tasks completed</p>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${tasks.length ? completed / tasks.length * 100 : 0}%` }}/></div>
          <div className="progress-legend"><span><i className="dot dot-green"/> Done <b>{completed}</b></span><span><i className="dot dot-blue"/> Active <b>{inProgress}</b></span><span><i className="dot dot-gray"/> To do <b>{todo}</b></span></div>
          <Link to="/tasks" className="btn btn-secondary full-width">Explore tasks <ArrowUpRight size={15}/></Link>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: ReactNode; label: string; value: number; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div></div>;
}
