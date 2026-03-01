import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Editor from "./pages/Editor";
import Designer from "./pages/Designer";
import Admin from "./pages/Admin";
import { User, BusinessProfile } from "./types";

const USER_STORAGE_KEY = "brandflow_user";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (stored) {
      try {
        const u = JSON.parse(stored) as User;
        setUser(u);
        fetch(`/api/user/${u.id}`)
          .then((res) => res.json())
          .then((data) => data.profile && setProfile(data.profile))
          .catch(() => { });
      } catch {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
  }, []);

  const loginWithEmail = async (email: string, name: string, role?: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, role: role || "user" }),
      });
      if (!res.ok) throw new Error("Login failed");
      const data = await res.json();
      setUser(data);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data));
      const profileRes = await fetch(`/api/user/${data.id}`);
      const profileData = await profileRes.json();
      if (profileData.profile) setProfile(profileData.profile);
    } catch (err) {
      console.error(err);
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  return (
    <Router>
      <Layout user={user} logout={logout}>
        <Routes>
          <Route path="/" element={<Home login={loginWithEmail} user={user} loading={loading} />} />
          <Route
            path="/dashboard"
            element={user ? <Dashboard user={user} profile={profile} setProfile={setProfile} /> : <Navigate to="/" />}
          />
          <Route
            path="/editor/:templateId"
            element={user ? <Editor user={user} profile={profile} /> : <Navigate to="/" />}
          />
          <Route
            path="/designer"
            element={user?.role === 'designer' || user?.role === 'admin' ? <Designer user={user} profile={profile} /> : <Navigate to="/" />}
          />
          <Route
            path="/admin"
            element={user?.role === 'admin' ? <Admin user={user} /> : <Navigate to="/" />}
          />
        </Routes>
      </Layout>
    </Router>
  );
}
