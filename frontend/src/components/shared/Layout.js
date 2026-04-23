import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, Users, Building2, CheckSquare, FileText, BarChart3,
  Briefcase, PlusCircle, UserCheck, LogOut, User, Upload, History,
  ChevronLeft, ChevronRight, Bell, Menu, X
} from 'lucide-react';

const navConfig = {
  admin: [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/students', label: 'Manage Students', icon: Users },
    { path: '/admin/companies', label: 'Manage Companies', icon: Building2 },
    { path: '/admin/drives', label: 'Approve Drives', icon: CheckSquare },
    { path: '/admin/applications', label: 'Applications', icon: FileText },
    { path: '/admin/reports', label: 'Reports / Statistics', icon: BarChart3 },
  ],
  company: [
    { path: '/company/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/company/profile', label: 'Company Profile', icon: Building2 },
    { path: '/company/create-drive', label: 'Create Placement Drive', icon: PlusCircle },
    { path: '/company/drives', label: 'My Placement Drives', icon: Briefcase },
    { path: '/company/applications', label: 'Applications', icon: FileText },
    { path: '/company/shortlisted', label: 'Shortlisted Candidates', icon: UserCheck },
  ],
  student: [
    { path: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/student/drives', label: 'Available Drives', icon: Briefcase },
    { path: '/student/applications', label: 'My Applications', icon: FileText },
    { path: '/student/history', label: 'Placement History', icon: History },
    { path: '/student/profile', label: 'Profile', icon: User },
    { path: '/student/resume', label: 'Upload Resume', icon: Upload },
  ],
};

const Layout = ({ children }) => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.role;
  const navItems = navConfig[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = role === 'admin'
    ? 'Dr. Anil Verma (Admin)'
    : role === 'company'
    ? profile?.name || user?.email
    : profile?.name || user?.email;

  const portalName = role === 'admin' ? 'Institute Placement Portal' : 'Placement Portal';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
        <div className="w-7 h-7 border-2 border-gray-900 rounded flex-shrink-0" />
        {!collapsed && (
          <span className="text-sm font-semibold text-gray-900 leading-tight">{portalName}</span>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle (desktop) */}
      <div className="hidden lg:flex p-3 border-t border-gray-100">
        <button
          onClick={() => setCollapsed(c => !c)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg w-full transition-all"
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span>Collapse</span></>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-100 h-14 flex items-center px-4 gap-4 flex-shrink-0 z-40 sticky top-0">
        {/* Mobile menu button */}
        <button
          className="lg:hidden text-gray-500 hover:text-gray-700"
          onClick={() => setMobileOpen(o => !o)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <span className="lg:hidden text-sm font-semibold text-gray-900 flex-1">{portalName}</span>

        <div className="flex-1 hidden lg:block" />

        <div className="flex items-center gap-3 ml-auto">
          {role === 'company' && profile?.approvalStatus && (
            <span className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
              profile.approvalStatus === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {profile.approvalStatus.charAt(0).toUpperCase() + profile.approvalStatus.slice(1)}
            </span>
          )}
          <span className="text-sm text-gray-700 font-medium hidden sm:block">{displayName}</span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col bg-white border-r border-gray-100 transition-all duration-200 flex-shrink-0 ${
            collapsed ? 'w-16' : 'w-56'
          }`}
        >
          <SidebarContent />
        </aside>

        {/* Mobile Sidebar Overlay */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <aside className="relative w-64 bg-white border-r border-gray-100 h-full overflow-y-auto z-10">
              <SidebarContent />
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      <footer className="bg-white border-t border-gray-100 text-center py-3 text-xs text-gray-400">
        © 2026 Institute Placement Portal. All rights reserved.
      </footer>
    </div>
  );
};

export default Layout;
