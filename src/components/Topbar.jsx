import React, { useState, useRef, useEffect } from 'react';
import { Bell, List } from 'react-bootstrap-icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { hideNotification } from '../notificationsSlice';
import './Topbar.css';

const Topbar = ({ darkMode, setDarkMode, sidebarVisible, setSidebarVisible }) => {
  const { user, users, logout } = useAuth();
  const navigate = useNavigate();
  const notifications = useSelector(state => state.notifications);
  const dispatch = useDispatch();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const bellRef = useRef();
  const dropdownRef = useRef();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        bellRef.current &&
        !bellRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const pendingApprovalsCount = users.filter(
    (account) => account.role === 'projectManager' && account.approvalStatus === 'pending'
  ).length;

  return (
    <div className={`topbar d-flex justify-content-between align-items-center px-4 py-3 border-bottom${darkMode ? ' darkMode' : ''}`}>
      <div className="d-flex align-items-center gap-3">
        {/* Sidebar toggle button */}
        {typeof setSidebarVisible === 'function' && (
          <button
            className="btn btn-outline-primary me-2"
            onClick={() => setSidebarVisible((v) => !v)}
            aria-label={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
            style={{ fontSize: 20 }}
          >
            <List />
          </button>
        )}
        <div className="topbar-title">
          <h4 className="mb-0 fw-bold">Task Management System</h4>
        </div>
        {user?.role === 'admin' && (
          <button
            className="btn btn-warning btn-sm"
            onClick={() => navigate('/admin')}
            title="Open admin approvals"
          >
            Pending Approvals: {pendingApprovalsCount}
          </button>
        )}
      </div>
      <div className="d-flex align-items-center gap-4">
        <div className="topbar-bell position-relative" ref={bellRef}>
          <button
            className="btn btn-link p-0 position-relative"
            style={{ boxShadow: 'none' }}
            onClick={() => setDropdownOpen((open) => !open)}
            aria-label="Show notifications"
          >
            <Bell size={22} />
            {notifications.length > 0 && (
              <span className="topbar-badge position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {notifications.length}
              </span>
            )}
          </button>
          {dropdownOpen && (
            <div
              ref={dropdownRef}
              style={{
                position: 'absolute',
                right: 0,
                top: '120%',
                minWidth: 300,
                background: darkMode ? '#23272f' : '#fff',
                color: darkMode ? '#fff' : '#222',
                border: '1px solid #ddd',
                borderRadius: 8,
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                zIndex: 1000,
                padding: 0,
                maxHeight: 350,
                overflowY: 'auto',
              }}
            >
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #eee', fontWeight: 600, background: darkMode ? '#23272f' : '#f5f5f5', color: darkMode ? '#fff' : '#222' }}>
                Notifications
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: '#888' }}>
                  No notifications
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 1rem',
                      borderBottom: '1px solid #f0f0f0',
                      fontSize: 15,
                      background: n.type === 'error' ? (darkMode ? '#4a2323' : '#ffebee') : n.type === 'success' ? (darkMode ? '#233a23' : '#e8f5e9') : 'inherit',
                      color: darkMode ? '#fff' : '#222',
                    }}
                  >
                    <span style={{ flex: 1 }}>{n.message}</span>
                    <button
                      onClick={() => dispatch(hideNotification(n.id))}
                      style={{
                        marginLeft: 12,
                        background: 'none',
                        border: 'none',
                        color: '#d32f2f',
                        fontWeight: 'bold',
                        fontSize: 18,
                        cursor: 'pointer',
                      }}
                      aria-label="Dismiss notification"
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        <button
          className="btn btn-outline-secondary"
          style={{ minWidth: 120 }}
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
        <div className="topbar-user d-flex align-items-center gap-2">
          <img src="https://i.pravatar.cc/40?img=3" alt="User" className="rounded-circle" width="36" height="36" />
          <span className="fw-semibold">Kareem mohamed</span>
        </div>
        {user && (
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </div>
  );
};

export default Topbar; 