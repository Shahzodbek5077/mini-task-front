import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Plus, Search, Trash2, CalendarDays, Circle, Clock3, CheckCircle2 } from "lucide-react";
import { api, getApiError } from "../lib/api";
import type { Task, TaskPriority, TaskStatus } from "../types";
import { Button, EmptyState, Input, Modal } from "./ui";

const columns: { status: TaskStatus; title: string; icon: ReactNode; tone: string }[] = [
  { status: "TODO", title: "To do", icon: <Circle size={16}/>, tone: "todo" },
  { status: "IN_PROGRESS", title: "In progress", icon: <Clock3 size={16}/>, tone: "progress" },
  { status: "DONE", title: "Done", icon: <CheckCircle2 size={16}/>, tone: "done" },
];

export default function TaskBoard({ projectId, tasks, onChanged }: { projectId: string; tasks: Task[]; onChanged: () => Promise<void> }) {
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const filtered = useMemo(() => tasks.filter(t => `${t.title} ${t.description || ""}`.toLowerCase().includes(query.toLowerCase())), [tasks, query]);

  async function createTask(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await api.post("/tasks", { title, description: description || null, project_id: projectId, priority, due_date: dueDate ? new Date(dueDate).toISOString() : null });
      setModal(false); setTitle(""); setDescription(""); setPriority("MEDIUM"); setDueDate(""); await onChanged();
    } catch (err) { setError(getApiError(err)); } finally { setBusy(false); }
  }

  async function changeStatus(task: Task, status: TaskStatus) {
    try { await api.patch(`/tasks/${task.id}`, { status }); await onChanged(); }
    catch (err) { setError(getApiError(err)); }
  }

  async function removeTask(task: Task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try { await api.delete(`/tasks/${task.id}`); await onChanged(); }
    catch (err) { setError(getApiError(err)); }
  }

  return <div className="board-section">
    <div className="board-toolbar"><div className="search-wrap compact"><Search size={16}/><Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a task..."/></div><Button onClick={() => { setError(""); setModal(true); }}><Plus size={16}/> Add task</Button></div>
    {error && <div className="alert-error">{error}</div>}
    {tasks.length === 0 ? <div className="panel"><EmptyState title="No tasks in this project" description="Add the first task and start moving work forward." action={<Button onClick={() => setModal(true)}><Plus size={16}/> Add first task</Button>}/></div> :
      <div className="kanban-grid">{columns.map(column => {
        const items = filtered.filter(task => task.status === column.status);
        return <section className="kanban-column" key={column.status}><div className="column-heading"><div className={`column-icon ${column.tone}`}>{column.icon}</div><strong>{column.title}</strong><span className="count">{items.length}</span></div>
          <div className="task-stack">{items.map(task => <article className="task-card" key={task.id}><div className="task-card-top"><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><button className="icon-btn danger-text" title="Delete task" onClick={() => removeTask(task)}><Trash2 size={15}/></button></div><h4>{task.title}</h4>{task.description && <p>{task.description}</p>}{task.due_date && <div className="task-date"><CalendarDays size={13}/>{new Date(task.due_date).toLocaleDateString()}</div>}<div className="task-card-foot"><select aria-label="Change task status" className="status-select" value={task.status} onChange={e => changeStatus(task, e.target.value as TaskStatus)}><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option></select><div className="task-avatar">{task.assignee_id ? "A" : "—"}</div></div></article>)}
            {items.length === 0 && <div className="column-empty">No tasks here yet</div>}
          </div>
        </section>;
      })}</div>}
    {modal && <Modal title="Create a task" onClose={() => setModal(false)}><form className="modal-form" onSubmit={createTask}><label>Task title<Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Prepare project brief" required maxLength={200}/></label><label>Description<textarea className="input textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Add more details..."/></label><div className="form-row"><label>Priority<select className="input" value={priority} onChange={e => setPriority(e.target.value as TaskPriority)}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label>Due date<Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}/></label></div>{error && <div className="alert-error">{error}</div>}<div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Button><Button type="submit" loading={busy}>Create task</Button></div></form></Modal>}
  </div>;
}
