import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useDispatch } from "react-redux";
import { showNotification } from "../notificationsSlice";
import { http } from "../api/http";

const Admin = ({ darkMode }) => {
  const dispatch = useDispatch();
  const { token } = useAuth();
  const [pendingManagers, setPendingManagers] = useState([]);
  const [loading, setLoading] = useState(true);

  const auth = useMemo(() => ({ token }), [token]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const data = await http.get("/api/admin/pending-managers", auth);
        if (!cancelled) setPendingManagers(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setPendingManagers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [auth]);

  const handleApprovalAction = async (managerId) => {
    await http.post(`/api/admin/approve/${managerId}`, null, auth);
    setPendingManagers((prev) => prev.filter((m) => m.id !== managerId));
    dispatch(
      showNotification({
        type: "success",
        message: `Manager account has been approved`,
      })
    );
  };

  return (
    <div
      style={{
        background: "var(--color-surface)",
        color: "var(--color-text-primary)",
        borderRadius: 12,
        padding: 24,
        boxShadow: darkMode ? "var(--shadow-md)" : "0 8px 24px rgba(0,0,0,0.08)",
      }}
    >
      <h2>Admin Approval Panel</h2>
      <p>Review newly registered Project Managers.</p>

      {loading ? (
        <div>Loading...</div>
      ) : !pendingManagers.length ? (
        <div>No pending project manager accounts.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {pendingManagers.map((manager) => (
            <div
              key={manager.id}
              style={{
                border: "1px solid var(--color-border)",
                borderRadius: 8,
                padding: 12,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <strong>{manager.userName}</strong>
                <div>Role: {manager.role}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => handleApprovalAction(manager.id)}
                >
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;
