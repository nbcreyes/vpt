import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth.js";
import { useAuthStore } from "../store/authStore.js";
import { Input, Button } from "../components/ui/index.js";
import { AuthLayout } from "./LoginPage.jsx";
import { getFieldError } from "../utils/apiError.js";
import { toast } from "../store/toastStore.js";

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ name: "", slug: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(null);

  function set(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "name" && !f.slug) {
        next.slug = value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErrors(null);
    try {
      const res = await authApi.register(form);
      setAuth(res.data.user, res.data.accessToken);
      toast.success("Workspace created successfully");
      navigate("/dashboard");
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your workspace">
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input label="Organisation Name" required value={form.name} onChange={(e) => set("name", e.target.value)} error={getFieldError(errors, "name")} />
        <Input label="Slug" required value={form.slug} onChange={(e) => set("slug", e.target.value)} hint="Used as your workspace identifier" error={getFieldError(errors, "slug")} />
        <Input label="Admin Email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} error={getFieldError(errors, "email")} />
        <Input label="Password" type="password" required value={form.password} onChange={(e) => set("password", e.target.value)} hint="At least 8 characters" error={getFieldError(errors, "password")} />
        <Button type="submit" loading={loading} fullWidth>Create workspace</Button>
      </form>
      <p style={{ textAlign: "center", fontSize: 14, color: "var(--color-text-muted)", marginTop: 16 }}>
        Already have a workspace? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}