import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Lock,
  LogIn,
  ShieldCheck,
  Terminal,
  Users
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { StatusBadge } from './ui/StatusBadge';

const capabilities = [
  {
    icon: Terminal,
    title: 'A real Linux workspace',
    description: 'Launch a browser-based shell with starter files for the practical. No local environment to configure.'
  },
  {
    icon: BookOpen,
    title: 'Coursework in context',
    description: 'Instructors organise classes and practicals; students find instructions, files, and due dates together.'
  },
  {
    icon: Users,
    title: 'Review that stays human',
    description: 'Students submit written responses and terminal evidence. Faculty review the work and record the grade.'
  }
];

const steps = [
  { number: '01', title: 'Set the practical', description: 'Faculty add instructions, starter files, questions, and a due date.' },
  { number: '02', title: 'Work in the browser', description: 'Students open an isolated Linux session and complete the exercise.' },
  { number: '03', title: 'Submit for review', description: 'Answers and terminal evidence go to the instructor for evaluation.' }
];

const audienceDetails = [
  {
    icon: BookOpen,
    audience: 'For faculty',
    title: 'Shape each practical before it reaches students.',
    description: 'Build a lab with instructions, starter files, questions, points, and a due date, then publish it to a classroom.',
    features: [
      'Organize practicals by classroom',
      'Review submitted answers and terminal evidence',
      'Record grades and individual feedback'
    ]
  },
  {
    icon: Users,
    audience: 'For students',
    title: 'See the task, tools, and progress together.',
    description: 'Join a class with its code, find published practicals, work in the browser Linux workspace, and submit answers for review.',
    features: [
      'Start with supplied instructions and files',
      'Track labs from in progress to graded',
      'Review scores and instructor feedback'
    ]
  }
];

const faqs = [
  {
    question: 'Do students need Linux or Docker installed?',
    answer: 'No. Students use a modern browser. The lab container is provisioned by the backend when a session is launched.'
  },
  {
    question: 'How long does a lab session run?',
    answer: 'The current backend defaults to a 30-minute session. Administrators can adjust the duration in the backend configuration.'
  },
  {
    question: 'What does the container isolation mean?',
    answer: 'The current Docker setup runs a non-root container with restricted capabilities, resource limits, and no container network. Docker still shares the host Linux kernel, so this academic prototype is not a substitute for a microVM when running hostile workloads.'
  },
  {
    question: 'Is this ready for production deployment?',
    answer: 'VirtualLab is an academic prototype. Authentication and coursework records in the frontend are demo-oriented; review the deployment and security requirements before using it with real students or sensitive data.'
  }
];

export const LandingPageRefresh: React.FC = () => {
  const {
    currentUser,
    isAuthenticated,
    setActiveTab,
    startLabSession,
    setAuthModalOpen,
    backendStatus,
    checkBackendHealth
  } = useApp();

  const isFaculty = currentUser.role === 'teacher' || currentUser.role === 'faculty';

  const handlePrimaryAction = () => {
    if (!isAuthenticated) {
      setAuthModalOpen('signup');
      return;
    }

    if (isFaculty) {
      setActiveTab('authoring');
      return;
    }

    startLabSession('lab-linux-perm');
  };

  const handleSecondaryAction = () => {
    if (!isAuthenticated) {
      setAuthModalOpen('login');
      return;
    }

    setActiveTab(isFaculty ? 'classrooms' : 'dashboard');
  };

  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow"><span className="landing-eyebrow-dot" /> VirtualLab · Academic Linux labs</p>
          <h1>Practical work,<br /><span>without the setup.</span></h1>
          <p className="landing-intro">
            A straightforward place to publish computing practicals, work in a Linux environment, and review student submissions.
          </p>

          <div className="landing-actions">
            <Button type="button" className="landing-button landing-button-primary" onClick={handlePrimaryAction}>
              {isAuthenticated ? (isFaculty ? 'Create a practical' : 'Open the lab') : 'Create a demo profile'} <ArrowRight size={16} />
            </Button>
            <Button type="button" variant="secondary" className="landing-button landing-button-secondary" onClick={handleSecondaryAction}>
              {isAuthenticated ? (isFaculty ? 'View classrooms' : 'My practicals') : <><LogIn size={15} /> Sign in</>}
            </Button>
          </div>

          <div className="landing-proofline">
            <span><Check size={14} /> Browser-based workspace</span>
            <span><Check size={14} /> Short-lived lab sessions</span>
            <span><Check size={14} /> Faculty-led review</span>
          </div>
        </div>

        <Card as="aside" padding="none" className="workspace-preview" aria-label="Example Linux workspace preview">
          <div className="preview-topbar">
            <div className="preview-window-dots" aria-hidden="true"><i /><i /><i /></div>
            <span>Workspace preview</span>
            <StatusBadge tone="neutral" className="preview-label">Example</StatusBadge>
          </div>
          <div className="preview-assignment">
            <div className="preview-assignment-icon"><Terminal size={17} /></div>
            <div>
              <span className="preview-overline">OPERATING SYSTEMS · PRACTICAL 01</span>
              <strong>File permissions</strong>
            </div>
          </div>
          <div className="preview-terminal">
            <div className="preview-terminal-heading"><span>student@lab: ~/workspace</span><span>bash</span></div>
            <p><b>$</b> whoami</p>
            <p className="preview-output">student</p>
            <p><b>$</b> chmod 640 report.txt</p>
            <p><b>$</b> ls -l report.txt</p>
            <p className="preview-output">-rw-r----- 1 student student 142 report.txt</p>
            <span className="preview-cursor" aria-hidden="true" />
          </div>
          <div className="preview-footer">
            <span><Clock size={14} /> 30 minute session</span>
            <span><Lock size={13} /> No container network</span>
          </div>
          <p className="preview-caption">A sample of the workspace. A live session starts after sign-in.</p>
        </Card>
      </section>

      <section className="landing-capabilities" aria-labelledby="capabilities-heading">
        <div className="landing-section-heading">
          <div>
            <p className="landing-section-kicker">The platform</p>
            <h2 id="capabilities-heading">Everything needed for a practical.</h2>
          </div>
          <p>Keep the learning goal in focus, from the first instruction to the instructor’s review.</p>
        </div>
        <div className="capability-grid">
          {capabilities.map(({ icon: Icon, title, description }, index) => (
            <Card as="article" padding="none" className="capability-card" key={title}>
              <span className="capability-index">0{index + 1}</span>
              <div className="capability-icon"><Icon size={19} strokeWidth={1.8} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="landing-workflow" aria-labelledby="workflow-heading">
        <div className="workflow-heading">
          <p className="landing-section-kicker">A clear workflow</p>
          <h2 id="workflow-heading">From assignment to feedback.</h2>
        </div>
        <div className="workflow-steps">
          {steps.map(step => (
            <article className="workflow-step" key={step.number}>
              <span>{step.number}</span>
              <div><h3>{step.title}</h3><p>{step.description}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-audience" aria-labelledby="audience-heading">
        <div className="landing-section-heading">
          <div>
            <p className="landing-section-kicker">Made for the whole classroom</p>
            <h2 id="audience-heading">Clear tools for instructors and students.</h2>
          </div>
          <p>Keep practical setup, hands-on work, and review connected in one learning flow.</p>
        </div>
        <div className="audience-grid">
          {audienceDetails.map(({ icon: Icon, audience, title, description, features }) => (
            <Card as="article" padding="none" className="audience-card" key={audience}>
              <div className="audience-card-top">
                <div className="capability-icon"><Icon size={19} strokeWidth={1.8} /></div>
                <span>{audience}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <ul>
                {features.map(feature => (
                  <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section className="landing-details" aria-labelledby="details-heading">
        <div className="details-copy">
          <div className="details-icon"><ShieldCheck size={19} /></div>
          <p className="landing-section-kicker">The current lab profile</p>
          <h2 id="details-heading">A small, focused Linux environment.</h2>
          <p>The backend provisions a disposable Docker container for each active lab session, with resource limits and container networking disabled.</p>
          <button type="button" className="backend-status" onClick={checkBackendHealth} aria-live="polite">
            <span className={`status-dot ${backendStatus.online ? 'is-online' : ''}`} />
            {backendStatus.checking ? 'Checking lab backend…' : backendStatus.online ? 'Lab backend connected' : 'Lab backend unavailable'}
            <span className="status-refresh">Check status</span>
          </button>
        </div>
        <Card padding="none" className="details-specs" aria-label="Default container settings">
          <div><span>Session duration</span><strong>30 minutes</strong></div>
          <div><span>Memory limit</span><strong>128 MB</strong></div>
          <div><span>CPU limit</span><strong>0.25 vCPU</strong></div>
          <div><span>Container network</span><strong>Disabled</strong></div>
          <p>Default backend settings. Deployment configuration may differ.</p>
        </Card>
      </section>

      <section className="landing-faq" aria-labelledby="faq-heading">
        <div className="faq-heading">
          <p className="landing-section-kicker">A few useful details</p>
          <h2 id="faq-heading">Before you get started.</h2>
        </div>
        <div className="faq-list">
          {faqs.map(item => (
            <details className="faq-item" key={item.question}>
              <summary>{item.question}<ChevronDown size={17} /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="landing-prototype-note">
        <div className="prototype-note-icon"><Lock size={17} /></div>
        <div>
          <strong>Academic prototype</strong>
          <p>Docker shares the host kernel. This deployment is intended for coursework demonstrations, not untrusted production workloads.</p>
        </div>
        <Code2 size={18} className="prototype-note-mark" aria-hidden="true" />
      </section>

      <section className="landing-final-cta">
        <div>
          <p className="landing-section-kicker">Ready when you are</p>
          <h2>Make room for hands-on learning.</h2>
        </div>
        <Button type="button" className="landing-button landing-button-primary" onClick={handlePrimaryAction}>
          {isAuthenticated ? (isFaculty ? 'Create a practical' : 'Open the lab') : 'Create a demo profile'} <ArrowRight size={16} />
        </Button>
      </section>
    </div>
  );
};