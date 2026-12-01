import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Terminal,
  BookOpen,
  Plus,
  Clock,
  Award,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';
import { StatusBadge } from './ui/StatusBadge';

export const StudentDashboard: React.FC = () => {
  const {
    currentUser,
    classrooms,
    joinClassroom,
    labs,
    submissions,
    activeSession,
    startLabSession,
    setActiveLabId,
    setActiveTab
  } = useApp();

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinMsg, setJoinMsg] = useState<{ text: string; success: boolean } | null>(null);

  const [selectedClassroomId, setSelectedClassroomId] = useState<string>('all');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // Enrolled classrooms for this student
  const enrolledClassrooms = classrooms.filter(
    c => c.studentIds.includes(currentUser.id)
  );

  // Labs in enrolled classrooms
  const enrolledClassroomIds = enrolledClassrooms.map(c => c.id);
  const availableLabs = labs.filter(l =>
    enrolledClassroomIds.includes(l.classroomId) &&
    (selectedClassroomId === 'all' || l.classroomId === selectedClassroomId)
  );

  const studentSubmissions = submissions.filter(s => s.studentId === currentUser.id);

  const getLabStatus = (labId: string) => {
    const sub = studentSubmissions.find(s => s.labId === labId);
    if (sub) {
      if (sub.status === 'graded' && sub.grade) {
        return {
          label: `Graded (${sub.grade.score}/${sub.grade.maxScore})`,
          tone: 'success' as const,
          completed: true
        };
      }
      return {
        label: 'Submitted (Under Review)',
        tone: 'info' as const,
        completed: true
      };
    }
    if (activeSession && activeSession.labId === labId && activeSession.state === 'running') {
      return {
        label: 'In Progress (Active Container)',
        tone: 'warning' as const,
        completed: false
      };
    }
    return {
      label: 'Not Started',
      tone: 'neutral' as const,
      completed: false
    };
  };

  const filteredLabs = availableLabs.filter(lab => {
    const status = getLabStatus(lab.id);
    if (filter === 'pending') return !status.completed;
    if (filter === 'completed') return status.completed;
    return true;
  });

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    const res = joinClassroom(joinCode.trim());
    setJoinMsg({ text: res.message, success: res.success });

    if (res.success) {
      setTimeout(() => {
        setJoinModalOpen(false);
        setJoinCode('');
        setJoinMsg(null);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Student Welcome Banner */}
      <Card padding="none" className="flex flex-col justify-between gap-6 rounded-3xl p-6 shadow-sm md:flex-row md:items-center sm:p-8">
        <div className="flex items-center space-x-4">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="h-16 w-16 rounded-2xl object-cover ring-2 ring-accentOrange/20 shadow-md"
          />
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black text-[#15171c] tracking-tight">
                Welcome, {currentUser.name}
              </h1>
              <StatusBadge tone="brand" className="font-mono">
                {currentUser.studentId || 'Student'}
              </StatusBadge>
            </div>
            <p className="text-xs sm:text-sm text-[#6b7382] mt-1">
              {currentUser.department} • Enrolled in {enrolledClassrooms.length} Classrooms
            </p>
          </div>
        </div>

        <Button
          onClick={() => { setJoinModalOpen(true); setJoinMsg(null); }}
          size="sm"
          className="rounded-2xl px-5 text-xs shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Join a Classroom</span>
        </Button>
      </Card>

      {/* Active Running Container Session Alert */}
      {activeSession && activeSession.state === 'running' && (
        <Card padding="none" className="flex flex-col justify-between gap-4 rounded-2xl border-accentOrange p-5 shadow-sm animate-pop-in sm:flex-row sm:items-center">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[var(--line)] flex items-center justify-center flex-shrink-0 text-accentOrange shadow-sm">
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold text-emerald-700 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Live AWS Container Attached
                </span>
                <span className="text-[#6b7382]">•</span>
                <span className="text-xs font-mono text-[#15171c] font-bold">
                  {activeSession.containerRef}
                </span>
              </div>
              <p className="text-sm font-bold text-[#15171c] mt-0.5">
                {labs.find(l => l.id === activeSession.labId)?.title || 'Assigned Practical'}
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setActiveLabId(activeSession.labId);
              setActiveTab('workspace');
            }}
            variant="secondary"
            size="sm"
            className="rounded-xl px-5 text-xs"
          >
            <span>Resume Terminal</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Card>
      )}

      {/* Enrolled Classrooms Carousel / Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#15171c] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-accentOrange" />
            <span>My Classrooms ({enrolledClassrooms.length})</span>
          </h2>
        </div>

        {enrolledClassrooms.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-8 w-8" />}
            title="You haven't joined any classrooms yet"
            description={<>Ask your instructor for their classroom join code (e.g. <code>OS-303</code>) and enter it below.</>}
            className="p-8"
            action={(
              <Button
                size="sm"
                onClick={() => { setJoinModalOpen(true); setJoinMsg(null); }}
              >
                Enter Classroom Code
              </Button>
            )}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrolledClassrooms.map(c => {
              const isSelected = selectedClassroomId === c.id;
              const classroomLabCount = labs.filter(l => l.classroomId === c.id).length;

              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setSelectedClassroomId(isSelected ? 'all' : c.id)}
                  aria-pressed={isSelected}
                  className={`block w-full rounded-2xl border bg-white p-5 text-left transition-all ${
                    isSelected
                      ? 'border-accentOrange shadow-md ring-2 ring-accentOrange/10'
                      : 'border-[var(--line)] shadow-sm hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <StatusBadge tone="brand" className="font-mono">
                      {c.code}
                    </StatusBadge>
                    <span className="text-[11px] text-[#6b7382] font-medium">{c.section}</span>
                  </div>

                  <h3 className="text-base font-bold text-[#15171c] line-clamp-1">{c.name}</h3>
                  <p className="text-xs text-[#6b7382] mt-0.5">Instructor: {c.teacherName}</p>

                  <div className="mt-4 pt-3 border-t border-[#f4f5f7] flex items-center justify-between text-xs text-[#6b7382]">
                    <span>{classroomLabCount} Practicals</span>
                    <span className="text-accentOrange font-semibold text-[11px]">
                      {isSelected ? 'Viewing Labs' : 'Filter by Class'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Assigned Labs List */}
      <Card padding="none" className="space-y-6 rounded-3xl p-6 shadow-sm sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e3e6eb]">
          <PageHeader
            level="h2"
            title="Assigned Lab Practicals"
            icon={<Terminal className="h-5 w-5" />}
          />

          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-[#f4f5f7] p-1 rounded-xl border border-[#e3e6eb] text-xs font-bold">
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === 'all' ? 'bg-white text-[#15171c] shadow-sm' : 'text-[#6b7382]'
                }`}
              >
                All ({availableLabs.length})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'pending'}
                onClick={() => setFilter('pending')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === 'pending' ? 'bg-white text-[#15171c] shadow-sm' : 'text-[#6b7382]'
                }`}
              >
                Pending
              </button>
              <button
                type="button"
                aria-pressed={filter === 'completed'}
                onClick={() => setFilter('completed')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === 'completed' ? 'bg-white text-[#15171c] shadow-sm' : 'text-[#6b7382]'
                }`}
              >
                Completed
              </button>
            </div>
          </div>
        </div>

        {filteredLabs.length === 0 ? (
          <EmptyState title="No lab practicals found" description="No lab practicals found for the selected filter." />
        ) : (
          <div className="space-y-4">
            {filteredLabs.map(lab => {
              const status = getLabStatus(lab.id);
              const classroom = classrooms.find(c => c.id === lab.classroomId);

              return (
                <Card
                  key={lab.id}
                  padding="none"
                  className="flex flex-col justify-between gap-4 rounded-2xl border-[var(--line)] bg-[#fcfdfe] p-5 shadow-sm transition-all hover:border-gray-300 hover:bg-white md:flex-row md:items-center"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {classroom?.code || lab.classroomCode || 'CLASS'}
                      </span>
                      <h3 className="text-sm font-bold text-[#15171c]">
                        {lab.title}
                      </h3>
                      <StatusBadge tone={status.tone} className={status.tone === 'warning' ? 'animate-pulse' : ''}>
                        {status.label}
                      </StatusBadge>
                    </div>

                    <p className="text-xs text-[#6b7382] line-clamp-2">
                      {lab.shortDescription}
                    </p>

                    <div className="flex items-center gap-4 text-[11px] text-[#6b7382]">
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-accentOrange" />
                        <span>{lab.totalPoints} Marks</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-accentOrange" />
                        <span>Due: {new Date(lab.dueAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 flex-shrink-0">
                    <Button
                      onClick={() => {
                        setActiveLabId(lab.id);
                        startLabSession(lab.id);
                      }}
                      size="sm"
                      className="rounded-xl px-5 text-xs shadow-md"
                    >
                      <Terminal className="w-4 h-4" />
                      <span>{status.completed ? 'Re-open Lab' : 'Launch Lab'}</span>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      {/* JOIN CLASSROOM MODAL */}
      {joinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <Card as="section" padding="none" role="dialog" aria-modal="true" aria-labelledby="join-classroom-title" className="relative w-full max-w-md space-y-5 rounded-3xl p-6 shadow-2xl animate-pop-in sm:p-8">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#15171c] text-white mx-auto shadow-md">
                <BookOpen className="w-6 h-6 text-accentOrange" />
              </div>
              <h2 id="join-classroom-title" className="text-2xl font-black text-[#15171c]">Join a Classroom</h2>
              <p className="text-xs text-[#6b7382]">
                Enter the classroom code provided by your teacher
              </p>
            </div>

            {joinMsg && (
              <div role="status" aria-live="polite" className={`p-3 rounded-xl border text-xs font-semibold ${
                joinMsg.success ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                {joinMsg.text}
              </div>
            )}

            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label htmlFor="classroom-code" className="text-xs font-bold text-[#15171c] block mb-1">
                  Classroom Code
                </label>
                <input
                  id="classroom-code"
                  type="text"
                  required
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. OS-303 or DSA-201"
                  className="w-full px-4 py-3 rounded-xl border border-[#e3e6eb] text-sm font-mono font-bold text-[#15171c] focus:outline-none focus:border-accentOrange uppercase tracking-wider text-center"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#f8f9fa] border border-[#e3e6eb] text-[11px] text-[#6b7382]">
                <p className="font-bold text-[#15171c] mb-1">Available demo codes:</p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setJoinCode('OS-303')}
                    className="min-h-0 rounded px-2 py-0.5 text-[10px] font-mono text-accentOrange"
                  >
                    OS-303
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setJoinCode('DSA-201')}
                    className="min-h-0 rounded px-2 py-0.5 text-[10px] font-mono text-accentOrange"
                  >
                    DSA-201
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setJoinCode('CLOUD-401')}
                    className="min-h-0 rounded px-2 py-0.5 text-[10px] font-mono text-accentOrange"
                  >
                    CLOUD-401
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <Button
                  type="button"
                  onClick={() => setJoinModalOpen(false)}
                  variant="secondary"
                  size="sm"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="px-5 text-xs shadow-md"
                >
                  Join Classroom
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
