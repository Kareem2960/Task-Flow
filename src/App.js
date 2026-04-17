import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Calendar from './pages/Calendar.jsx';
import Todo from './pages/Todo.jsx';
import Main from './pages/Main.jsx';
import Analytics from './pages/Analytics.jsx';
import TaskDetails from './pages/TaskDetails.jsx';
import Admin from './pages/Admin.jsx';
import NotificationToast from './components/NotificationToast';
import './styles/theme.css';
import './App.css';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" />;
  }
  return children;
};

// Public Route component (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/dashboard" />;
  }
  return children;
};

const RoleRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

// Layout component that conditionally renders Sidebar and Topbar
const Layout = ({ children, darkMode, setDarkMode, sidebarVisible, setSidebarVisible }) => {
  const { user } = useAuth();
  
  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {user && sidebarVisible && <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} sidebarVisible={sidebarVisible} setSidebarVisible={setSidebarVisible} />}
      <div className={`flex-grow-1 d-flex flex-column ${!user ? 'w-100' : ''}`}>
        {user && <Topbar darkMode={darkMode} setDarkMode={setDarkMode} sidebarVisible={sidebarVisible} setSidebarVisible={setSidebarVisible} />}
        <main className="flex-grow-1 p-3">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("darkMode");
    return savedMode ? JSON.parse(savedMode) : false;
  });
  const [sidebarVisible, setSidebarVisible] = useState(true);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    document.body.className = darkMode ? "dark-mode" : "";
  }, [darkMode]);

  return (
    <>
      <NotificationToast />
      <AuthProvider>
        <Router>
          <Layout darkMode={darkMode} setDarkMode={setDarkMode} sidebarVisible={sidebarVisible} setSidebarVisible={setSidebarVisible}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={
                <PublicRoute>
                  <Login darkMode={darkMode} setDarkMode={setDarkMode} />
                </PublicRoute>
              } />

              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard darkMode={darkMode} setDarkMode={setDarkMode} />
                </ProtectedRoute>
              } />
              <Route path="/calendar" element={
                <ProtectedRoute>
                  <Calendar darkMode={darkMode} setDarkMode={setDarkMode} />
                </ProtectedRoute>
              } />
              <Route path="/todo" element={
                <ProtectedRoute>
                  <Todo darkMode={darkMode} setDarkMode={setDarkMode} />
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute>
                  <Analytics darkMode={darkMode} setDarkMode={setDarkMode} />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <RoleRoute allowedRoles={['admin']}>
                  <Admin darkMode={darkMode} />
                </RoleRoute>
              } />
              <Route path="/todo/:taskId" element={
                <ProtectedRoute>
                  <TaskDetailsWrapper darkMode={darkMode} setDarkMode={setDarkMode} />
                </ProtectedRoute>
              } />

              {/* Default Route */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Main darkMode={darkMode} setDarkMode={setDarkMode} />
                </ProtectedRoute>
              } />

              {/* Catch-all Route */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </>
  );
}

// Add a wrapper to pass tasks from ToDoBoard to TaskDetails
function TaskDetailsWrapper(props) {
  // Use localStorage to get tasks (since ToDoBoard saves there)
  const tasks = JSON.parse(localStorage.getItem('tasks')) || { todo: [], inProgress: [], done: [] };
  return <TaskDetails tasks={tasks} {...props} />;
}

export default App;