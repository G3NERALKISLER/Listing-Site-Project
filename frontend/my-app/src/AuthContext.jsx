import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load: get the CSRF cookie, then ask Django who is logged in
  useEffect(() => {
    async function init() {
      try {
        await api("/auth/csrf/");
        setUser(await api("/auth/me/"));
      } catch {
        setUser(null); // not logged in
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const login = async (email, password) => {
    const u = await api("/auth/login/", {
      method: "POST",
      body: { email, password },
    });
    setUser(u);
  };

  const register = (data) =>
    api("/auth/register/", { method: "POST", body: data });

  const logout = async () => {
    await api("/auth/logout/", { method: "POST" });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);