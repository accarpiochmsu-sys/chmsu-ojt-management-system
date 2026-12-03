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
  DOC_CHECKLIST_ITEMS,
  INITIAL_CONFIG,
  INITIAL_EVALUATIONS,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_STUDENTS,
  POST_CHECKLIST_ITEMS,
  ROLES,
  computeChecklistSummary,
  createPreChecklist,
  normalizePostChecklist,
  normalizePreChecklist,
} from './data/chmsuData';
import DashboardView from './components/DashboardView';
import PartnersView from './components/PartnersView';
import StudentsMatchingView from './components/StudentsMatchingView';
import MonitoringView from './components/MonitoringView';
import EvaluationsView from './components/EvaluationsView';
import ConfigReportsView from './components/ConfigReportsView';

const STORAGE_KEY = 'chmsu_heilims_state_v1';
const SESSION_STORAGE_KEY = 'chmsu_heilims_session_v1';

function normalizeRole(role) {
  if (role === 'coordinator' || role === 'faculty' || role === 'admin') return 'instructor';
  if (role === 'partner') return 'hte';
  if (role === 'student' || role === 'instructor' || role === 'hte') return role;
  return 'instructor';
}

function getNavItemsForRole(role) {
  if (role === 'student') {
    return [
      { id: 'dashboard', label: 'My OJT Overview', icon: LayoutDashboard },
      { id: 'students', label: 'My Application & Docs', icon: Users },
      { id: 'monitoring', label: 'My DTR & Weekly Logs', icon: ClipboardCheck },
      { id: 'partners', label: 'HTE Directory', icon: Building2 },
      { id: 'evaluations', label: 'My Evaluation', icon: Award },
    ];
  }
  if (role === 'hte') {
    return [
      { id: 'dashboard', label: 'HTE Dashboard', icon: LayoutDashboard },
      { id: 'students', label: 'Endorsed & Hosted Trainees', icon: Users },
      { id: 'monitoring', label: 'Approve Trainee DTRs', icon: ClipboardCheck },
      { id: 'evaluations', label: 'Evaluate Trainees', icon: Award },
      { id: 'partners', label: 'HTE Slots & MOA', icon: Building2 },
    ];
  }
  return [
    { id: 'dashboard', label: 'Instructor Dashboard', icon: LayoutDashboard },
    { id: 'partners', label: 'HTEs & MOAs', icon: Building2 },
    { id: 'students', label: 'Trainees & Matching', icon: Users },
    { id: 'monitoring', label: '600-Hr Monitoring', icon: ClipboardCheck },
    { id: 'evaluations', label: 'Trainee Evaluations', icon: Award },
    { id: 'config', label: 'Settings, CSV & Reports', icon: Settings },
  ];
}

function migrateNotifications(list) {
  if (!Array.isArray(list) || list.length === 0 || list.some((n) => !n.targetRole)) {
    return INITIAL_NOTIFICATIONS;
  }
  return list;
}

function isNotificationForCurrentUser(notif, role, studentId, partnerId = 'P-001') {
  if (!notif || notif.targetRole !== role) return false;
  if (role === 'student') return !notif.studentId || notif.studentId === studentId;
  if (role === 'hte') return !notif.partnerId || notif.partnerId === partnerId;
  return true;
}

function migrateState(parsed) {
  const rawConfig = parsed.config || INITIAL_CONFIG;
  const legacyHours = rawConfig.programHours?.BSIS === 486;
  const nextProgramHours = legacyHours
    ? { ...INITIAL_CONFIG.programHours }
    : { ...INITIAL_CONFIG.programHours, ...(rawConfig.programHours || {}) };

  const hasNewMandatory = DOC_CHECKLIST_ITEMS.some((d) => d.key in (rawConfig.mandatoryDocs || {}));
  const nextMandatoryDocs = hasNewMandatory
    ? { ...createPreChecklist(true), ...(rawConfig.mandatoryDocs || {}) }
    : createPreChecklist(true);

  const migratedStudents = (parsed.students || INITIAL_STUDENTS).map((s) => ({
    ...s,
    checklist: normalizePreChecklist(s.checklist),
    postChecklist: normalizePostChecklist(s.postChecklist),
    requiredHours:
      !s.requiredHours || s.requiredHours === 486 || s.requiredHours === 400 || s.requiredHours === 540
        ? 600
        : s.requiredHours,
  }));

  return {
    students: migratedStudents,
    partners: parsed.partners || INITIAL_PARTNERS,
    logs: parsed.logs || INITIAL_LOGS,
    evaluations: parsed.evaluations || INITIAL_EVALUATIONS,
    notifications: migrateNotifications(parsed.notifications),
    config: {
      ...INITIAL_CONFIG,
      ...rawConfig,
      programHours: nextProgramHours,
      mandatoryDocs: nextMandatoryDocs,
      signatories: {
        ...INITIAL_CONFIG.signatories,
        ...(rawConfig.signatories || {}),
      },
    },
  };
}

function getInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.partners)) {
        return migrateState(parsed);
      }
    }
  } catch {
    // Fallback to initial seed data
  }
  return {
    students: INITIAL_STUDENTS,
    partners: INITIAL_PARTNERS,
    logs: INITIAL_LOGS,
    evaluations: INITIAL_EVALUATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    config: INITIAL_CONFIG,
  };
}

function getInitialSession() {
  try {
    const raw =
      sessionStorage.getItem(SESSION_STORAGE_KEY) || localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.activeRole === 'string') {
        return {
          isLoggedIn: typeof parsed.isLoggedIn === 'boolean' ? parsed.isLoggedIn : true,
          activeRole: normalizeRole(parsed.activeRole),
          currentStudentId: parsed.currentStudentId || 'S-2023-001',
          currentPartnerId: parsed.currentPartnerId || 'P-001',
          signedInProfile: parsed.signedInProfile || null,
        };
      }
    }
  } catch {
    // Fallback to default session
  }
  return {
    isLoggedIn: true,
    activeRole: 'instructor',
    currentStudentId: 'S-2023-001',
    currentPartnerId: 'P-001',
    signedInProfile: null,
  };
}

export default function App() {
  const [state, setState] = useState(getInitialState);
  const [session, setSession] = useState(getInitialSession);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const hydratedRef = useRef(false);

  const { isLoggedIn, activeRole, currentStudentId, currentPartnerId, signedInProfile } = session;

  useEffect(() => {
    try {
      const serialized = JSON.stringify(session);
      sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
      localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  useEffect(() => {
    let cancelled = false;
    async function syncFromServer() {
      try {
        const stateRes = await fetch('/api/state');
        if (cancelled) return;

        if (stateRes.ok) {
          const data = await stateRes.json();
          if (data?.state && Array.isArray(data.state.students) && Array.isArray(data.state.partners)) {
            setState(migrateState(data.state));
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

  const normalizedRole = normalizeRole(activeRole);
  const currentRoleObj = ROLES.find((r) => r.id === normalizedRole) || ROLES[0];
  const navItems = getNavItemsForRole(normalizedRole);
  const visibleNotifications = state.notifications.filter((n) =>
    isNotificationForCurrentUser(n, normalizedRole, currentStudentId, currentPartnerId)
  );
  const unreadCount = visibleNotifications.filter((n) => n.unread).length;

  const pushNotification = ({
    title,
    detail,
    targetRole,
    studentId = null,
    partnerId = null,
    targetTab = 'dashboard',
  }) => ({
    id: `N-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    detail,
    time: 'Just now',
    unread: true,
    targetRole,
    studentId,
    partnerId,
    targetTab,
  });

  const handleAddPartner = (newPartner) => {
    setState((prev) => ({
      ...prev,
      partners: [newPartner, ...prev.partners],
      notifications: [
        pushNotification({
          title: 'New HTE Partner Registered',
          detail: `${newPartner.name} added (${newPartner.moaStatus}).`,
          targetRole: 'instructor',
          targetTab: 'partners',
        }),
        ...prev.notifications,
      ],
    }));
  };

  const handleUpdateMoaStatus = (partnerId, moaStatus) => {
    setState((prev) => {
      const partner = prev.partners.find((p) => p.id === partnerId);
      return {
        ...prev,
        partners: prev.partners.map((p) => (p.id === partnerId ? { ...p, moaStatus } : p)),
        notifications: [
          pushNotification({
            title: 'MOA Status Updated',
            detail: `${partner?.name || 'Your HTE'} MOA status is now ${moaStatus}.`,
            targetRole: 'hte',
            partnerId,
            targetTab: 'partners',
          }),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleAddStudent = (newStudent) => {
    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      notifications: [
        pushNotification({
          title: 'New Trainee OJT Application',
          detail: `${newStudent.name} (${newStudent.program}) submitted an OJT application.`,
          targetRole: 'instructor',
          targetTab: 'students',
        }),
        ...prev.notifications,
      ],
    }));
  };

  const handleToggleChecklistDoc = (studentId, docKey) => {
    if (normalizedRole !== 'instructor') return;
    setState((prev) => {
      const targetStudent = prev.students.find((s) => s.id === studentId);
      if (!targetStudent) return prev;
      const nextChecked = !targetStudent.checklist[docKey];
      const docLabel = DOC_CHECKLIST_ITEMS.find((d) => d.key === docKey)?.label || docKey;
      const previewChecklist = { ...targetStudent.checklist, [docKey]: nextChecked };
      const previewSummary = computeChecklistSummary(previewChecklist, prev.config.mandatoryDocs);

      const notif = pushNotification({
        title: previewSummary.isComplete
          ? 'All Pre-Deployment Requirements Verified'
          : 'Pre-Deployment Requirement Updated',
        detail: previewSummary.isComplete
          ? `All ${previewSummary.total}/${previewSummary.total} pre-deployment requirements are verified. You are ready to start your OJT!`
          : `Your "${docLabel}" requirement was marked ${nextChecked ? 'Submitted / Verified' : 'Pending'} (${previewSummary.completed}/${previewSummary.total}).`,
        targetRole: 'student',
        studentId,
        targetTab: 'students',
      });

      return {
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
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const handleTogglePostChecklistDoc = (studentId, docKey) => {
    if (normalizedRole !== 'instructor') return;
    setState((prev) => {
      const targetStudent = prev.students.find((s) => s.id === studentId);
      if (!targetStudent) return prev;
      const currentPost = normalizePostChecklist(targetStudent.postChecklist);
      const nextChecked = !currentPost[docKey];
      const docLabel = POST_CHECKLIST_ITEMS.find((d) => d.key === docKey)?.label || docKey;

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                postChecklist: { ...normalizePostChecklist(s.postChecklist), [docKey]: nextChecked },
              }
            : s
        ),
        notifications: [
          pushNotification({
            title: 'Post-OJT Requirement Updated',
            detail: `Your "${docLabel}" post-OJT requirement was marked ${nextChecked ? 'Verified' : 'Pending'} by OJT Coordinator.`,
            targetRole: 'student',
            studentId,
            targetTab: 'students',
          }),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleSelectStudentCompany = (studentId, { partnerId = null, proposedCompany = null }) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      if (!student) return prev;
      const chosenPartner = partnerId ? prev.partners.find((p) => p.id === partnerId) : null;
      const companyLabel = chosenPartner ? chosenPartner.name : proposedCompany?.name || 'a company';

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                preferredPartnerId: partnerId,
                proposedCompany: partnerId ? null : proposedCompany,
              }
            : s
        ),
        notifications: [
          pushNotification({
            title: 'Trainee Selected OJT Company',
            detail: `${student.name} (${student.program}) chose ${companyLabel}${proposedCompany ? ' (Proposed New HTE)' : ''} for their OJT.`,
            targetRole: 'instructor',
            targetTab: 'students',
          }),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleApproveProposedCompany = (studentId) => {
    if (normalizedRole !== 'instructor') return;
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      if (!student || !student.proposedCompany?.name) return prev;

      const pc = student.proposedCompany;
      const newPartnerId = `P-${String(prev.partners.length + 1).padStart(3, '0')}`;
      const slug = pc.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 18);
      const newPartner = {
        id: newPartnerId,
        name: pc.name.trim(),
        industry: pc.industry?.trim() || 'Industry Partner',
        city: pc.city?.trim() || student.preferredCity || 'Bacolod City',
        contactPerson: pc.contactPerson?.trim() || 'HR Training Supervisor',
        contactEmail: pc.contactEmail?.trim() || `hr@${slug || 'partner'}.ph`,
        password: 'chmsu123',
        moaStatus: 'Pending Review',
        moaExpiry: '2028-05-30',
        totalSlots: 4,
        filledSlots: 0,
        targetPrograms: [student.program],
        requiredSkills: student.skills.slice(0, 3),
        campusPreference: student.campus,
      };

      return {
        ...prev,
        partners: [newPartner, ...prev.partners],
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                preferredPartnerId: newPartnerId,
                partnerId: newPartnerId,
                status:
                  s.status === 'Deployed / Ongoing' || s.status === 'Completed'
                    ? s.status
                    : 'Endorsed',
                proposedCompany: null,
              }
            : s
        ),
        notifications: [
          pushNotification({
            title: 'Proposed OJT Company Registered',
            detail: `${newPartner.name} was registered in CHMSU HTEs and linked to your OJT application.`,
            targetRole: 'student',
            studentId,
            targetTab: 'students',
          }),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleEndorseStudent = (studentId, partnerId) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      const partner = prev.partners.find((p) => p.id === partnerId);
      if (!student || !partner) return prev;

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                status: 'Endorsed',
                partnerId,
                preferredPartnerId: partnerId,
              }
            : s
        ),
        notifications: [
          pushNotification({
            title: 'Endorsed to HTE',
            detail: `You have been endorsed to ${partner?.name || 'an HTE'}. View your Endorsement Letter.`,
            targetRole: 'student',
            studentId,
            targetTab: 'students',
          }),
          pushNotification({
            title: 'New Trainee Endorsed',
            detail: `${student?.name || 'A CHMSU trainee'} (${student?.program || ''}) was endorsed to your HTE.`,
            targetRole: 'hte',
            partnerId,
            targetTab: 'students',
          }),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleDeployStudent = (studentId, partnerId) => {
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      const partner = prev.partners.find((p) => p.id === partnerId);
      if (!student) return prev;
      const summary = computeChecklistSummary(student.checklist, prev.config.mandatoryDocs);
      if (!summary.isComplete) return prev;

      const wasDeployed =
        student.status === 'Deployed / Ongoing' || student.status === 'Completed';

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                status: 'Deployed / Ongoing',
                partnerId,
                evaluationStatus: s.evaluationStatus === 'Completed' ? 'Completed' : 'Pending',
              }
            : s
        ),
        partners: prev.partners.map((p) =>
          p.id === partnerId && !wasDeployed
            ? { ...p, filledSlots: Math.min(p.totalSlots, p.filledSlots + 1) }
            : p
        ),
        notifications: [
          pushNotification({
            title: 'Placement Approved & Deployed',
            detail: `Your OJT deployment at ${partner?.name || 'your HTE'} is now active. You may begin logging DTRs.`,
            targetRole: 'student',
            studentId,
            targetTab: 'dashboard',
          }),
          pushNotification({
            title: 'Trainee Deployed at HTE',
            detail: `${student?.name || 'Trainee'} was accepted and deployed at ${partner?.name || 'HTE'}.`,
            targetRole: 'instructor',
            targetTab: 'students',
          }),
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
          pushNotification({
            title: 'Weekly DTR Awaiting Approval',
            detail: `${student?.name || 'Trainee'} submitted ${newLog.weekLabel} (${newLog.hours} hrs) for approval.`,
            targetRole: 'hte',
            partnerId: student?.partnerId || 'P-001',
            targetTab: 'monitoring',
          }),
          pushNotification({
            title: 'Trainee Weekly Log Submitted',
            detail: `${student?.name || 'Trainee'} logged ${newLog.hours} hrs (${newLog.weekLabel}).`,
            targetRole: 'instructor',
            targetTab: 'monitoring',
          }),
          ...prev.notifications,
        ],
      };
    });
  };

  const handleVerifyLog = (logId, remarks, approvedHours) => {
    setState((prev) => {
      const targetLog = prev.logs.find((l) => l.id === logId);
      if (!targetLog || targetLog.status === 'Verified') return prev;

      const parsedHours = Number(approvedHours);
      const finalHours =
        approvedHours != null && approvedHours !== '' && !Number.isNaN(parsedHours)
          ? Math.max(0, Math.min(80, Math.round(parsedHours)))
          : targetLog.hours;
      const hoursAdjusted = finalHours !== targetLog.hours;

      const student = prev.students.find((s) => s.id === targetLog.studentId);
      const nextHours = (student?.hoursCompleted || 0) + finalHours;
      const completedNow = student && nextHours >= student.requiredHours;

      const nextNotifications = [
        pushNotification({
          title: `${targetLog.weekLabel} DTR Approved (+${finalHours} hrs)`,
          detail: hoursAdjusted
            ? `Your HTE supervisor adjusted and approved ${finalHours} hrs (submitted ${targetLog.hours} hrs; ${nextHours}/${student?.requiredHours || 600} hrs total).`
            : `Your HTE supervisor approved ${finalHours} hrs (${nextHours}/${student?.requiredHours || 600} hrs total).`,
          targetRole: 'student',
          studentId: targetLog.studentId,
          targetTab: 'monitoring',
        }),
        ...prev.notifications,
      ];

      if (completedNow) {
        nextNotifications.unshift(
          pushNotification({
            title: 'Trainee Completed OJT Hours',
            detail: `${student.name} reached ${nextHours}/${student.requiredHours} required OJT hours.`,
            targetRole: 'instructor',
            targetTab: 'monitoring',
          })
        );
      }

      return {
        ...prev,
        logs: prev.logs.map((l) =>
          l.id === logId
            ? {
                ...l,
                hours: finalHours,
                status: 'Verified',
                supervisorRemarks:
                  remarks?.trim() ||
                  (hoursAdjusted
                    ? `Verified with adjusted hours (${targetLog.hours} → ${finalHours} hrs).`
                    : 'Verified and approved by supervisor.'),
              }
            : l
        ),
        students: prev.students.map((s) => {
          if (s.id !== targetLog.studentId) return s;
          const updatedHours = s.hoursCompleted + finalHours;
          const nextStatus = updatedHours >= s.requiredHours ? 'Completed' : s.status;
          return { ...s, hoursCompleted: updatedHours, status: nextStatus };
        }),
        notifications: nextNotifications,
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
          pushNotification({
            title: 'Final OJT Evaluation Posted',
            detail: `Your HTE supervisor submitted your final grade: ${newEval.weightedScore}% (${newEval.transmutedGrade}).`,
            targetRole: 'student',
            studentId: newEval.studentId,
            targetTab: 'evaluations',
          }),
          pushNotification({
            title: 'HTE Evaluation Submitted',
            detail: `${student?.name || 'Trainee'} received ${newEval.weightedScore}% (${newEval.transmutedGrade}).`,
            targetRole: 'instructor',
            targetTab: 'evaluations',
          }),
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
        pushNotification({
          title: 'CSV Data Migration Completed',
          detail: `Imported ${importedStudents.length} trainee record(s) into CHMSU HEI-LIMS.`,
          targetRole: 'instructor',
          targetTab: 'students',
        }),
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
    const legacyRoleAlias =
      (identifier === 'coordinator@chmsu.edu.ph' ||
        identifier === 'faculty@chmsu.edu.ph' ||
        identifier === 'admin@chmsu.edu.ph') &&
      loginPassword === 'chmsu123'
        ? ROLES.find((r) => r.id === 'instructor')
        : identifier === 'hr@negrostech.ph' && loginPassword === 'chmsu123'
        ? ROLES.find((r) => r.id === 'hte')
        : null;

    const matchedRole =
      ROLES.find((r) => r.email.toLowerCase() === identifier && loginPassword === r.password) ||
      legacyRoleAlias;
    if (matchedRole) {
      setLoginError('');
      setSession({
        isLoggedIn: true,
        activeRole: matchedRole.id,
        currentStudentId: matchedRole.id === 'student' ? 'S-2023-001' : currentStudentId,
        currentPartnerId: matchedRole.id === 'hte' ? 'P-001' : currentPartnerId,
        signedInProfile: null,
      });
      setActiveTab('dashboard');
      return;
    }

    const matchedPartner = state.partners.find(
      (p) =>
        p.contactEmail?.toLowerCase() === identifier &&
        loginPassword === (p.password || 'chmsu123')
    );
    if (matchedPartner) {
      setLoginError('');
      setSession({
        isLoggedIn: true,
        activeRole: 'hte',
        currentStudentId,
        currentPartnerId: matchedPartner.id,
        signedInProfile: {
          user: matchedPartner.name,
          office: `${matchedPartner.contactPerson} — HTE Training Supervisor`,
        },
      });
      setActiveTab('dashboard');
      return;
    }

    const matchedStudent = state.students.find(
      (s) =>
        (s.email?.toLowerCase() === identifier || s.studentNo.toLowerCase() === identifier) &&
        loginPassword === (s.password || 'chmsu123')
    );
    if (matchedStudent) {
      setLoginError('');
      setSession({
        isLoggedIn: true,
        activeRole: 'student',
        currentStudentId: matchedStudent.id,
        currentPartnerId,
        signedInProfile: {
          user: matchedStudent.name,
          office: `${matchedStudent.program} — ${matchedStudent.campus}`,
        },
      });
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
                      <span className="text-xs font-bold text-slate-900 truncate pr-2">
                        {currentRoleObj.label} Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              notifications: prev.notifications.map((n) =>
                                isNotificationForCurrentUser(
                                  n,
                                  normalizedRole,
                                  currentStudentId,
                                  currentPartnerId
                                )
                                  ? { ...n, unread: false }
                                  : n
                              ),
                            }))
                          }
                          className="text-[11px] font-semibold text-chmsu-green-800 hover:underline shrink-0"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {visibleNotifications.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-6">
                          No notifications for your account yet.
                        </p>
                      ) : (
                        visibleNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setState((prev) => ({
                                ...prev,
                                notifications: prev.notifications.map((item) =>
                                  item.id === n.id ? { ...item, unread: false } : item
                                ),
                              }));
                              setNotifOpen(false);
                              if (n.targetTab) setActiveTab(n.targetTab);
                            }}
                            className={`w-full text-left p-2.5 rounded-xl text-xs border transition hover:border-chmsu-green-600 ${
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
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setNotifOpen(false);
                  setLoginEmail('');
                  setLoginPassword('');
                  setLoginError('');
                  setSession((prev) => ({ ...prev, isLoggedIn: false }));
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
              currentPartnerId={currentPartnerId}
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
              currentPartnerId={currentPartnerId}
              partners={state.partners}
              onAddPartner={handleAddPartner}
              onUpdateMoaStatus={handleUpdateMoaStatus}
            />
          )}
          {activeTab === 'students' && (
            <StudentsMatchingView
              activeRole={normalizedRole}
              currentStudentId={currentStudentId}
              currentPartnerId={currentPartnerId}
              students={state.students}
              partners={state.partners}
              config={state.config}
              onToggleChecklistDoc={handleToggleChecklistDoc}
              onTogglePostChecklistDoc={handleTogglePostChecklistDoc}
              onSelectStudentCompany={handleSelectStudentCompany}
              onApproveProposedCompany={handleApproveProposedCompany}
              onEndorseStudent={handleEndorseStudent}
              onDeployStudent={handleDeployStudent}
              onAddStudent={handleAddStudent}
            />
          )}
          {activeTab === 'monitoring' && (
            <MonitoringView
              activeRole={normalizedRole}
              currentStudentId={currentStudentId}
              currentPartnerId={currentPartnerId}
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
              currentPartnerId={currentPartnerId}
              students={state.students}
              partners={state.partners}
              evaluations={state.evaluations}
              onSubmitEvaluation={handleSubmitEvaluation}
            />
          )}
          {activeTab === 'config' && normalizedRole === 'instructor' && (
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
