import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, Clock3, ListTodo } from "lucide-react";
import { api, getApiError } from "../lib/api";
import type { Project, Task } from "../types";
import { Loader } from "../components/ui";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.get<Task[]>("/tasks"), api.get<Project[]>("/projects")])
      .then(([t, p]) => { setTasks(t.data); setProjects(p.data); })
      .catch(e => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);
  const filtered = filter === "ALL" ? tasks : tasks.filter(t => t.status === filter);
  const projectName = (id: string) => projects.find(p => p.id === id)?.name || "Project";
  if (loading) return <Loader />;
  return <div className="page-stack">
    <div className="page-toolbar"><p className="muted">A complete view of everything on your plate.</p><div className="filter-tabs">{["ALL", "TODO", "IN_PROGRESS", "DONE"].map(f => <button key={f} className={filter === f ? "selected" : ""} onClick={() => setFilter(f)}>{f === "ALL" ? "All" : f === "TODO" ? "To do" : f === "IN_PROGRESS" ? "In progress" : "Done"}</button>)}</div></div>
    {error && <div className="alert-error">{error}</div>}
    <div className="panel task-table-panel"><div className="task-table-head"><span>Task</span><span>Project</span><span>Priority</span><span>Status</span><span>Due date</span></div>
      {filtered.length === 0 ? <div className="empty-inline"><ListTodo size={24}/><strong>No tasks found</strong><span>Tasks from your projects will appear here.</span></div> :
        filtered.map(task => <div className="task-table-row" key={task.id}><div className="task-table-title"><span className={`tiny-status ${task.status.toLowerCase()}`}/><strong>{task.title}</strong></div><Link to={`/projects/${task.project_id}`} className="table-project">{projectName(task.project_id)} <ArrowUpRight size={13}/></Link><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><span className={`status-label ${task.status.toLowerCase()}`}>{task.status.replace("_", " ")}</span><span className="muted">{task.due_date ? new Date(task.due_date).toLocaleDateString() : "—"}</span></div>)}
    </div>
  </div>;
}
