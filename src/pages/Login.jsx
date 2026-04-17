import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./Login.module.css";
import bgImage from "../assets/background-login.jpg";

const Login = ({ darkMode, setDarkMode }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("teamMember");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);

      if (isLogin) {
        const loggedInUser = await login({ username, password });
        navigate(loggedInUser?.role === "Admin" ? "/admin" : "/dashboard");
      } else {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        const result = await register({ username, password, name, role });
        if (result?.pendingApproval) {
          setIsLogin(true);
          setError("Registration submitted. Wait for admin approval before login.");
          setLoading(false);
          return;
        }
        navigate("/dashboard");
      }
    } catch (error) {
      setError(error.message || "Failed to sign in. Please check your credentials.");
    }
    setLoading(false);
  }

  const containerStyle = {
    background: `linear-gradient(rgba(18,18,34,${darkMode ? 0.85 : 0.7}), rgba(18,18,34,${darkMode ? 0.85 : 0.7})), url(${bgImage}) center/cover no-repeat`
  };

  return (
    <div
      className={`${styles.container} ${darkMode ? styles.darkMode : styles.lightMode}`}
      style={containerStyle}
    >
      <div className={`${styles.loginBox} ${!isLogin ? styles.registerMode : ""}`}>
        <h1>{isLogin ? "Login" : "Register"}</h1>
        {error && <div className={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className={styles.formGroup}>
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          {!isLogin && (
            <div className={styles.formGroup}>
              <label htmlFor="role">Role</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="teamMember">Team Member</option>
                <option value="projectManager">Project Manager</option>
              </select>
            </div>
          )}
          <div className={styles.formGroup}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {!isLogin && (
            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className={styles.loginButton}
          >
            {loading ? (isLogin ? "Logging in..." : "Registering...") : (isLogin ? "Login" : "Register")}
          </button>
        </form>
        <div className={styles.switchForm}>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className={styles.switchButton}
          >
            {isLogin ? "Need an account? Register" : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
