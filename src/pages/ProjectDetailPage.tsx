import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Radio, Wifi, WifiOff } from "lucide-react";
import { api, getAccessToken, getApiError } from "../lib/api";
import type { Project, Task } from "../types";
import { Loader } from "../components/ui";
import TaskBoard from "../components/TaskBoard";

export default function ProjectDetailPage() {
  const { projectId = "" } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wsStatus, setWsStatus] = useState<"connecting" | "connected" | "disconnected">("disconnected");

  async function load() {
    const [p, t] = await Promise.all([
      api.get<Project>(`/projects/${projectId}`),
      api.get<Task[]>("/tasks", { params: { project_id: projectId } }),
    ]);
    setProject(p.data); setTasks(t.data);
  }

  useEffect(() => {
    let socket: WebSocket | null = null;
    let active = true;
    setLoading(true);
    load().catch(err => setError(getApiError(err))).finally(() => setLoading(false));

    const token = getAccessToken();
    if (token) {
      const apiUrl = new URL(import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1");
      const protocol = apiUrl.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${apiUrl.host}${apiUrl.pathname.replace(/\/$/, "")}/ws/projects/${projectId}?token=${encodeURIComponent(token)}`;
      setWsStatus("connecting");
      socket = new WebSocket(wsUrl);
      socket.onopen = () => active && setWsStatus("connected");
      socket.onclose = () => active && setWsStatus("disconnected");
      socket.onerror = () => active && setWsStatus("disconnected");
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.event === "task.created" || message.event === "task.updated" || message.event === "task.deleted") void load();
        } catch { /* Ignore non-JSON WebSocket messages. */ }
      };
    }
    return () => { active = false; socket?.close(); };
  }, [projectId]);

  if (loading) return <Loader />;
  if (error || !project) return <div className="alert-error">{error || "Project not found"} <Link to="/projects">Back to projects</Link></div>;

  return <div className="page-stack">
    <Link to="/projects" className="back-link"><ArrowLeft size={16}/> All projects</Link>
    <div className="detail-heading"><div><div className="eyebrow dark-eyebrow">PROJECT WORKSPACE</div><h2>{project.name}</h2><p className="muted">{project.description || "No project description."}</p></div><div className={`connection-pill ${wsStatus}`}><span/>{wsStatus === "connected" ? "Live connection" : wsStatus === "connecting" ? "Connecting" : "Offline"}</div></div>
    <TaskBoard projectId={projectId} tasks={tasks} onChanged={load}/>
  </div>;
}
