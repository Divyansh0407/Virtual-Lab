import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Award,
  CheckCircle2,
  FileCode,
  FileText,
  Terminal,
  Save
} from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';
import { StatusBadge } from './ui/StatusBadge';

export const FacultyGradingQueue: React.FC = () => {
  const { submissions, gradeSubmission } = useApp();

  const [selectedSubId, setSelectedSubId] = useState<string>(submissions[0]?.id || '');
  const [filter, setFilter] = useState<'all' | 'pending' | 'graded'>('all');

  const selectedSubmission = submissions.find(s => s.id === selectedSubId) || submissions[0];

  const [score, setScore] = useState<number>(selectedSubmission?.grade?.score || 10);
  const [feedback, setFeedback] = useState<string>(
    selectedSubmission?.grade?.feedback || 'Accurate command execution and clear explanation.'
  );
  const [publishedToast, setPublishedToast] = useState(false);

  React.useEffect(() => {
    if (selectedSubmission) {
      setScore(selectedSubmission.grade?.score ?? 10);
      setFeedback(
        selectedSubmission.grade?.feedback ??
          'Accurate command execution and sound technical explanation.'
      );
    }
  }, [selectedSubId]);

  const filteredSubmissions = submissions.filter(sub => {
    if (filter === 'pending') return sub.status !== 'graded';
    if (filter === 'graded') return sub.status === 'graded';
    return true;
  });

  const handlePublish = () => {
    if (!selectedSubmission) return;
    gradeSubmission(selectedSubmission.id, score, feedback);
    setPublishedToast(true);
    setTimeout(() => setPublishedToast(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Filter */}
      <Card padding="none" className="rounded-3xl p-6 shadow-sm sm:p-8">
        <PageHeader
          title="Student Submissions & Evaluation"
          description="Inspect student terminal logs, review code files, and submit official grades"
          icon={<Award className="h-5 w-5" />}
          actions={(
            <div className="flex items-center rounded-2xl border border-[var(--line)] bg-[#f4f5f7] p-1 text-xs font-bold">
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl transition-all ${
                  filter === 'all' ? 'bg-white text-[#15171c] shadow-sm' : 'text-[#6b7382]'
                }`}
              >
                All ({submissions.length})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'pending'}
                onClick={() => setFilter('pending')}
                className={`px-3.5 py-1.5 rounded-xl transition-all ${
                  filter === 'pending' ? 'bg-white text-[#15171c] shadow-sm' : 'text-[#6b7382]'
                }`}
              >
                Pending
              </button>
              <button
                type="button"
                aria-pressed={filter === 'graded'}
                onClick={() => setFilter('graded')}
                className={`px-3.5 py-1.5 rounded-xl transition-all ${
                  filter === 'graded' ? 'bg-white text-[#15171c] shadow-sm' : 'text-[#6b7382]'
                }`}
              >
                Graded
              </button>
            </div>
          )}
        />
      </Card>

      {submissions.length === 0 ? (
        <EmptyState
          icon={<Award className="h-10 w-10" />}
          title="No Submissions Yet"
          description="When students complete practicals in their containers, their work will appear here."
          className="py-12"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Submission List (Left Column) */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6b7382] px-1">
              Submissions ({filteredSubmissions.length})
            </h3>

            <div className="space-y-2">
              {filteredSubmissions.map(sub => {
                const isSelected = selectedSubmission?.id === sub.id;
                const isGraded = sub.status === 'graded';

                return (
                  <button
                    type="button"
                    key={sub.id}
                    onClick={() => setSelectedSubId(sub.id)}
                    aria-pressed={isSelected}
                    className={`w-full rounded-2xl border bg-white p-4 text-left transition-all ${
                      isSelected
                        ? 'border-accentOrange ring-2 ring-accentOrange/10 shadow-md'
                        : 'border-[#e3e6eb] hover:border-gray-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[#15171c]">
                        {sub.studentName}
                      </span>
                      <StatusBadge tone={isGraded ? 'success' : 'warning'} className="text-[10px]">
                        {isGraded ? `Graded (${sub.grade?.score}/10)` : 'Pending Review'}
                      </StatusBadge>
                    </div>

                    <p className="text-xs text-[#6b7382] font-medium line-clamp-1">
                      {sub.labTitle}
                    </p>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#6b7382]">
                      <span className="font-mono text-[10px]">{sub.classroomName}</span>
                      <span>{new Date(sub.submittedAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submission Details & Grading Panel (Right Column) */}
          {selectedSubmission && (
            <Card padding="none" className="lg:col-span-7 space-y-6 rounded-3xl p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-[#e3e6eb]">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-accentOrange">{selectedSubmission.classroomName}</span>
                    <span className="text-xs text-[#6b7382]">•</span>
                    <span className="text-xs text-[#6b7382]">Submitted {new Date(selectedSubmission.submittedAt).toLocaleString()}</span>
                  </div>
                  <h2 className="text-xl font-black text-[#15171c] mt-0.5">
                    {selectedSubmission.labTitle}
                  </h2>
                  <p className="text-xs text-[#6b7382] font-medium">
                    Student: <span className="font-bold text-[#15171c]">{selectedSubmission.studentName}</span>
                  </p>
                </div>

                {publishedToast && (
                  <div role="status" aria-live="polite" className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 flex items-center gap-1.5 animate-pop-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Grade Recorded!</span>
                  </div>
                )}
              </div>

              {/* Student Answers */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#15171c] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-accentOrange" />
                  <span>Student Written Answers</span>
                </h4>

                <div className="space-y-2">
                  {Object.entries(selectedSubmission.answers || {}).map(([key, val]) => (
                    <Card key={key} padding="compact" className="bg-[#f8f9fa] text-xs">
                      <p className="text-[10px] uppercase font-bold text-[#6b7382] mb-1">Response ({key})</p>
                      <p className="text-[#15171c] font-medium leading-relaxed whitespace-pre-wrap">{val}</p>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Terminal Logs & Output */}
              {selectedSubmission.terminalSnapshot && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#15171c] flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-accentOrange" />
                    <span>Captured Container Terminal Commands</span>
                  </h4>
                  <pre className="p-4 rounded-2xl bg-[#0d1117] text-[#e6edf3] font-mono text-xs overflow-x-auto max-h-48 border border-gray-800">
                    {selectedSubmission.terminalSnapshot}
                  </pre>
                </div>
              )}

              {/* Code Files Snapshot */}
              {selectedSubmission.filesSnapshot && selectedSubmission.filesSnapshot.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#15171c] flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-accentOrange" />
                    <span>Files Snapshot</span>
                  </h4>
                  <div className="space-y-2">
                    {selectedSubmission.filesSnapshot.map((file, i) => (
                      <Card key={i} padding="compact" className="space-y-1 bg-[#f8f9fa]">
                        <span className="text-xs font-mono font-bold text-[#15171c]">{file.name}</span>
                        <pre className="p-2.5 rounded-lg bg-white border border-[#e3e6eb] text-[11px] font-mono text-gray-800 overflow-x-auto max-h-36">
                          {file.content}
                        </pre>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Grading Input Form */}
              <Card padding="compact" className="space-y-4 bg-[#f8f9fa]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#15171c] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-accentOrange" />
                  <span>Assign Score & Feedback</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="grade-score" className="text-xs font-bold text-[#15171c] block mb-1">
                      Score (out of 10)
                    </label>
                    <input
                      id="grade-score"
                      type="number"
                      min={0}
                      max={10}
                      value={score}
                      onChange={e => setScore(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-white text-xs font-bold text-[#15171c] focus:outline-none focus:border-accentOrange"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="grade-feedback" className="text-xs font-bold text-[#15171c] block mb-1">
                      Faculty Remarks / Feedback
                    </label>
                    <input
                      id="grade-feedback"
                      type="text"
                      value={feedback}
                      onChange={e => setFeedback(e.target.value)}
                      placeholder="Feedback for the student..."
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-white text-xs text-[#15171c] focus:outline-none focus:border-accentOrange"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={handlePublish}
                    size="sm"
                    className="text-xs shadow-md"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save & Publish Grade</span>
                  </Button>
                </div>
              </Card>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
