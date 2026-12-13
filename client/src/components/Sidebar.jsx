import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  ListTodo,
  CheckSquare,
  Users,
  BarChart3,
  Bell,
  UserCheck,
  Zap,
} from 'lucide-react';

const Sidebar = () => {
  const { user, isAdmin } = useContext(AuthContext);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand-logo">
          <Zap size={22} color="#fff" />
        </div>
        <div>
          <div className="brand-name">TASKFLOW</div>
          <div style={{ fontSize: '0.65rem', color: '#64748b', letterSpacing: '0.5px' }}>
            VERIFICATION SYSTEM
          </div>
        </div>
      </div>

      <div className="sidebar-nav">
        {isAdmin ? (
          <>
            <div className="nav-section-title">ADMIN CONTROLS</div>
            <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            <NavLink to="/admin/create-task" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <PlusCircle size={18} /> Create & Assign Task
            </NavLink>
            <NavLink to="/admin/tasks" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <ListTodo size={18} /> Task Monitoring
            </NavLink>
            <NavLink to="/admin/reviews" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <CheckSquare size={18} /> Review Submissions
            </NavLink>

            <div className="nav-section-title" style={{ marginTop: '1rem' }}>MANAGEMENT</div>
            <NavLink to="/admin/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Users size={18} /> User Management
            </NavLink>
            <NavLink to="/admin/analytics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <BarChart3 size={18} /> Analytics
            </NavLink>

            <div className="nav-section-title" style={{ marginTop: '1rem' }}>ACCOUNT</div>
            <NavLink to="/admin/notifications" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Bell size={18} /> Notifications
            </NavLink>
            <NavLink to="/admin/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <UserCheck size={18} /> Admin Profile
            </NavLink>
          </>
        ) : (
          <>
            <div className="nav-section-title">USER DASHBOARD</div>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            <NavLink to="/my-tasks" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <ListTodo size={18} /> My Assigned Tasks
            </NavLink>

            <div className="nav-section-title" style={{ marginTop: '1rem' }}>ACCOUNT</div>
            <NavLink to="/notifications" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Bell size={18} /> Notifications
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <UserCheck size={18} /> My Profile
            </NavLink>
          </>
        )}
      </div>

      <div className="sidebar-footer">
        <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
          MERN Internship Project v1.0
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
