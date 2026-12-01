import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BookOpen,
  Plus,
  Users,
  Copy,
  Check,
  Terminal,
  Award,
  Trash2
} from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';
import { StatusBadge } from './ui/StatusBadge';

export const TeacherClassroomView: React.FC = () => {
  const {
    currentUser,
    classrooms,
    createClassroom,
    labs,
    deleteLab,
    submissions,
    setActiveLabId,
    setActiveTab,
    startLabSession
  } = useApp();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // New classroom form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [section, setSection] = useState('');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected classroom to inspect
  const teacherClassrooms = classrooms.filter(
    c => c.teacherId === currentUser.id || currentUser.role === 'admin'
  );

  const [selectedClassroomId, setSelectedClassroomId] = useState<string>(
    teacherClassrooms[0]?.id || classrooms[0]?.id || ''
  );

  const activeClassroom = classrooms.find(c => c.id === selectedClassroomId) || teacherClassrooms[0] || classrooms[0];

  const classroomLabs = labs.filter(l => l.classroomId === activeClassroom?.id);
  const classroomSubmissions = submissions.filter(s => s.classroomId === activeClassroom?.id);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const res = createClassroom({
      name,
      code,
      section,
      description
    });

    if (res.success && res.classroom) {
      setSelectedClassroomId(res.classroom.id);
      setName('');
      setCode('');
      setSection('');
      setDescription('');
      setCreateModalOpen(false);
    } else {
      setErrorMsg(res.message);
    }
  };

  const copyJoinCode = (classCode: string) => {
    navigator.clipboard.writeText(classCode);
    setCopiedCode(classCode);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const generateRandomCode = () => {
    const prefixes = ['CS', 'OS', 'SYS', 'NET', 'DEV'];
    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
    const num = Math.floor(100 + Math.random() * 900);
    setCode(`${p}-${num}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <Card padding="none" className="rounded-3xl p-6 shadow-sm sm:p-8">
        <PageHeader
          title="Teacher Classroom Hub"
          description="Create and manage practical classrooms, publish container labs, and monitor student execution"
          icon={<BookOpen className="h-5 w-5" />}
          actions={(
            <Button
              size="sm"
              onClick={() => {
                setCreateModalOpen(true);
                generateRandomCode();
              }}
              className="rounded-2xl px-5 text-xs shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Classroom</span>
            </Button>
          )}
        />
      </Card>

      {/* Classroom Selection Pills / Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teacherClassrooms.map(c => {
          const isSelected = activeClassroom?.id === c.id;
          const labCount = labs.filter(l => l.classroomId === c.id).length;
          const subCount = submissions.filter(s => s.classroomId === c.id).length;

          return (
            <Card
              as="article"
              key={c.id}
              padding="none"
              className={`group relative overflow-hidden rounded-3xl p-5 transition-all ${
                isSelected
                  ? 'border-accentOrange bg-white shadow-md ring-2 ring-accentOrange/10'
                  : 'border-[var(--line)] bg-white shadow-sm hover:border-gray-300'
              }`}
            >
              <div className="mb-3 flex items-start justify-between">
                <StatusBadge tone="brand" className="font-mono">
                  {c.code}
                </StatusBadge>
                <Button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    copyJoinCode(c.code);
                  }}
                  variant="secondary"
                  size="sm"
                  className="min-h-0 rounded-lg px-2 py-1 text-[11px]"
                  title="Copy student join code"
                >
                  {copiedCode === c.code ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Code</span>
                    </>
                  )}
                </Button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedClassroomId(c.id)}
                aria-pressed={isSelected}
                className="block w-full text-left"
              >
                <h3 className="line-clamp-1 text-base font-bold text-[#15171c] transition-colors group-hover:text-accentOrange">
                  {c.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#6b7382]">{c.section}</p>

                <div className="mt-4 flex items-center justify-between border-t border-[#f4f5f7] pt-4 text-xs text-[#6b7382]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Users className="w-3.5 h-3.5 text-accentOrange" />
                    <span>{c.studentIds.length} Students</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <Terminal className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{labCount} Labs</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <Award className="w-3.5 h-3.5 text-accentOrange" />
                    <span>{subCount} Subs</span>
                  </span>
                </div>
              </button>
            </Card>
          );
        })}
      </div>

      {/* Selected Classroom Workspace & Labs */}
      {activeClassroom && (
        <Card padding="none" className="space-y-6 rounded-3xl p-6 shadow-sm sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e3e6eb]">
            <div>
              <div className="flex items-center space-x-2">
                <StatusBadge tone="brand" className="font-mono uppercase tracking-wider">
                  Join Code: {activeClassroom.code}
                </StatusBadge>
                <span className="text-xs text-[#6b7382]">· {activeClassroom.section}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#15171c] mt-1">
                {activeClassroom.name}
              </h2>
              <p className="text-xs text-[#6b7382] mt-1 max-w-2xl">
                {activeClassroom.description}
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setActiveTab('authoring')}
                size="sm"
                className="rounded-2xl text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Assign New Lab</span>
              </Button>

              <Button
                onClick={() => setActiveTab('grading')}
                variant="secondary"
                size="sm"
                className="rounded-2xl text-xs"
              >
                <Award className="w-4 h-4 text-accentOrange" />
                <span>Grading Queue ({classroomSubmissions.length})</span>
              </Button>
            </div>
          </div>

          {/* Assigned Labs in this Classroom */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#15171c] flex items-center gap-2">
                <Terminal className="w-4 h-4 text-accentOrange" />
                <span>Assigned Lab Practicals ({classroomLabs.length})</span>
              </h3>
            </div>

            {classroomLabs.length === 0 ? (
              <EmptyState
                icon={<Terminal className="h-8 w-8" />}
                title="No Labs Assigned Yet"
                description='Click "Assign New Lab" to create a Linux container practical with starter files and automated instructions.'
                className="bg-[#fcfdfe] py-12"
                action={(
                  <Button size="sm" onClick={() => setActiveTab('authoring')}>
                    Create First Lab
                  </Button>
                )}
              />
            ) : (
              <div className="space-y-3">
                {classroomLabs.map(lab => {
                  const labSubmissions = submissions.filter(s => s.labId === lab.id);

                  return (
                    <Card
                      key={lab.id}
                      padding="none"
                      className="flex flex-col justify-between gap-4 rounded-2xl border-[var(--line)] bg-[#fcfdfe] p-5 shadow-sm transition-all hover:border-gray-300 hover:bg-white md:flex-row md:items-center"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[#15171c] hover:text-accentOrange transition-colors cursor-pointer">
                            {lab.title}
                          </span>
                          <StatusBadge tone="neutral" className="text-[10px]">
                            {lab.totalPoints} Points
                          </StatusBadge>
                          <span className="text-[11px] text-[#6b7382]">
                            Due: {new Date(lab.dueAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-[#6b7382] line-clamp-1">
                          {lab.shortDescription}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] text-[#6b7382] font-mono">
                          <span>Starter Files: {lab.starterFiles?.map(f => f.name).join(', ') || 'None'}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2.5 flex-shrink-0">
                        {/* Student Preview Button */}
                        <Button
                          onClick={() => {
                            setActiveLabId(lab.id);
                            startLabSession(lab.id);
                          }}
                          variant="secondary"
                          size="sm"
                          className="min-h-0 px-3 py-1.5 text-xs"
                          title="Launch interactive container to test lab as student"
                        >
                          <Terminal className="w-3.5 h-3.5 text-accentOrange" />
                          <span>Test Lab</span>
                        </Button>

                        {/* View Submissions */}
                        <Button
                          onClick={() => setActiveTab('grading')}
                          variant="secondary"
                          size="sm"
                          className="min-h-0 px-3 py-1.5 text-xs"
                        >
                          <Users className="w-3.5 h-3.5 text-accentOrange" />
                          <span>{labSubmissions.length} Submissions</span>
                        </Button>

                        {/* Delete Lab */}
                        <button
                          onClick={() => deleteLab(lab.id)}
                          className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                          title="Delete Lab"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* CREATE CLASSROOM MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
          <Card as="section" padding="none" role="dialog" aria-modal="true" aria-labelledby="create-classroom-title" className="relative my-8 w-full max-w-lg space-y-6 rounded-3xl p-6 shadow-2xl animate-pop-in sm:p-8">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#15171c] text-white mx-auto shadow-md">
                <BookOpen className="w-6 h-6 text-accentOrange" />
              </div>
              <h2 id="create-classroom-title" className="text-2xl font-black text-[#15171c]">Create New Classroom</h2>
              <p className="text-xs text-[#6b7382]">
                Students can join using the unique classroom code you define
              </p>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label htmlFor="classroom-title" className="text-xs font-bold text-[#15171c] block mb-1">
                  Classroom Title
                </label>
                <input
                  id="classroom-title"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Operating Systems & Linux Lab"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3e6eb] text-xs text-[#15171c] focus:outline-none focus:border-accentOrange"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="classroom-create-code" className="text-xs font-bold text-[#15171c]">
                      Class Code
                    </label>
                    <button
                      type="button"
                      onClick={generateRandomCode}
                      className="text-[10px] text-accentOrange font-bold hover:underline"
                    >
                      Generate
                    </button>
                  </div>
                  <input
                    id="classroom-create-code"
                    type="text"
                    required
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. OS-303"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3e6eb] text-xs font-mono font-bold text-[#15171c] focus:outline-none focus:border-accentOrange uppercase"
                  />
                </div>

                <div>
                  <label htmlFor="classroom-section" className="text-xs font-bold text-[#15171c] block mb-1">
                    Section / Batch
                  </label>
                  <input
                    id="classroom-section"
                    type="text"
                    value={section}
                    onChange={e => setSection(e.target.value)}
                    placeholder="e.g. Section A (Fall 2026)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3e6eb] text-xs text-[#15171c] focus:outline-none focus:border-accentOrange"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="classroom-description" className="text-xs font-bold text-[#15171c] block mb-1">
                  Course Description
                </label>
                <textarea
                  id="classroom-description"
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Briefly describe the topics covered in this practical course..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3e6eb] text-xs text-[#15171c] focus:outline-none focus:border-accentOrange"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#e3e6eb]">
                <Button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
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
                  Create Classroom
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
