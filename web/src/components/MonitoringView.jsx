import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Plus, X } from 'lucide-react';
import { ProgressBar, StatusBadge } from './SharedUI';

const STATUS_FILTERS = ['All', 'Pending Verification', 'Verified'];

export default function MonitoringView({
  activeRole,
  currentStudentId,
  currentPartnerId = 'P-001',
  students,
  partners,
  logs,
  config,
  onSubmitLog,
  onVerifyLog,
}) {
  const allActiveInterns = students.filter(
    (s) => s.status === 'Deployed / Ongoing' || s.status === 'Completed'
  );

  const scopedInterns = allActiveInterns.filter((s) => {
    if (activeRole === 'student') return s.id === currentStudentId;
    if (activeRole === 'hte') return s.partnerId === currentPartnerId;
    return true;
  });

  const scopedIds = new Set(scopedInterns.map((s) => s.id));
  const scopedLogs = logs.filter((l) => scopedIds.has(l.studentId));

  const canSubmitLog = activeRole === 'student';
  const canVerifyLog = activeRole === 'hte';

  const defaultIntern = scopedInterns[0];
  const [selectedStudentId, setSelectedStudentId] = useState(defaultIntern?.id || '');
  const [weekLabel, setWeekLabel] = useState('Week 11');
  const [dateRange, setDateRange] = useState('Nov 23 – Nov 27, 2026');
  const [hours, setHours] = useState(40);
  const [tasks, setTasks] = useState('');
  const [remarksMap, setRemarksMap] = useState({});
  const [approvedHoursMap, setApprovedHoursMap] = useState({});
  const [statusFilter, setStatusFilter] = useState('All');
  const [pendingDraftLog, setPendingDraftLog] = useState(null);
  const [submittedNotice, setSubmittedNotice] = useState('');

  const statusCounts = {
    All: scopedLogs.length,
    'Pending Verification': scopedLogs.filter((l) => l.status === 'Pending Verification').length,
    Verified: scopedLogs.filter((l) => l.status === 'Verified').length,
  };

  const filteredLogs =
    statusFilter === 'All'
      ? scopedLogs
      : scopedLogs.filter((l) => l.status === statusFilter);

  const handleVerifyClick = (log) => {
    const adjusted = approvedHoursMap[log.id] !== undefined ? approvedHoursMap[log.id] : log.hours;
    onVerifyLog(log.id, remarksMap[log.id], adjusted);
  };

  const handleLogSubmit = (e) => {
    e.preventDefault();
    const targetId =
      activeRole === 'student'
        ? currentStudentId
        : selectedStudentId || scopedInterns[0]?.id;
    if (!targetId || !tasks.trim()) return;

    const cleanWeek = weekLabel.trim() || 'Weekly Log';
    const cleanDate = dateRange.trim() || 'Current Week';
    const cleanHours = Math.max(1, Math.min(80, Number(hours) || 40));
    const hasDuplicateWeek = scopedLogs.some(
      (l) =>
        l.studentId === targetId &&
        l.weekLabel.trim().toLowerCase() === cleanWeek.toLowerCase()
    );

    setPendingDraftLog({
      studentId: targetId,
      weekLabel: cleanWeek,
      dateRange: cleanDate,
      hours: cleanHours,
      tasks: tasks.trim(),
      hasDuplicateWeek,
    });
  };

  const handleConfirmLogSubmit = () => {
    if (!pendingDraftLog) return;
    onSubmitLog({
      id: `L-${Date.now().toString().slice(-4)}`,
      studentId: pendingDraftLog.studentId,
      weekLabel: pendingDraftLog.weekLabel,
      dateRange: pendingDraftLog.dateRange,
      hours: pendingDraftLog.hours,
      tasks: pendingDraftLog.tasks,
      supervisorRemarks: 'Awaiting supervisor verification.',
      status: 'Pending Verification',
    });

    setSubmittedNotice(
      `${pendingDraftLog.weekLabel} (+${pendingDraftLog.hours} hrs) submitted for HTE verification.`
    );
    setTasks('');
    const weekMatch = pendingDraftLog.weekLabel.match(/^(Week\s+)(\d+)$/i);
    if (weekMatch) {
      setWeekLabel(`${weekMatch[1]}${Number(weekMatch[2]) + 1}`);
    }
    setPendingDraftLog(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          {activeRole === 'student'
            ? 'My DTR & Weekly Accomplishment Logs'
            : activeRole === 'hte'
            ? 'Approve Hosted Trainee DTRs'
            : 'Trainee Monitoring — 600-Hour DTR & Weekly Logs'}
        </h2>
        <p className="text-xs text-slate-600">
          {activeRole === 'student'
            ? 'Track your required internship hours and submit weekly accomplishment reports for HTE sign-off.'
            : activeRole === 'hte'
            ? 'Verify and approve weekly on-site DTR hours submitted by CHMSU trainees hosted at your establishment.'
            : `Monitor trainee hour progress, spot trainees below ${config.atRiskThresholdPct}%, and review weekly accomplishment logs.`}
        </p>
      </div>

      {/* Intern Progress Cards */}
      {scopedInterns.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
          No active or completed internship deployments found for this account yet.
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 ${
            scopedInterns.length > 1 ? 'md:grid-cols-2' : ''
          } gap-4`}
        >
          {scopedInterns.map((student) => {
            const partner = partners.find((p) => p.id === student.partnerId);
            const pct =
              student.requiredHours > 0
                ? Math.round((student.hoursCompleted / student.requiredHours) * 100)
                : 0;
            const isAtRisk =
              student.status === 'Deployed / Ongoing' && pct < config.atRiskThresholdPct;

            return (
              <div
                key={student.id}
                className={`bg-white rounded-2xl border p-5 shadow-sm space-y-3 ${
                  isAtRisk ? 'border-amber-400' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{student.name}</h3>
                    <p className="text-xs text-slate-500">
                      {student.program} • {student.campus}
                    </p>
                    <p className="text-xs text-chmsu-green-800 font-medium mt-0.5">
                      Host: {partner ? partner.name : 'Assigned Partner'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={student.status} />
                    {isAtRisk && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> At-Risk Pace
                      </span>
                    )}
                  </div>
                </div>

                <ProgressBar
                  value={student.hoursCompleted}
                  max={student.requiredHours}
                  colorClass={isAtRisk ? 'bg-amber-500' : 'bg-chmsu-green-700'}
                />

                <p className="text-[11px] text-slate-500">
                  Faculty Adviser:{' '}
                  <span className="font-medium text-slate-700">{student.facultyAdviser}</span>
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Log + Verification Queue */}
      <div className={`grid grid-cols-1 ${canSubmitLog ? 'lg:grid-cols-5' : ''} gap-6`}>
        {canSubmitLog && scopedInterns.length > 0 && (
          <form
            onSubmit={handleLogSubmit}
            className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5 text-xs h-fit"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Plus className="w-4 h-4 text-chmsu-green-700" />
              Submit Weekly OJT Log / DTR
            </div>

            {submittedNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">DTR Submitted Successfully</p>
                    <p className="text-[11px] text-emerald-800">{submittedNotice}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedNotice('')}
                  className="text-emerald-700 hover:text-emerald-900 p-0.5"
                  aria-label="Dismiss confirmation"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeRole !== 'student' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deployed Intern</label>
                <select
                  value={selectedStudentId || defaultIntern?.id || ''}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {scopedInterns.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.hoursCompleted}/{s.requiredHours} hrs)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Week Label</label>
                <input
                  value={weekLabel}
                  onChange={(e) => setWeekLabel(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hours Worked</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date Coverage</label>
              <input
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Weekly Tasks & Accomplishments *
              </label>
              <textarea
                required
                rows={3}
                value={tasks}
                onChange={(e) => setTasks(e.target.value)}
                placeholder="Summarize workplace tasks, tools used, and outputs completed..."
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 sm:py-2.5 rounded-xl bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900"
            >
              Submit DTR Log for Verification
            </button>
          </form>
        )}

        <div
          className={`${
            canSubmitLog ? 'lg:col-span-3' : ''
          } bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              {activeRole === 'student'
                ? 'My Weekly DTR History'
                : 'Weekly Accomplishment & DTR Queue'}
            </h3>
            <span className="text-xs text-slate-500">
              {filteredLogs.length} of {scopedLogs.length} log(s)
            </span>
          </div>

          {scopedLogs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {STATUS_FILTERS.map((filter) => {
                const isActive = statusFilter === filter;
                const count = statusCounts[filter] || 0;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                      isActive
                        ? 'bg-chmsu-green-800 text-white border-chmsu-green-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{filter === 'Pending Verification' ? 'Pending' : filter}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {scopedLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No DTR logs recorded yet.</p>
          ) : filteredLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No logs matching "{statusFilter}".
            </p>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((log) => {
                const student = students.find((s) => s.id === log.studentId);
                const isPending = log.status === 'Pending Verification';
                const currentApprovedHours =
                  approvedHoursMap[log.id] !== undefined ? approvedHoursMap[log.id] : log.hours;

                return (
                  <div
                    key={log.id}
                    className="border border-slate-200 rounded-xl p-4 text-xs space-y-2.5 bg-slate-50/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900">
                          {student ? student.name : log.studentId}
                        </span>{' '}
                        <span className="text-slate-500">
                          • {log.weekLabel} ({log.dateRange})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 font-bold text-chmsu-green-900 bg-chmsu-green-50 px-2 py-0.5 rounded">
                          <Clock className="w-3 h-3" /> +{log.hours} hrs
                        </span>
                        <StatusBadge status={log.status} />
                      </div>
                    </div>

                    <p className="text-slate-700 leading-relaxed">{log.tasks}</p>

                    {isPending ? (
                      canVerifyLog ? (
                        <div className="pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2">
                          <input
                            type="text"
                            value={remarksMap[log.id] ?? ''}
                            onChange={(e) =>
                              setRemarksMap({ ...remarksMap, [log.id]: e.target.value })
                            }
                            placeholder="Optional supervisor remark..."
                            className="flex-1 px-2.5 py-2 sm:py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                          />
                          <div className="flex items-center gap-1.5 shrink-0">
                            <label
                              htmlFor={`hrs-${log.id}`}
                              className="text-[11px] font-semibold text-slate-600 whitespace-nowrap"
                            >
                              Approved hrs:
                            </label>
                            <input
                              id={`hrs-${log.id}`}
                              type="number"
                              min={0}
                              max={80}
                              value={currentApprovedHours}
                              onChange={(e) =>
                                setApprovedHoursMap({
                                  ...approvedHoursMap,
                                  [log.id]: e.target.value,
                                })
                              }
                              className="w-20 px-2 py-2 sm:py-1.5 text-base sm:text-xs font-semibold text-center border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleVerifyClick(log)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shrink-0"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verify & Approve Hours
                          </button>
                        </div>
                      ) : (
                        <p className="text-[11px] text-amber-700 italic">
                          Awaiting Host Training Establishment (HTE) approval of on-site DTR hours.
                        </p>
                      )
                    ) : (
                      <p className="text-[11px] text-emerald-800 italic">
                        Supervisor Remark: {log.supervisorRemarks}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Confirm DTR Submission Modal */}
      {pendingDraftLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-chmsu-green-900 text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] text-chmsu-gold-400 font-semibold uppercase">
                  Confirm Weekly DTR Submission
                </p>
                <h3 className="text-sm font-bold">Review Before Submitting</h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingDraftLog(null)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              {pendingDraftLog.hasDuplicateWeek && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    <span className="font-bold">Possible duplicate:</span> You already have a DTR
                    log for <span className="font-bold">{pendingDraftLog.weekLabel}</span>. Please
                    make sure you are not submitting the same week twice.
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Week Label:</span>
                  <span className="font-bold text-slate-900">{pendingDraftLog.weekLabel}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Date Coverage:</span>
                  <span className="font-semibold text-slate-800">{pendingDraftLog.dateRange}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Hours Worked:</span>
                  <span className="font-bold text-chmsu-green-800">
                    +{pendingDraftLog.hours} hrs
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <span className="block text-slate-500 mb-1">Weekly Tasks & Accomplishments:</span>
                  <p className="text-slate-800 whitespace-pre-line">{pendingDraftLog.tasks}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingDraftLog(null)}
                  className="px-4 py-2.5 sm:py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogSubmit}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirm & Submit DTR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
