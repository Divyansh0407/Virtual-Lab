import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { RealTerminal } from './RealTerminal';
import {
  Terminal,
  Play,
  Square,
  RotateCcw,
  Clock,
  Cpu,
  FileCode,
  Send,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Copy,
  Plus,
  RefreshCw,
  Award,
  ChevronRight,
  Maximize2,
  Save,
  Check,
  Code2
} from 'lucide-react';
import { LabFile } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { StatusBadge } from './ui/StatusBadge';

export const LabWorkspace: React.FC = () => {
  const {
    currentUser,
    labs,
    activeLabId,
    activeSession,
    startLabSession,
    stopLabSession,
    reconnectLabSession,
    updateSessionFile,
    createSessionFile,
    submitLab,
    submissions,
    setActiveTab: setGlobalTab
  } = useApp();

  const currentLab = labs.find(l => l.id === activeLabId) || labs[0];

  const [activeTab, setActiveTab] = useState<'terminal' | 'editor' | 'guide' | 'submit'>('terminal');

  // Quick command executor reference into RealTerminal
  const quickCommandRef = useRef<((cmd: string) => void) | null>(null);

  const handleQuickRun = (cmd: string) => {
    if (quickCommandRef.current) {
      quickCommandRef.current(cmd);
    }
  };

  // Editor state
  const sessionFiles = activeSession?.files && activeSession.files.length > 0
    ? activeSession.files
    : currentLab?.starterFiles || [];

  const [selectedFileName, setSelectedFileName] = useState<string>(
    sessionFiles[0]?.name || 'solution.sh'
  );
  const [newFileModalOpen, setNewFileModalOpen] = useState(false);
  const [newFileNameInput, setNewFileNameInput] = useState('');
  const [saveSuccessToast, setSaveSuccessToast] = useState(false);

  const currentFile = sessionFiles.find(f => f.name === selectedFileName) || sessionFiles[0];

  // Submission answers state
  const [answers, setAnswers] = useState<Record<string, string>>({
    q1: 'Owner has Read+Write (6); Group has Read-only (4); Others have No access (0). This prevents untrusted users from tampering with files.',
    q2: '-rw-r----- 1 student student 142 Nov 24 report.txt'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const existingSub = submissions.find(
    s => s.labId === currentLab?.id && s.studentId === currentUser.id
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCreateFile = () => {
    if (!newFileNameInput.trim()) return;
    const cleanName = newFileNameInput.trim();
    createSessionFile(cleanName, `# ${cleanName}\n`);
    setSelectedFileName(cleanName);
    setNewFileNameInput('');
    setNewFileModalOpen(false);
  };

  const handleSaveFile = () => {
    setSaveSuccessToast(true);
    setTimeout(() => setSaveSuccessToast(false), 2000);
  };

  const handleSubmitLab = () => {
    if (!currentLab) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const terminalSnippet = activeSession?.terminalLogs?.slice(-10)?.join('\n') || 'Commands executed successfully.';
      submitLab(currentLab.id, answers, terminalSnippet);
      setIsSubmitting(false);
      setSubmittedSuccess(true);
    }, 600);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Workspace Top Header Bar */}
      <Card padding="none" className="flex flex-col justify-between gap-4 rounded-3xl p-5 shadow-sm md:flex-row md:items-center sm:p-6">
        <div>
          <div className="flex items-center space-x-2 flex-wrap">
            <StatusBadge tone="brand" className="font-mono">
              {currentLab?.classroomCode || 'CLASSROOM'}
            </StatusBadge>
            <span className="text-xs text-[#6b7382]">
              {currentLab?.classroomName || 'Practical Lab'}
            </span>
            <span className="text-xs text-[#6b7382]">•</span>
            <StatusBadge tone="neutral">
              {currentLab?.totalPoints || 10} Marks
            </StatusBadge>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#15171c] mt-1 tracking-tight">
            {currentLab?.title || 'Interactive Linux Lab Workspace'}
          </h1>
        </div>

        {/* Action Controls & Session Timer */}
        <div className="flex items-center space-x-3 flex-wrap">
          {activeSession && activeSession.state === 'running' ? (
            <>
              {/* Session Timer */}
              <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-2xl text-xs font-bold text-emerald-800">
                <Clock className="w-4 h-4 text-emerald-600 animate-spin-slow" />
                <span className="font-mono">{formatTime(activeSession.timeRemainingSeconds)}</span>
                <span className="text-[10px] uppercase font-bold text-emerald-600">Left</span>
              </div>

              {/* Container Status Pill */}
              <div className="hidden sm:flex items-center space-x-1.5 px-3 py-2 rounded-2xl bg-[#0d1117] text-white text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="truncate max-w-[140px]">{activeSession.containerRef}</span>
              </div>

              {/* Stop Lab Button */}
              <Button
                onClick={stopLabSession}
                variant="danger"
                size="sm"
                className="rounded-2xl"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Lab</span>
              </Button>
            </>
          ) : (
            <Button
              onClick={() => startLabSession(currentLab?.id)}
              size="sm"
              className="rounded-2xl px-6 text-xs shadow-md"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Lab on AWS EC2</span>
            </Button>
          )}
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div role="group" aria-label="Workspace sections" className="flex w-full max-w-full items-center space-x-1 overflow-x-auto rounded-2xl border border-[#e3e6eb] bg-[#f4f5f7] p-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('terminal')}
          aria-pressed={activeTab === 'terminal'}
          className={`flex shrink-0 items-center space-x-1.5 whitespace-nowrap rounded-xl px-4 py-2 transition-all ${
            activeTab === 'terminal'
              ? 'bg-[#15171c] text-white shadow-sm'
              : 'text-[#6b7382] hover:text-[#15171c]'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Interactive Bash Terminal</span>
          {activeSession?.state === 'running' && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('editor')}
          aria-pressed={activeTab === 'editor'}
          className={`flex shrink-0 items-center space-x-1.5 whitespace-nowrap rounded-xl px-4 py-2 transition-all ${
            activeTab === 'editor'
              ? 'bg-[#15171c] text-white shadow-sm'
              : 'text-[#6b7382] hover:text-[#15171c]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Code & File Editor</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('guide')}
          aria-pressed={activeTab === 'guide'}
          className={`flex shrink-0 items-center space-x-1.5 whitespace-nowrap rounded-xl px-4 py-2 transition-all ${
            activeTab === 'guide'
              ? 'bg-[#15171c] text-white shadow-sm'
              : 'text-[#6b7382] hover:text-[#15171c]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Tasks & Instructions</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('submit')}
          aria-pressed={activeTab === 'submit'}
          className={`flex shrink-0 items-center space-x-1.5 whitespace-nowrap rounded-xl px-4 py-2 transition-all ${
            activeTab === 'submit'
              ? 'bg-[#15171c] text-white shadow-sm'
              : 'text-[#6b7382] hover:text-[#15171c]'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Submit Lab</span>
          {existingSub && (
            <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.2 rounded-full font-bold">
              ✓
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: REAL TERMINAL */}
      {activeTab === 'terminal' && (
        <div className="space-y-3">
          {activeSession?.state === 'running' ? (
            <div className="rounded-3xl border border-gray-800 bg-[#0d1117] shadow-2xl overflow-hidden animate-pop-in flex flex-col">
              {/* Real Interactive xterm.js Terminal */}
              <div className="h-[500px] w-full">
                <RealTerminal
                  sessionId={activeSession.id}
                  ticket={activeSession.ticket || ''}
                  containerRef={activeSession.containerRef}
                  quickCommandRef={quickCommandRef}
                  onReconnect={reconnectLabSession}
                />
              </div>

              {/* Compact Quick Command Footer Bar */}
              <div className="px-4 py-2 bg-[#161b22] border-t border-gray-800 flex items-center justify-between flex-wrap gap-2 text-xs">
                <div className="flex items-center space-x-1.5 overflow-x-auto">
                  <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mr-1">Quick Run:</span>
                  {['whoami', 'pwd', 'ls -la', 'cat instructions.txt'].map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => handleQuickRun(cmd)}
                      className="px-2.5 py-1 rounded-lg bg-gray-800/90 hover:bg-gray-700 text-gray-200 font-mono text-[11px] border border-gray-700/60 transition-all"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-gray-500">
                  Image: virtuallab-linux:1.0
                </span>
              </div>
            </div>
          ) : activeSession?.state === 'starting' ? (
            <div className="rounded-3xl border border-[#e3e6eb] bg-[#0d1117] text-white shadow-xl flex flex-col items-center justify-center p-12 min-h-[480px] text-center animate-fade-in">
              <div className="w-16 h-16 rounded-3xl bg-[#161b22] border border-gray-800 flex items-center justify-center mb-4 text-accentOrange">
                <RefreshCw className="w-8 h-8 animate-spin text-accentOrange" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Allocating Container on AWS EC2</h3>
              <p className="text-xs text-gray-400 max-w-md mb-4 leading-relaxed font-mono">
                Provisioning hardened <code className="text-accentOrange">virtuallab-linux:1.0</code> sandbox with 128 MB RAM, 0.25 vCPU, and dropped capabilities...
              </p>
              <div className="flex items-center space-x-2 text-xs text-gray-500 font-mono">
                <span className="w-2 h-2 rounded-full bg-accentOrange animate-ping"></span>
                <span>Connecting interactive Bash WebSocket...</span>
              </div>
            </div>
          ) : activeSession?.state === 'failed' ? (
            <div className="rounded-3xl border border-rose-200 bg-white shadow-sm p-8 sm:p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#15171c]">Could Not Connect to AWS Backend</h3>
              <p className="text-xs text-[#6b7382] max-w-lg mx-auto leading-relaxed">
                {activeSession.errorMessage || 'Please verify that your EC2 backend is running and the SSH port forward tunnel on port 5001 is active.'}
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => startLabSession(currentLab?.id)}
                  size="sm"
                  className="rounded-xl px-6 text-xs shadow-md"
                >
                  Retry Container Provision
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#e3e6eb] bg-[#0d1117] text-white shadow-xl flex flex-col items-center justify-center p-12 min-h-[480px] text-center">
              <div className="w-16 h-16 rounded-3xl bg-[#161b22] border border-gray-800 flex items-center justify-center mb-4 text-accentOrange">
                <Terminal className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Active Container Terminal</h3>
              <p className="text-xs text-gray-400 max-w-md mb-6 leading-relaxed font-mono">
                Click below to spin up a disposable Ubuntu 24.04 container on AWS EC2 with full interactive Bash TTY support.
              </p>
              <Button
                onClick={() => startLabSession(currentLab?.id)}
                size="sm"
                className="rounded-2xl px-6 text-xs shadow-lg"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Launch Container on AWS EC2</span>
              </Button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CODE & FILE EDITOR (VSCODE-STYLED) */}
      {activeTab === 'editor' && (
        <div className="rounded-3xl border border-gray-800 bg-[#0d1117] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[540px]">
          {/* File Explorer Sidebar */}
          <div className="w-full md:w-60 bg-[#161b22] border-b md:border-b-0 md:border-r border-gray-800 p-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <span className="text-[11px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-accentOrange" />
                  <span>Workspace Files</span>
                </span>
                <Button
                  type="button"
                  onClick={() => setNewFileModalOpen(true)}
                  variant="dark"
                  size="sm"
                  className="min-h-0 rounded p-1 text-gray-300"
                  title="Create New File"
                  aria-label="Create new file"
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>

              <div className="space-y-1">
                {sessionFiles.map(file => (
                  <Button
                    key={file.name}
                    type="button"
                    onClick={() => setSelectedFileName(file.name)}
                    variant={selectedFileName === file.name ? 'dark-active' : 'dark'}
                    className={`w-full justify-start rounded-xl px-3 py-2 text-left text-xs font-mono transition-all ${
                      selectedFileName === file.name ? 'font-bold' : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{file.name}</span>
                    {file.isReadOnly && (
                      <span className="text-[9px] uppercase px-1 rounded bg-gray-800 text-gray-500 ml-auto">
                        RO
                      </span>
                    )}
                  </Button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-800 text-[10px] text-gray-500 font-mono">
              Working Directory: <code>/home/student/</code>
            </div>
          </div>

          {/* Main Editor Pane */}
          <div className="flex-1 flex flex-col bg-[#0d1117]">
            {/* Editor Top Bar */}
            <div className="bg-[#161b22] px-4 py-2 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold text-gray-200">{currentFile?.name}</span>
                {saveSuccessToast && (
                  <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 animate-pop-in">
                    <Check className="w-3 h-3" /> Saved!
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  onClick={handleSaveFile}
                  variant="dark"
                  size="sm"
                  className="min-h-0 rounded-lg px-3 py-1 text-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </Button>

                {activeSession?.state === 'running' && (
                  <Button
                    type="button"
                    onClick={() => {
                      setActiveTab('terminal');
                      if (currentFile?.name?.endsWith('.sh')) {
                        handleQuickRun(`bash ${currentFile.name}`);
                      } else if (currentFile?.name?.endsWith('.c')) {
                        handleQuickRun(`gcc ${currentFile.name} -o prog && ./prog`);
                      } else if (currentFile?.name?.endsWith('.py')) {
                        handleQuickRun(`python3 ${currentFile.name}`);
                      } else {
                        handleQuickRun(`cat ${currentFile?.name}`);
                      }
                    }}
                    size="sm"
                    className="min-h-0 rounded-lg px-3 py-1 text-xs"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Run in Terminal</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Code Textarea with Line Numbers */}
            <div className="flex-1 flex overflow-hidden min-h-[440px]">
              {/* Line numbers gutter */}
              <div className="bg-[#0d1117] select-none py-3 px-3 font-mono text-xs text-gray-600 text-right w-12 border-r border-gray-800">
                {Array.from({ length: Math.max(18, (currentFile?.content.split('\n').length || 1)) }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              {/* Textarea */}
              <textarea
                value={currentFile?.content || ''}
                onChange={e => {
                  if (currentFile && !currentFile.isReadOnly) {
                    updateSessionFile(currentFile.name, e.target.value);
                  }
                }}
                disabled={currentFile?.isReadOnly}
                className="flex-1 p-3 bg-transparent text-[#e6edf3] font-mono text-xs sm:text-sm focus:outline-none resize-none leading-relaxed"
                placeholder={currentFile?.isReadOnly ? 'Read-only starter instructions.' : 'Write code here...'}
                spellCheck={false}
              />
            </div>

            {/* Bottom Status Bar */}
            <div className="bg-[#161b22] px-4 py-1.5 border-t border-gray-800 flex items-center justify-between text-[11px] font-mono text-gray-500">
              <div className="flex items-center space-x-3">
                <span>Lines: {currentFile?.content?.split('\n').length || 1}</span>
                <span>Length: {currentFile?.content?.length || 0} chars</span>
              </div>
              <div className="flex items-center space-x-3">
                <span>UTF-8</span>
                <span>LF</span>
                <span>{currentFile?.name?.split('.').pop()?.toUpperCase() || 'TXT'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TASKS & INSTRUCTIONS */}
      {activeTab === 'guide' && (
        <Card className="space-y-6 rounded-3xl">
          <div className="border-b border-[#e3e6eb] pb-4">
            <h2 className="text-xl font-bold text-[#15171c] flex items-center space-x-2">
              <FileText className="w-5 h-5 text-accentOrange" />
              <span>Lab Specifications & Guidelines</span>
            </h2>
            <p className="text-xs text-[#6b7382] mt-1">
              Follow these instructions to complete the practical in your interactive container.
            </p>
          </div>

          <Card padding="compact" className="space-y-2 bg-[#f8f9fa]">
            <h3 className="text-xs uppercase font-bold text-[#15171c] tracking-wider">
              Prerequisites
            </h3>
            <ul className="space-y-1 text-xs text-[#6b7382]">
              {currentLab?.prerequisites?.map((p, i) => (
                <li key={i} className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accentOrange"></span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3 bg-[#fcfdfe]">
            <h3 className="text-sm font-bold text-[#15171c]">Instructions</h3>
            <div className="prose prose-sm max-w-none text-xs text-[#15171c] leading-relaxed whitespace-pre-wrap font-sans">
              {currentLab?.instructions}
            </div>
          </Card>
        </Card>
      )}

      {/* TAB 4: SUBMIT LAB */}
      {activeTab === 'submit' && (
        <Card className="space-y-6 rounded-3xl">
          <div className="border-b border-[#e3e6eb] pb-4 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#15171c] flex items-center space-x-2">
                <Send className="w-5 h-5 text-accentOrange" />
                <span>Submit Lab Practical for Grading</span>
              </h2>
              <p className="text-xs text-[#6b7382] mt-1">
                Your container history, code files, and written explanations will be submitted to your teacher.
              </p>
            </div>

            {submittedSuccess && (
              <div role="status" aria-live="polite" className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2 animate-pop-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Lab successfully submitted!</span>
              </div>
            )}
          </div>

          {/* Submission Questions */}
          <div className="space-y-4">
            {currentLab?.questions?.map((q, idx) => (
              <Card as="article" key={q.id} padding="compact" className="space-y-2 bg-[#fcfdfe]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#15171c]">Question {idx + 1} ({q.maxPoints} Points)</span>
                </div>
                <p className="text-xs text-[#6b7382] font-medium">{q.prompt}</p>
                <textarea
                  aria-label={`Answer to question ${idx + 1}`}
                  rows={3}
                  value={answers[q.id] || ''}
                  onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                  placeholder="Type your explanation or paste command evidence..."
                  className="w-full p-3 rounded-xl border border-[#e3e6eb] text-xs text-[#15171c] bg-white focus:outline-none focus:border-accentOrange"
                />
              </Card>
            ))}
          </div>

          <div className="pt-4 border-t border-[#e3e6eb] flex justify-end">
            <Button
              type="button"
              onClick={handleSubmitLab}
              disabled={isSubmitting}
              size="sm"
              className="rounded-2xl px-6 text-xs shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting to Teacher...' : 'Final Submit Lab'}</span>
            </Button>
          </div>
        </Card>
      )}

      {/* CREATE FILE MODAL */}
      {newFileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <Card as="section" padding="none" role="dialog" aria-modal="true" aria-labelledby="create-file-title" className="relative w-full max-w-sm space-y-4 rounded-3xl p-6 shadow-2xl animate-pop-in">
            <h3 id="create-file-title" className="text-lg font-bold text-[#15171c]">Create New File</h3>
            <label htmlFor="new-workspace-file" className="sr-only">New file name</label>
            <input
              id="new-workspace-file"
              type="text"
              autoFocus
              value={newFileNameInput}
              onChange={e => setNewFileNameInput(e.target.value)}
              placeholder="e.g. main.c, script.sh"
              className="w-full px-3 py-2.5 rounded-xl border border-[#e3e6eb] text-xs font-mono text-[#15171c] focus:outline-none focus:border-accentOrange"
            />
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                onClick={() => setNewFileModalOpen(false)}
                variant="secondary"
                size="sm"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleCreateFile}
                size="sm"
              >
                Create
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
