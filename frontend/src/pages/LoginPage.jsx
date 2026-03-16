import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth.js";
import { useAuthStore } from "../store/authStore.js";
import { useTenantStore } from "../store/tenantStore.js";
import { Input, Button } from "../components/ui/index.js";
import { getFieldError } from "../utils/apiError.js";
import { toast } from "../store/toastStore.js";

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const setTenant = useTenantStore((s) => s.setTenant);
  const [form, setForm] = useState({ slug: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(null);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErrors(null);
    try {
      const res = await authApi.login(
        { email: form.email, password: form.password },
        form.slug
      );
      setAuth(res.data.user, res.data.accessToken);
      if (res.data.tenant) setTenant(res.data.tenant);
      navigate("/dashboard");
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Sign in to your workspace">
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 16 }}
      >
        <Input
          label="Workspace Slug"
          required
          value={form.slug}
          onChange={(e) => set("slug", e.target.value.toLowerCase().trim())}
          placeholder="acme"
          hint="The slug you chose when registering"
          error={getFieldError(errors, "slug")}
        />
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          error={getFieldError(errors, "email")}
        />
        <Input
          label="Password"
          type="password"
          required
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          error={getFieldError(errors, "password")}
        />
        <Button type="submit" loading={loading} fullWidth>
          Sign in
        </Button>
      </form>
      <p
        style={{
          textAlign: "center",
          fontSize: 14,
          color: "var(--color-text-muted)",
          marginTop: 16,
        }}
      >
        No account?{" "}
        <Link to="/register">Create a workspace</Link>
      </p>
    </AuthLayout>
  );
}

export function AuthLayout({ title, children }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-bg)",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: "var(--color-primary)",
              marginBottom: 8,
            }}
          >
            VPT
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>{title}</h1>
        </div>
        <div
          style={{
            background: "var(--color-surface)",
            borderRadius: "var(--radius-lg)",
            padding: 32,
            boxShadow: "var(--shadow-md)",
            border: "1px solid var(--color-border)",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}