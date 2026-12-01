import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { LandingPageRefresh } from './components/LandingPageRefresh';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherClassroomView } from './components/TeacherClassroomView';
import { FacultyLabAuthoring } from './components/FacultyLabAuthoring';
import { FacultyGradingQueue } from './components/FacultyGradingQueue';
import { LabWorkspace } from './components/LabWorkspace';
import { StudentGradesView } from './components/StudentGradesView';
import { Lock, LogIn } from 'lucide-react';
import { Button } from './components/ui/Button';
import { StatusBadge } from './components/ui/StatusBadge';

const MainLayout: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isAuthenticated,
    authModalOpen,
    setAuthModalOpen,
    currentUser
  } = useApp();

  const isTeacher = currentUser.role === 'teacher' || currentUser.role === 'faculty';

  // If user is unauthenticated or on the 'landing' tab, render the LandingPage
  const isProtectedTab = activeTab !== 'landing';
  const shouldRenderLanding = !isAuthenticated || activeTab === 'landing';

  return (
    <div className="app-shell min-h-screen flex flex-col text-[#15171c]">
      <Navbar />

      {/* Auth Modal with Student/Teacher Bifurcation & 1-Click Demo Login */}
      <AuthModal
        isOpen={Boolean(authModalOpen)}
        onClose={() => setAuthModalOpen(null)}
        initialMode={authModalOpen || 'login'}
      />

      {/* Unauthenticated top prompt when attempting to view protected tab */}
      {!isAuthenticated && isProtectedTab && (
        <div className="border-b border-[var(--line)] bg-white px-4 py-2 text-xs text-[var(--ink)]">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <StatusBadge tone="brand" className="shrink-0">
                <Lock className="h-3 w-3" /> Sign in required
              </StatusBadge>
              <span className="hidden sm:inline">Please sign in as a Student or Teacher to access practicals.</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="accent-outline"
              onClick={() => setAuthModalOpen('login')}
              className="shrink-0 text-accentOrange"
            >
              Sign in
            </Button>
          </div>
        </div>
      )}

      {/* Main Workspace Router */}
      <main className="app-main flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {shouldRenderLanding ? (
          <LandingPageRefresh />
        ) : isTeacher ? (
          /* TEACHER VIEWS */
          <>
            {activeTab === 'classrooms' && <TeacherClassroomView />}
            {activeTab === 'authoring' && <FacultyLabAuthoring />}
            {activeTab === 'grading' && <FacultyGradingQueue />}
            {activeTab === 'workspace' && <LabWorkspace />}
            {!['classrooms', 'authoring', 'grading', 'workspace'].includes(activeTab) && (
              <TeacherClassroomView />
            )}
          </>
        ) : (
          /* STUDENT VIEWS */
          <>
            {activeTab === 'dashboard' && <StudentDashboard />}
            {activeTab === 'workspace' && <LabWorkspace />}
            {activeTab === 'grades' && <StudentGradesView />}
            {!['dashboard', 'workspace', 'grades'].includes(activeTab) && (
              <StudentDashboard />
            )}
          </>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="app-footer border-t border-[#e3e6eb] bg-white py-6 px-4 sm:px-6 lg:px-8 text-xs text-[#6b7382]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-6 h-6 rounded-md bg-primaryDark flex items-center justify-center p-1">
              <div className="w-1.5 h-1.5 rounded-full bg-accentOrange"></div>
            </div>
            <span className="font-bold text-[#15171c]">VirtualLab</span>
            <span>—</span>
            <span>Linux practicals for the classroom</span>
          </div>

          <div className="flex items-center space-x-6 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('landing')}
              className="hover:text-[#15171c] transition-colors"
            >
              Product Overview
            </button>
            <span className="text-gray-300">|</span>
            {isAuthenticated ? (
              <span className="text-emerald-600 font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Logged in as {currentUser.name} ({isTeacher ? 'Teacher' : 'Student'})
              </span>
            ) : (
              <Button
                onClick={() => setAuthModalOpen('login')}
                variant="accent-ghost"
                size="sm"
                className="text-accentOrange hover:underline"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In to Portal
              </Button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
