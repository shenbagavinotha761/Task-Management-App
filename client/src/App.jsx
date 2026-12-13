import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';


import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminLogin from './pages/auth/AdminLogin';


import UserDashboard from './pages/user/UserDashboard';
import MyTasks from './pages/user/MyTasks';
import UserTaskDetails from './pages/user/UserTaskDetails';
import UserNotifications from './pages/user/UserNotifications';
import UserProfile from './pages/user/UserProfile';


import AdminDashboard from './pages/admin/AdminDashboard';
import CreateTask from './pages/admin/CreateTask';
import AllTasks from './pages/admin/AllTasks';
import AdminTaskDetails from './pages/admin/AdminTaskDetails';
import ReviewSubmissions from './pages/admin/ReviewSubmissions';
import UserManagement from './pages/admin/UserManagement';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminProfile from './pages/admin/AdminProfile';


import NotFound from './pages/common/NotFound';
import Unauthorized from './pages/common/Unauthorized';


import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  const { user, token } = useContext(AuthContext);

  return (
    <Routes>
      {/* Root redirect */}
      <Route
        path="/"
        element={
          token && user ? (
            user.role === 'admin' ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected User Routes */}
      <Route element={<ProtectedRoute allowedRole="user" />}>
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/my-tasks" element={<MyTasks />} />
        <Route path="/tasks/:id" element={<UserTaskDetails />} />
        <Route path="/notifications" element={<UserNotifications />} />
        <Route path="/profile" element={<UserProfile />} />
      </Route>

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/create-task" element={<CreateTask />} />
        <Route path="/admin/tasks" element={<AllTasks />} />
        <Route path="/admin/tasks/:id" element={<AdminTaskDetails />} />
        <Route path="/admin/reviews" element={<ReviewSubmissions />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/notifications" element={<AdminNotifications />} />
        <Route path="/admin/profile" element={<AdminProfile />} />
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
