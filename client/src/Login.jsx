import { useState } from "react";
import { api } from "./api";
import Credit from "./Credit";

export default function Login({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = mode === "login" ? await api.login(form) : await api.register(form);
      localStorage.setItem("token", data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <form className="card" onSubmit={submit}>
        <h1>Pustak AI</h1>
        <p>{mode === "login" ? "Welcome back, let's get studying" : "Create an account to chat with your notes"}</p>
        {mode === "register" && (
          <input className="field" placeholder="Name" value={form.name} onChange={set("name")} required />
        )}
        <input className="field" type="email" placeholder="Email" value={form.email} onChange={set("email")} required />
        <input className="field" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={set("password")} required />
        {error && <div className="err">{error}</div>}
        <button className="primary" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
        </button>
        <button type="button" className="link" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>
        <Credit style={{ marginTop: 14 }} />
      </form>
    </div>
  );
}
