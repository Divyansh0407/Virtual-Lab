import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Terminal,
  BookOpen,
  Award,
  Cpu,
  Plus,
  LogIn,
  LogOut,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Wifi,
  WifiOff,
  RefreshCw,
  GraduationCap
} from 'lucide-react';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    users,
    switchUser,
    activeTab,
    setActiveTab,
    activeSession,
    isAuthenticated,
    logout,
    setAuthModalOpen,
    backendStatus,
    checkBackendHealth
  } = useApp();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isTeacher = currentUser.role === 'teacher' || currentUser.role === 'faculty';

  const getNavLinks = () => {
    if (!isAuthenticated) return [];

    if (isTeacher) {
      return [
        { id: 'classrooms', label: 'Classrooms & Labs', icon: BookOpen },
        { id: 'authoring', label: 'Create Practical', icon: Plus },
        { id: 'grading', label: 'Submissions', icon: Award },
        { id: 'workspace', label: 'Container Workspace', icon: Terminal, badge: activeSession?.state === 'running' ? 'Active' : undefined }
      ];
    }

    return [
      { id: 'dashboard', label: 'Classrooms & Labs', icon: BookOpen },
      { id: 'workspace', label: 'Lab Workspace', icon: Terminal, badge: activeSession?.state === 'running' ? 'Active' : undefined },
      { id: 'grades', label: 'My Submissions', icon: Award }
    ];
  };

  const navLinks = getNavLinks();

  return (
    <header className="app-header sticky top-0 z-50 w-full">
      <div className="app-header-inner mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between">
        {/* Brand Logo */}
        <button
          type="button"
          aria-label="Go to VirtualLab home"
          className="app-brand flex items-center space-x-2.5 group pl-1"
          onClick={() => setActiveTab(isAuthenticated ? (isTeacher ? 'classrooms' : 'dashboard') : 'landing')}
        >
          <div className="app-brand-mark w-9 h-9 rounded-xl bg-primaryDark text-white flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.03]">
            <Terminal className="w-4 h-4 text-accentOrange" strokeWidth={2} />
          </div>
          <span className="app-brand-name font-semibold text-[16px] tracking-tight text-primaryDark">VirtualLab</span>
        </button>

        {/* Center Nav Links */}
        <nav className="app-primary-nav hidden lg:flex items-center space-x-1" aria-label="Main navigation">
          {navLinks.map(link => {
            const isActive = activeTab === link.id;
            const Icon = link.icon;
            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`app-primary-nav-link ${isActive ? 'is-active' : ''}`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>{link.label}</span>
                {link.badge && (
                  <span className="nav-active-dot ml-0.5 inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-label="Active session" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="app-header-actions flex items-center space-x-2">
          {/* Live AWS Backend Status Pill */}
          <button
            onClick={checkBackendHealth}
            title={backendStatus.online ? 'AWS EC2 backend & Docker are online' : 'Click to retry backend connection'}
            className={`backend-status-pill hidden sm:flex items-center space-x-1.5 ${backendStatus.online ? 'is-online' : 'is-offline'}`}
          >
            <span className={`backend-status-dot w-1.5 h-1.5 rounded-full ${backendStatus.online ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            <span className="font-medium">
              {backendStatus.online ? 'Backend online' : 'Backend offline'}
            </span>
            {backendStatus.checking && (
              <RefreshCw className="w-2.5 h-2.5 animate-spin ml-0.5 text-gray-400" />
            )}
          </button>

          {!isAuthenticated ? (
            <div className="header-guest-actions flex items-center space-x-2">
              <button
                onClick={() => setAuthModalOpen('login')}
                className="header-signin"
              >
                Sign In
              </button>
              <Button
                type="button"
                onClick={() => setAuthModalOpen('signup')}
                size="sm"
                className="nav-cta min-h-0 rounded-lg px-4 py-2 text-xs"
              >
                <span>Try the demo</span>
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
                aria-label={`Account menu for ${currentUser.name}`}
                className="account-menu-trigger flex items-center space-x-2 p-1 sm:px-2.5 sm:py-1 rounded-full text-left"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="account-avatar w-6 h-6 rounded-full object-cover ring-1 ring-gray-200"
                />
                <div className="hidden sm:block text-left">
                  <span className="text-[11px] font-bold text-[#15171c] leading-tight block">
                    {currentUser.name}
                  </span>
                  <span className="text-[9px] uppercase font-bold text-accentOrange leading-none block">
                    {isTeacher ? 'Teacher' : 'Student'}
                  </span>
                </div>
                <ChevronDown className={`w-3 h-3 text-[#6b7382] transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {userDropdownOpen && (
                <div className="account-menu absolute right-0 mt-2 w-72 rounded-xl bg-white border border-[#e3e6eb] shadow-xl p-3 z-50 animate-pop-in space-y-2">
                  <div className="px-2 py-1.5 border-b border-[#e3e6eb]">
                    <p className="text-xs font-bold text-[#15171c]">{currentUser.name}</p>
                    <p className="text-[11px] text-[#6b7382] truncate">{currentUser.email}</p>
                    <StatusBadge tone="brand" className="mt-1 text-[10px] uppercase">
                      Role: {isTeacher ? 'Teacher' : 'Student'}
                    </StatusBadge>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#6b7382] px-2 pt-1">
                      Switch Demo Profile:
                    </p>
                    {users.map(u => (
                      <button
                        key={u.id}
                        onClick={() => {
                          switchUser(u.id);
                          setUserDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-all ${
                          u.id === currentUser.id
                            ? 'bg-accentOrange/10 text-accentOrange font-bold'
                            : 'hover:bg-[#f4f5f7] text-[#15171c]'
                        }`}
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <img src={u.avatar} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                          <span className="truncate">{u.name}</span>
                        </div>
                        <span className="text-[10px] uppercase font-bold text-[#6b7382] ml-2">
                          {u.role === 'teacher' || u.role === 'faculty' ? 'Teacher' : 'Student'}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#e3e6eb]">
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 p-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {isAuthenticated && navLinks.length > 0 && (
        <nav className="app-mobile-nav lg:hidden" aria-label="Main navigation">
          {navLinks.map(link => (
            <button
              key={link.id}
              type="button"
              onClick={() => setActiveTab(link.id)}
              aria-current={activeTab === link.id ? 'page' : undefined}
              className={activeTab === link.id ? 'is-active' : ''}
            >
              <link.icon className="h-3.5 w-3.5" strokeWidth={1.9} />
              {link.label}
              {link.badge && <span className="mobile-nav-dot" aria-label="Active session" />}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
