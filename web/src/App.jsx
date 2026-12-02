import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Building2,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_CONFIG,
  INITIAL_EVALUATIONS,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_STUDENTS,
  ROLES,
  computeChecklistSummary,
} from './data/chmsuData';
import DashboardView from './components/DashboardView';
import PartnersView from './components/PartnersView';
import StudentsMatchingView from './components/StudentsMatchingView';
import MonitoringView from './components/MonitoringView';
import EvaluationsView from './components/EvaluationsView';
import ConfigReportsView from './components/ConfigReportsView';

const STORAGE_KEY = 'chmsu_heilims_state_v1';

function getNavItemsForRole(role) {
  if (role === 'student') {
    return [
      { id: 'dashboard', label: 'My OJT Overview', icon: LayoutDashboard },
      { id: 'students', label: 'My Application & Docs', icon: Users },
      { id: 'monitoring', label: 'My DTR & Weekly Logs', icon: ClipboardCheck },
      { id: 'partners', label: 'Partner Directory', icon: Building2 },
      { id: 'evaluations', label: 'My Evaluation', icon: Award },
    ];
  }
  if (role === 'faculty') {
    return [
      { id: 'dashboard', label: 'Faculty Dashboard', icon: LayoutDashboard },
      { id: 'students', label: 'Verify Advisee Docs', icon: Users },
      { id: 'monitoring', label: 'Advisee Journals & Progress', icon: ClipboardCheck },
      { id: 'evaluations', label: 'Advisee Evaluations', icon: Award },
      { id: 'partners', label: 'Industry Partners', icon: Building2 },
    ];
  }
  if (role === 'partner') {
    return [
      { id: 'dashboard', label: 'Partner Dashboard', icon: LayoutDashboard },
      { id: 'students', label: 'Endorsed & Hosted Interns', icon: Users },
      { id: 'monitoring', label: 'Approve Intern DTRs', icon: ClipboardCheck },
      { id: 'evaluations', label: 'Evaluate Interns', icon: Award },
      { id: 'partners', label: 'Company Slots & MOA', icon: Building2 },
    ];
  }
  return [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'partners', label: 'Partners & MOAs', icon: Building2 },
    { id: 'students', label: 'Applications & Matching', icon: Users },
    { id: 'monitoring', label: '486-Hr Monitoring', icon: ClipboardCheck },
    { id: 'evaluations', label: 'Digital Evaluations', icon: Award },
    { id: 'config', label: 'Config, CSV & Reports', icon: Settings },
  ];
}

function getInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.partners)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed data
  }
  return {
    activeRole: 'coordinator',
    students: INITIAL_STUDENTS,
    partners: INITIAL_PARTNERS,
    logs: INITIAL_LOGS,
    evaluations: INITIAL_EVALUATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    config: INITIAL_CONFIG,
  };
}

export default function App() {
  const [state, setState] = useState(getInitialState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signedInProfile, setSignedInProfile] = useState(null);
  const [currentStudentId, setCurrentStudentId] = useState('S-2023-001');
  const hydratedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    async function syncFromServer() {
      try {
        const stateRes = await fetch('/api/state');
        if (cancelled) return;

        if (stateRes.ok) {
          const data = await stateRes.json();
          if (data?.state && Array.isArray(data.state.students) && Array.isArray(data.state.partners)) {
            setState(data.state);
          } else {
            await fetch('/api/state', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(state),
            });
          }
        }
      } catch {
        // Offline / frontend-only mode uses localStorage
      } finally {
        hydratedRef.current = true;
      }
    }
    syncFromServer();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }

    if (!hydratedRef.current) return;
    fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    }).catch(() => {});
  }, [state]);

  const normalizedRole = state.activeRole === 'admin' ? 'coordinator' : state.activeRole;
  const currentRoleObj = ROLES.find((r) => r.id === normalizedRole) || ROLES[0];
  const navItems = getNavItemsForRole(normalizedRole);
  const unreadCount = state.notifications.filter((n) => n.unread).length;

  const pushNotification = (title, detail) => ({
    id: `N-${Date.now()}`,
    title,
    detail,
    time: 'Just now',
    unread: true,
  });

  const handleAddPartner = (newPartner) => {
    setState((prev) => ({
      ...prev,
      partners: [newPartner, ...prev.partners],
      notifications: [
        pushNotification('New Industry Partner Added', `${newPartner.name} registered (${newPartner.moaStatus}).`),
        ...prev.notifications,
      ],
    }));
  };

  const handleUpdateMoaStatus = (partnerId, moaStatus) => {
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((p) => (p.id === partnerId ? { ...p, moaStatus } : p)),
    }));
  };

  const handleAddStudent = (newStudent) => {
    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      notifications: [
        pushNotification('New Student OJT Application', `${newStudent.name} (${newStudent.program}) submitted an application.`),
        ...prev.notifications,
      ],
    }));
  };

  const handleToggleChecklistDoc = (studentId, docKey) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const nextChecklist = { ...s.checklist, [docKey]: !s.checklist[docKey] };
        const summary = computeChecklistSummary(nextChecklist, prev.config.mandatoryDocs);
        let nextStatus = s.status;
        if (s.status === 'Pending Documents' && summary.isComplete) {
          nextStatus = 'Ready for Matching';
        } else if (s.status === 'Ready for Matching' && !summary.isComplete) {
          nextStatus = 'Pending Documents';
        }
        return { ...s, checklist: nextChecklist, status: nextStatus };
      }),
    }));
  };

  const handleEndorseStudent = (studentId, partnerId) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      const partner = prev.partners.find((p) => p.id === partnerId);
      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                status: 'Endorsed',
                partnerId,
                checklist: { ...s.checklist, endorsement: true, moa: true },
              }
            : s
        ),
        notifications: [
          pushNotification(
            'Student Endorsed to Partner',
            `${student?.name || 'Intern'} endorsed to ${partner?.name || 'partner'}.`
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleDeployStudent = (studentId, partnerId) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      const partner = prev.partners.find((p) => p.id === partnerId);
      const wasDeployed =
        student?.status === 'Deployed / Ongoing' || student?.status === 'Completed';

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                status: 'Deployed / Ongoing',
                partnerId,
                evaluationStatus: s.evaluationStatus === 'Completed' ? 'Completed' : 'Pending',
                checklist: {
                  ...s.checklist,
                  endorsement: true,
                  moa: true,
                  acceptance: true,
                },
              }
            : s
        ),
        partners: prev.partners.map((p) =>
          p.id === partnerId && !wasDeployed
            ? { ...p, filledSlots: Math.min(p.totalSlots, p.filledSlots + 1) }
            : p
        ),
        notifications: [
          pushNotification(
            'Intern Placement Approved',
            `${student?.name || 'Intern'} is now Deployed at ${partner?.name || 'partner'}.`
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleSubmitLog = (newLog) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === newLog.studentId);
      return {
        ...prev,
        logs: [newLog, ...prev.logs],
        notifications: [
          pushNotification(
            'Weekly DTR Log Submitted',
            `${student?.name || 'Intern'} logged ${newLog.hours} hrs (${newLog.weekLabel}).`
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleVerifyLog = (logId, remarks) => {
    setState((prev) => {
      const targetLog = prev.logs.find((l) => l.id === logId);
      if (!targetLog || targetLog.status === 'Verified') return prev;

      return {
        ...prev,
        logs: prev.logs.map((l) =>
          l.id === logId
            ? {
                ...l,
                status: 'Verified',
                supervisorRemarks: remarks?.trim() || 'Verified and approved by supervisor.',
              }
            : l
        ),
        students: prev.students.map((s) => {
          if (s.id !== targetLog.studentId) return s;
          const nextHours = s.hoursCompleted + targetLog.hours;
          const nextStatus = nextHours >= s.requiredHours ? 'Completed' : s.status;
          return { ...s, hoursCompleted: nextHours, status: nextStatus };
        }),
      };
    });
  };

  const handleSubmitEvaluation = (newEval) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === newEval.studentId);
      return {
        ...prev,
        evaluations: [newEval, ...prev.evaluations],
        students: prev.students.map((s) =>
          s.id === newEval.studentId ? { ...s, evaluationStatus: 'Completed' } : s
        ),
        notifications: [
          pushNotification(
            'Evaluation Grade Submitted',
            `${student?.name || 'Intern'} received ${newEval.weightedScore}% (${newEval.transmutedGrade}).`
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleImportStudentsCsv = (importedStudents) => {
    setState((prev) => ({
      ...prev,
      students: [...importedStudents, ...prev.students],
      notifications: [
        pushNotification(
          'CSV Data Migration Completed',
          `Imported ${importedStudents.length} student record(s) into CHMSU HEI-LIMS.`
        ),
        ...prev.notifications,
      ],
    }));
  };

  const handleApplyProgramHours = () => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.status === 'Completed'
          ? s
          : {
              ...s,
              requiredHours: prev.config.programHours[s.program] || s.requiredHours,
            }
      ),
    }));
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    const identifier = loginEmail.trim().toLowerCase();
    const matchedRole =
      ROLES.find((r) => r.email.toLowerCase() === identifier && loginPassword === r.password) ||
      (identifier === 'admin@chmsu.edu.ph' && loginPassword === 'chmsu123'
        ? ROLES.find((r) => r.id === 'coordinator')
        : null);
    if (matchedRole) {
      setSignedInProfile(null);
      if (matchedRole.id === 'student') {
        setCurrentStudentId('S-2023-001');
      }
      setLoginError('');
      setState((prev) => ({ ...prev, activeRole: matchedRole.id }));
      setIsLoggedIn(true);
      setActiveTab('dashboard');
      return;
    }

    const matchedStudent = state.students.find(
      (s) =>
        (s.email?.toLowerCase() === identifier || s.studentNo.toLowerCase() === identifier) &&
        loginPassword === 'chmsu123'
    );
    if (matchedStudent) {
      setSignedInProfile({
        user: matchedStudent.name,
        office: `${matchedStudent.program} — ${matchedStudent.campus}`,
      });
      setCurrentStudentId(matchedStudent.id);
      setLoginError('');
      setState((prev) => ({ ...prev, activeRole: 'student' }));
      setIsLoggedIn(true);
      setActiveTab('dashboard');
      return;
    }

    setLoginError('Invalid email/Student ID or password. Please check your credentials.');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-chmsu-green-900 via-chmsu-green-800 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
          <div className="bg-chmsu-green-900 px-6 py-6 text-white flex items-center gap-3.5 border-b-4 border-chmsu-gold-500">
            <div className="w-12 h-12 rounded-xl bg-chmsu-gold-500 text-slate-900 flex items-center justify-center shrink-0 shadow">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">CHMSU HEI-LIMS</h1>
              <p className="text-xs text-chmsu-gold-400 font-semibold">
                Carlos Hilado Memorial State University
              </p>
              <p className="text-[11px] text-emerald-100">OJT & Industry Linkage Portal</p>
            </div>
          </div>

          <form onSubmit={handleSignIn} className="p-6 space-y-4 text-xs">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium">
                {loginError}
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email Address or Student ID
              </label>
              <input
                type="text"
                required
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder="name@chmsu.edu.ph or 2023-0142"
                className="w-full px-3 py-2.5 text-base sm:text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-chmsu-green-700"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder="Enter your password"
                className="w-full px-3 py-2.5 text-base sm:text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-chmsu-green-700"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-chmsu-green-800 hover:bg-chmsu-green-900 text-white font-bold text-sm shadow transition"
            >
              <LogIn className="w-4 h-4" /> Sign In to Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="no-print fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-chmsu-green-900 text-white flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-chmsu-gold-500 text-slate-900 flex items-center justify-center shrink-0 shadow">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold leading-tight tracking-tight">CHMSU HEI-LIMS</h1>
                <p className="text-[10px] text-chmsu-gold-400 font-semibold">
                  GREEN CHMSU ExCELSIOR!
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-chmsu-gold-500 text-slate-900 shadow-sm'
                      : 'text-emerald-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 text-[11px]">
          <p className="font-semibold text-chmsu-gold-400">CHMSU OJT Office</p>
          <p className="text-emerald-100/75 mt-0.5">{state.config.academicYear}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 px-3 sm:px-6 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-bold text-chmsu-green-900 truncate sm:hidden">
                  CHMSU HEI-LIMS
                </p>
                <p className="hidden sm:block text-xs font-bold text-chmsu-green-900 truncate">
                  Carlos Hilado Memorial State University — OJT Office
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {signedInProfile ? signedInProfile.user : currentRoleObj.user} •{' '}
                  {signedInProfile ? signedInProfile.office : currentRoleObj.office}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Active Role Badge */}
              <span className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-chmsu-green-50 border border-chmsu-green-100 text-xs font-bold text-chmsu-green-900">
                {currentRoleObj.label}
              </span>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                      <span className="text-xs font-bold text-slate-900">System Notifications</span>
                      <button
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
                          }))
                        }
                        className="text-[11px] font-semibold text-chmsu-green-800 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {state.notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs border ${
                            n.unread
                              ? 'bg-chmsu-green-50/70 border-chmsu-green-100'
                              : 'bg-slate-50 border-slate-100'
                          }`}
                        >
                          <div className="flex justify-between gap-2">
                            <span className="font-bold text-slate-900">{n.title}</span>
                            <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                          </div>
                          <p className="text-slate-600 mt-0.5">{n.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setLoginEmail('');
                  setLoginPassword('');
                  setLoginError('');
                  setIsLoggedIn(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active Module View */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              activeRole={normalizedRole}
              currentStudentId={currentStudentId}
              students={state.students}
              partners={state.partners}
              evaluations={state.evaluations}
              logs={state.logs}
              config={state.config}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'partners' && (
            <PartnersView
              activeRole={normalizedRole}
              partners={state.partners}
              onAddPartner={handleAddPartner}
              onUpdateMoaStatus={handleUpdateMoaStatus}
            />
          )}
          {activeTab === 'students' && (
            <StudentsMatchingView
              activeRole={normalizedRole}
              currentStudentId={currentStudentId}
              students={state.students}
              partners={state.partners}
              config={state.config}
              onToggleChecklistDoc={handleToggleChecklistDoc}
              onEndorseStudent={handleEndorseStudent}
              onDeployStudent={handleDeployStudent}
              onAddStudent={handleAddStudent}
            />
          )}
          {activeTab === 'monitoring' && (
            <MonitoringView
              activeRole={normalizedRole}
              currentStudentId={currentStudentId}
              students={state.students}
              partners={state.partners}
              logs={state.logs}
              config={state.config}
              onSubmitLog={handleSubmitLog}
              onVerifyLog={handleVerifyLog}
            />
          )}
          {activeTab === 'evaluations' && (
            <EvaluationsView
              activeRole={normalizedRole}
              currentStudentId={currentStudentId}
              students={state.students}
              partners={state.partners}
              evaluations={state.evaluations}
              onSubmitEvaluation={handleSubmitEvaluation}
            />
          )}
          {activeTab === 'config' && normalizedRole === 'coordinator' && (
              <ConfigReportsView
                students={state.students}
                partners={state.partners}
                evaluations={state.evaluations}
                config={state.config}
                onUpdateConfig={(nextConfig) => setState({ ...state, config: nextConfig })}
                onImportStudentsCsv={handleImportStudentsCsv}
                onApplyProgramHours={handleApplyProgramHours}
              />
            )}
        </main>
      </div>
    </div>
  );
}
