import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Building2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  GraduationCap,
  TrendingUp,
  Users,
} from 'lucide-react';
import { CAMPUSES, DOC_CHECKLIST_ITEMS, computeChecklistSummary } from '../data/chmsuData';
import { ProgressBar, StatusBadge } from './SharedUI';

export default function DashboardView({
  activeRole,
  currentStudentId,
  students,
  partners,
  evaluations,
  logs,
  config,
  onNavigate,
}) {
  // 1. STUDENT INTERN DASHBOARD
  if (activeRole === 'student') {
    const myStudent =
      students.find((s) => s.id === currentStudentId) ||
      students.find((s) => s.studentNo === '2023-0142') ||
      students[0];
    const myPartner = partners.find((p) => p.id === myStudent?.partnerId);
    const myChecklist = myStudent
      ? computeChecklistSummary(myStudent.checklist, config.mandatoryDocs)
      : { completed: 0, total: 6 };
    const myLogs = logs.filter((l) => l.studentId === myStudent?.id);
    const myEvaluation = evaluations.find((ev) => ev.studentId === myStudent?.id);

    if (!myStudent) return null;

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-chmsu-green-900 via-chmsu-green-800 to-chmsu-green-700 text-white rounded-2xl p-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-chmsu-gold-400 text-xs font-semibold mb-2">
                <GraduationCap className="w-3.5 h-3.5" />
                Student Intern Portal • {config.academicYear}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Welcome, {myStudent.name} ({myStudent.studentNo})
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                {myStudent.program} • {myStudent.campus} • Faculty Adviser:{' '}
                {myStudent.facultyAdviser}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                onClick={() => onNavigate('monitoring')}
                className="px-4 py-2 rounded-xl bg-chmsu-gold-500 text-slate-900 text-xs font-bold hover:bg-chmsu-gold-400 transition shadow"
              >
                Log Weekly DTR
              </button>
              <button
                onClick={() => onNavigate('students')}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition border border-white/20"
              >
                My Requirements
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Hours Completed</span>
              <Clock className="w-4 h-4 text-chmsu-green-700" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              {myStudent.hoursCompleted} / {myStudent.requiredHours}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {Math.max(0, myStudent.requiredHours - myStudent.hoursCompleted)} hrs remaining
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Pre-Deployment Docs</span>
              <FileCheck2 className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              {myChecklist.completed} / {myChecklist.total}
            </p>
            <p className="text-xs text-slate-500 mt-1">Verified requirements</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Placement Status</span>
              <Building2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2">
              <StatusBadge status={myStudent.status} />
            </div>
            <p className="text-xs text-slate-600 mt-1.5 truncate">
              {myPartner ? myPartner.name : 'Pending Partner Assignment'}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Final Evaluation</span>
              <Award className="w-4 h-4 text-chmsu-gold-600" />
            </div>
            <p className="text-xl font-bold text-slate-900 mt-2">
              {myEvaluation ? `${myEvaluation.weightedScore}%` : myStudent.evaluationStatus}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {myEvaluation ? myEvaluation.transmutedGrade : 'Awaiting supervisor evaluation'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Internship Progress & Host Details</h3>
            <ProgressBar value={myStudent.hoursCompleted} max={myStudent.requiredHours} />

            <div className="pt-3 border-t border-slate-100 text-xs space-y-1.5">
              <p className="text-slate-500">
                Host Company:{' '}
                <span className="font-semibold text-slate-900">
                  {myPartner ? myPartner.name : 'Not yet assigned'}
                </span>
              </p>
              {myPartner && (
                <>
                  <p className="text-slate-500">
                    Supervisor:{' '}
                    <span className="font-semibold text-slate-800">{myPartner.contactPerson}</span>
                  </p>
                  <p className="text-slate-500">
                    Location: <span className="font-semibold text-slate-800">{myPartner.city}</span>
                  </p>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2">Document Checklist</p>
              <div className="flex flex-wrap gap-1.5">
                {DOC_CHECKLIST_ITEMS.map((d) => (
                  <span
                    key={d.key}
                    className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                      myStudent.checklist[d.key]
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">My Recent Weekly DTR Logs</h3>
              <button
                onClick={() => onNavigate('monitoring')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-chmsu-green-800 hover:underline"
              >
                Submit / View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {myLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No weekly DTR logs submitted yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {log.weekLabel} ({log.dateRange})
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-chmsu-green-800">+{log.hours} hrs</span>
                        <StatusBadge status={log.status} />
                      </div>
                    </div>
                    <p className="text-slate-600">{log.tasks}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. FACULTY SUPERVISOR DASHBOARD
  if (activeRole === 'faculty') {
    const advisees = students.filter((s) => s.facultyAdviser === 'Engr. Maria Elena Santos');
    const adviseeIds = new Set(advisees.map((s) => s.id));
    const adviseeDeployed = advisees.filter(
      (s) => s.status === 'Deployed / Ongoing' || s.status === 'Completed'
    );
    const pendingAdviseeLogs = logs.filter(
      (l) => adviseeIds.has(l.studentId) && l.status === 'Pending Verification'
    );
    const atRiskAdvisees = adviseeDeployed.filter((s) => {
      const pct = s.requiredHours > 0 ? (s.hoursCompleted / s.requiredHours) * 100 : 0;
      return s.status === 'Deployed / Ongoing' && pct < config.atRiskThresholdPct;
    });

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-chmsu-green-900 via-chmsu-green-800 to-chmsu-green-700 text-white rounded-2xl p-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-chmsu-gold-400 text-xs font-semibold mb-2">
                <GraduationCap className="w-3.5 h-3.5" />
                Faculty Supervisor Portal • College of Computer Studies
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Engr. Maria Elena Santos — Intern Supervision
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                Monitor your assigned BSIS trainees, verify weekly accomplishment logs, and review
                industry evaluations.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                onClick={() => onNavigate('students')}
                className="px-4 py-2 rounded-xl bg-chmsu-gold-500 text-slate-900 text-xs font-bold hover:bg-chmsu-gold-400 transition shadow"
              >
                Verify Advisee Docs
              </button>
              <button
                onClick={() => onNavigate('monitoring')}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition border border-white/20"
              >
                Monitor Advisee Progress
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Supervised Interns</span>
              <Users className="w-4 h-4 text-chmsu-green-700" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">{advisees.length}</p>
            <p className="text-xs text-slate-500 mt-1">Assigned BSIS advisees</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Deployed Trainees</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">{adviseeDeployed.length}</p>
            <p className="text-xs text-slate-500 mt-1">Active on partner sites</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Pending DTR Reviews</span>
              <ClipboardCheck className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">{pendingAdviseeLogs.length}</p>
            <p className="text-xs text-amber-700 mt-1">Logs awaiting verification</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">At-Risk Trainees</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">{atRiskAdvisees.length}</p>
            <p className="text-xs text-slate-500 mt-1">Below {config.atRiskThresholdPct}% pace</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Supervised Advisee Progress</h3>
            <button
              onClick={() => onNavigate('students')}
              className="text-xs font-semibold text-chmsu-green-800 hover:underline"
            >
              Open Advisee Roster →
            </button>
          </div>
          <div className="space-y-3">
            {advisees.map((st) => {
              const partner = partners.find((p) => p.id === st.partnerId);
              return (
                <div
                  key={st.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{st.name}</p>
                      <StatusBadge status={st.status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {st.studentNo} • {st.program} •{' '}
                      {partner ? partner.name : 'Pending Partner Assignment'}
                    </p>
                  </div>
                  <div className="w-full md:w-64">
                    <ProgressBar value={st.hoursCompleted} max={st.requiredHours} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 3. INDUSTRY PARTNER DASHBOARD
  if (activeRole === 'partner') {
    const myPartner = partners.find((p) => p.id === 'P-001') || partners[0];
    const hostedInterns = students.filter((s) => s.partnerId === myPartner?.id);
    const hostedIds = new Set(hostedInterns.map((s) => s.id));
    const pendingCompanyLogs = logs.filter(
      (l) => hostedIds.has(l.studentId) && l.status === 'Pending Verification'
    );
    const openSlots = myPartner ? Math.max(0, myPartner.totalSlots - myPartner.filledSlots) : 0;

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-chmsu-green-900 via-chmsu-green-800 to-chmsu-green-700 text-white rounded-2xl p-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-chmsu-gold-400 text-xs font-semibold mb-2">
                <Building2 className="w-3.5 h-3.5" />
                Industry Partner Portal • {myPartner?.city}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{myPartner?.name}</h2>
              <p className="text-sm text-emerald-100 mt-1">
                Training Supervisor: {myPartner?.contactPerson} • MOA Valid Until{' '}
                {myPartner?.moaExpiry}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                onClick={() => onNavigate('monitoring')}
                className="px-4 py-2 rounded-xl bg-chmsu-gold-500 text-slate-900 text-xs font-bold hover:bg-chmsu-gold-400 transition shadow"
              >
                Approve Intern DTRs
              </button>
              <button
                onClick={() => onNavigate('evaluations')}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition border border-white/20"
              >
                Evaluate Interns
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">MOA Accreditation</span>
            <div className="mt-2">
              <StatusBadge status={myPartner?.moaStatus || 'Active MOA'} />
            </div>
            <p className="text-xs text-slate-500 mt-1.5">Expires {myPartner?.moaExpiry}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Internship Slots</span>
            <p className="text-2xl font-bold text-slate-900 mt-2">{openSlots} Open</p>
            <p className="text-xs text-slate-500 mt-1">
              {myPartner?.filledSlots} of {myPartner?.totalSlots} filled
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Hosted & Endorsed</span>
            <p className="text-2xl font-bold text-slate-900 mt-2">{hostedInterns.length}</p>
            <p className="text-xs text-slate-500 mt-1">CHMSU interns assigned</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Pending DTR Sign-Offs</span>
            <p className="text-2xl font-bold text-amber-700 mt-2">{pendingCompanyLogs.length}</p>
            <p className="text-xs text-slate-500 mt-1">Weekly logs to approve</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">CHMSU Interns Assigned to Your Company</h3>
            <button
              onClick={() => onNavigate('students')}
              className="text-xs font-semibold text-chmsu-green-800 hover:underline"
            >
              Manage Interns →
            </button>
          </div>
          {hostedInterns.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No interns currently assigned.</p>
          ) : (
            <div className="space-y-3">
              {hostedInterns.map((st) => (
                <div
                  key={st.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{st.name}</p>
                      <StatusBadge status={st.status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {st.program} • {st.campus} • Skills: {st.skills.join(', ')}
                    </p>
                  </div>
                  <div className="w-full md:w-64">
                    <ProgressBar value={st.hoursCompleted} max={st.requiredHours} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. OJT COORDINATOR / UNIVERSITY ADMIN DASHBOARD
  const activeMoas = partners.filter((p) => p.moaStatus === 'Active MOA').length;
  const totalSlots = partners.reduce((sum, p) => sum + p.totalSlots, 0);
  const openSlots = partners.reduce(
    (sum, p) => sum + Math.max(0, p.totalSlots - p.filledSlots),
    0
  );

  const deployedOrDone = students.filter(
    (s) => s.status === 'Deployed / Ongoing' || s.status === 'Completed'
  );
  const placementRate =
    students.length > 0 ? Math.round((deployedOrDone.length / students.length) * 100) : 0;

  const avgCompletionPct =
    deployedOrDone.length > 0
      ? Math.round(
          deployedOrDone.reduce(
            (sum, s) => sum + Math.min(100, (s.hoursCompleted / s.requiredHours) * 100),
            0
          ) / deployedOrDone.length
        )
      : 0;

  const pendingLogsCount = logs.filter((l) => l.status === 'Pending Verification').length;

  const pipelineStages = [
    {
      label: 'Pending Documents',
      count: students.filter((s) => s.status === 'Pending Documents').length,
      color: 'bg-rose-500',
    },
    {
      label: 'Ready for Matching',
      count: students.filter((s) => s.status === 'Ready for Matching').length,
      color: 'bg-sky-500',
    },
    {
      label: 'Endorsed',
      count: students.filter((s) => s.status === 'Endorsed').length,
      color: 'bg-amber-500',
    },
    {
      label: 'Deployed / Ongoing',
      count: students.filter((s) => s.status === 'Deployed / Ongoing').length,
      color: 'bg-emerald-600',
    },
    {
      label: 'Completed',
      count: students.filter((s) => s.status === 'Completed').length,
      color: 'bg-chmsu-green-900',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-chmsu-green-900 via-chmsu-green-800 to-chmsu-green-700 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-chmsu-gold-400 text-xs font-semibold mb-2">
              <GraduationCap className="w-3.5 h-3.5" />
              {config.academicYear}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              CHMSU OJT & Industry Linkage Portal
            </h2>
            <p className="text-sm text-emerald-100 mt-1 max-w-2xl">
              Centralized platform across all four CHMSU campuses for industry MOAs, student
              placement matching, OJT hours monitoring, and supervisor evaluations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('students')}
              className="px-4 py-2 rounded-xl bg-chmsu-gold-500 text-slate-900 text-xs font-bold hover:bg-chmsu-gold-400 transition shadow"
            >
              Manage Applications
            </button>
            <button
              onClick={() => onNavigate('monitoring')}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition border border-white/20"
            >
              Monitoring & DTR
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Industry Partners</span>
            <Building2 className="w-4 h-4 text-chmsu-green-700" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{partners.length}</p>
          <p className="text-xs text-emerald-700 mt-1">
            {activeMoas} Active MOA • {openSlots}/{totalSlots} open slots
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">OJT Enrollees</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{students.length}</p>
          <p className="text-xs text-slate-500 mt-1">Across 4 CHMSU Campuses</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Placement Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{placementRate}%</p>
          <p className="text-xs text-slate-500 mt-1">
            {deployedOrDone.length} deployed or completed
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Avg. Hours Progress</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{avgCompletionPct}%</p>
          <p className="text-xs text-amber-700 mt-1">
            {pendingLogsCount} DTR log(s) awaiting sign-off
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Digital Evaluations</span>
            <Award className="w-4 h-4 text-chmsu-gold-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{evaluations.length}</p>
          <p className="text-xs text-slate-500 mt-1">Industry rubric grades recorded</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Placement Pipeline Breakdown</h3>
              <p className="text-xs text-slate-500">
                Live student status from application to completion
              </p>
            </div>
            <button
              onClick={() => onNavigate('students')}
              className="text-xs font-semibold text-chmsu-green-800 hover:underline"
            >
              Manage Students →
            </button>
          </div>
          <div className="space-y-3">
            {pipelineStages.map((stage) => {
              const pct =
                students.length > 0 ? Math.round((stage.count / students.length) * 100) : 0;
              return (
                <div key={stage.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{stage.label}</span>
                    <span className="font-semibold text-slate-900">
                      {stage.count} student(s) ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${stage.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">CHMSU Multi-Campus Distribution</h3>
              <p className="text-xs text-slate-500">
                Intern enrollment & deployments across all 4 campuses
              </p>
            </div>
            <button
              onClick={() => onNavigate('config')}
              className="text-xs font-semibold text-chmsu-green-800 hover:underline"
            >
              View Reports →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CAMPUSES.map((campus) => {
              const campusStudents = students.filter((s) => s.campus === campus);
              const campusDeployed = campusStudents.filter(
                (s) => s.status === 'Deployed / Ongoing' || s.status === 'Completed'
              ).length;
              return (
                <div
                  key={campus}
                  className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70"
                >
                  <p className="text-xs font-bold text-chmsu-green-900">{campus}</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">{campusStudents.length}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {campusDeployed} deployed / {campusStudents.length - campusDeployed} in pipeline
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Action Items for OJT Office</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => onNavigate('partners')}
            className="text-left p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-50 transition"
          >
            <div className="flex items-center gap-2 text-amber-800 font-semibold text-xs mb-1">
              <AlertTriangle className="w-4 h-4" /> MOA Renewals / Reviews
            </div>
            <p className="text-xs text-slate-700">
              {partners.filter((p) => p.moaStatus !== 'Active MOA').length} partner(s) need MOA
              renewal or verification before new placements.
            </p>
          </button>

          <button
            onClick={() => onNavigate('students')}
            className="text-left p-3.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-50 transition"
          >
            <div className="flex items-center gap-2 text-sky-800 font-semibold text-xs mb-1">
              <FileCheck2 className="w-4 h-4" /> Students Ready for Matching
            </div>
            <p className="text-xs text-slate-700">
              {students.filter((s) => s.status === 'Ready for Matching').length} applicant(s) have
              verified checklists and await partner matching.
            </p>
          </button>

          <button
            onClick={() => onNavigate('monitoring')}
            className="text-left p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 transition"
          >
            <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs mb-1">
              <ClipboardCheck className="w-4 h-4" /> Pending Weekly DTR Logs
            </div>
            <p className="text-xs text-slate-700">
              {pendingLogsCount} weekly log(s) awaiting industry or faculty verification.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
