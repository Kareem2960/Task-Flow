import React, { createContext, useContext, useEffect, useState } from "react";
import { http } from "../api/http";

const AuthContext = createContext(null);
const CURRENT_USER_KEY = "taskflow.user";
const TOKEN_KEY = "taskflow.token";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem(CURRENT_USER_KEY);
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  const token = localStorage.getItem(TOKEN_KEY);

  const login = async ({ username, password }) => {
    const result = await http.post("/api/auth/login", {
      UserName: username,
      Password: password,
    });

    const nextUser = { id: result.id, username: result.userName, role: result.role };
    setUser(nextUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(nextUser));
    localStorage.setItem(TOKEN_KEY, result.token);
    return nextUser;
  };

  const register = async ({ username, password, role }) => {
    const apiRole = role === "projectManager" ? "Manager" : "Member";
    const message = await http.post("/api/auth/register", {
      UserName: username,
      Password: password,
      Role: apiRole,
    });

    if (apiRole === "Manager") return { pendingApproval: true, message };

    // auto-login for Member
    return await login({ username, password });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    token,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}; 