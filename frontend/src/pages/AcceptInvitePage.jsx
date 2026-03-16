// src\pages\AcceptInvitePage.jsx
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/auth.js";
import { useAuthStore } from "../store/authStore.js";
import { Input, Button } from "../components/ui/index.js";
import { AuthLayout } from "./LoginPage.jsx";
import { toast } from "../store/toastStore.js";

export function AcceptInvitePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.acceptInvite({ token: params.get("token"), password });
      setAuth(res.data.user, res.data.accessToken);
      toast.success("Welcome to the team");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Accept your invitation">
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input label="Set your password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters" />
        <Button type="submit" loading={loading} fullWidth>Accept & Sign in</Button>
      </form>
    </AuthLayout>
  );
}