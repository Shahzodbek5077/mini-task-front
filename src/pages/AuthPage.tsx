import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CheckCircle2, Layers3, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../lib/api";
import { Button, Input } from "../components/ui";

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) await register(fullName, email, password);
      else await login(email, password);
      navigate("/");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-brand"><div className="brand-mark">M</div>minitask</div>
        <div className="visual-copy">
          <div className="eyebrow">MAKE WORK FLOW</div>
          <h1>Good work<br/>starts with<br/><em>good focus.</em></h1>
          <p>Bring your projects, people, and daily work together in one calm workspace.</p>
          <div className="visual-points"><span><CheckCircle2 size={17}/> Clear priorities</span><span><CheckCircle2 size={17}/> Shared progress</span><span><CheckCircle2 size={17}/> Less busywork</span></div>
        </div>
        <div className="visual-footer">MINITASK WORKSPACE · SIMPLE BY DESIGN</div>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><div className="brand-mark">M</div>minitask</div>
          <div className="auth-icon"><Layers3 size={22}/></div>
          <div className="eyebrow dark-eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</div>
          <h2>{isRegister ? "Create your account" : "Sign in to MiniTask"}</h2>
          <p className="muted">{isRegister ? "Start organizing your work in minutes." : "Enter your details to access your workspace."}</p>
          <form onSubmit={submit} className="auth-form">
            {isRegister && <label>Full name<Input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your name" required minLength={2}/></label>}
            <label>Email address<Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required/></label>
            <label>Password<Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={isRegister ? 8 : 1}/></label>
            {error && <div className="alert-error">{error}</div>}
            <Button type="submit" loading={busy} className="auth-submit">{isRegister ? "Create account" : "Sign in"} <span>→</span></Button>
          </form>
          <div className="auth-switch">{isRegister ? "Already have an account?" : "New to MiniTask?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></div>
          <div className="secure-note"><LockKeyhole size={14}/> Your workspace is private and secure</div>
        </div>
      </div>
    </div>
  );
}
