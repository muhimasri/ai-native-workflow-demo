// Legacy contact form. Predates the current conventions; see .claude/rules/legacy-areas.md.
import { useEffect, useState } from "react";

export default function OldContactForm(props) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  useEffect(() => {
    if (!props.submitted) return;
    fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
      .then((r) => r.json())
      .then((json) => setData(json))
      .catch((e) => console.log(e));
  }, [props.submitted]);

  return (
    <div>
      <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      {data && !data.success && <div style={{ color: "red" }}>{data.error}</div>}
    </div>
  );
}
