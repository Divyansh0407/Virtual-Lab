import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Award,
  Terminal,
  BookOpen
} from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';
import { StatusBadge } from './ui/StatusBadge';

export const StudentGradesView: React.FC = () => {
  const { currentUser, submissions, setActiveLabId, setActiveTab, startLabSession } = useApp();

  const studentSubmissions = submissions.filter(s => s.studentId === currentUser.id);

  return (
    <div className="space-y-6 animate-fade-in">
      <Card padding="none" className="rounded-3xl p-6 shadow-sm sm:p-8">
        <PageHeader
          title="My Submissions & Grades"
          description="View your practical submissions, instructor evaluations, and marks"
          icon={<Award className="h-5 w-5" />}
          actions={(
            <StatusBadge tone="neutral" className="font-mono">
              Student: <span className="font-bold text-accentOrange">{currentUser.name}</span> ({currentUser.studentId})
            </StatusBadge>
          )}
        />
      </Card>

      {studentSubmissions.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-10 w-10" />}
          title="No Submissions Recorded Yet"
          description="Launch your assigned practicals from your dashboard, run the commands, and submit your work."
          className="py-12"
          action={(
            <Button size="sm" onClick={() => setActiveTab('dashboard')}>
              Go to Practicals Dashboard
            </Button>
          )}
        />
      ) : (
        <div className="space-y-4">
          {studentSubmissions.map(sub => {
            const isGraded = sub.status === 'graded';

            return (
              <Card as="article" key={sub.id} padding="none" className="space-y-4 rounded-3xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e3e6eb] pb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <StatusBadge tone="brand" className="font-mono">
                        {sub.classroomName}
                      </StatusBadge>
                      <h3 className="text-base font-bold text-[#15171c]">{sub.labTitle}</h3>
                    </div>
                    <p className="text-xs text-[#6b7382] mt-1">
                      Submitted: {new Date(sub.submittedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-right flex items-center gap-3">
                    <StatusBadge tone={isGraded ? 'success' : 'warning'}>
                      {isGraded ? 'Graded by Instructor' : 'Under Review'}
                    </StatusBadge>
                    <div className="text-right">
                      <span className="text-[10px] text-[#6b7382] uppercase font-bold block">Score</span>
                      <p className={`text-xl font-black font-mono ${isGraded ? 'text-emerald-600' : 'text-[var(--muted)]'}`}>
                        {isGraded ? `${sub.grade?.score} / 10` : '— / 10'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Faculty Feedback */}
                {isGraded && sub.grade?.feedback && (
                  <Card padding="compact" className="space-y-1 bg-[#f8f9fa]">
                    <p className="text-[10px] uppercase font-bold text-[var(--ink)] tracking-wider">
                      Instructor Feedback ({sub.grade.gradedBy || 'Faculty'}):
                    </p>
                    <p className="text-xs text-[var(--ink)] font-medium leading-relaxed">
                      "{sub.grade.feedback}"
                    </p>
                  </Card>
                )}

                {/* Re-open Workspace */}
                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => {
                      setActiveLabId(sub.labId);
                      startLabSession(sub.labId);
                    }}
                    variant="secondary"
                    size="sm"
                  >
                    <Terminal className="w-3.5 h-3.5 text-accentOrange" />
                    <span>Open Container Workspace</span>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
