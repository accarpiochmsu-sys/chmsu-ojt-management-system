import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Plus } from 'lucide-react';
import { ProgressBar, StatusBadge } from './SharedUI';

export default function MonitoringView({
  activeRole,
  currentStudentId,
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
    if (activeRole === 'faculty') return s.facultyAdviser === 'Engr. Maria Elena Santos';
    if (activeRole === 'partner') return s.partnerId === 'P-001';
    return true;
  });

  const scopedIds = new Set(scopedInterns.map((s) => s.id));
  const scopedLogs = logs.filter((l) => scopedIds.has(l.studentId));

  const canSubmitLog = activeRole === 'student';
  const canVerifyLog = activeRole === 'partner';

  const defaultIntern = scopedInterns[0];
  const [selectedStudentId, setSelectedStudentId] = useState(defaultIntern?.id || '');
  const [weekLabel, setWeekLabel] = useState('Week 11');
  const [dateRange, setDateRange] = useState('Nov 23 – Nov 27, 2026');
  const [hours, setHours] = useState(40);
  const [tasks, setTasks] = useState('');
  const [remarksMap, setRemarksMap] = useState({});

  const handleLogSubmit = (e) => {
    e.preventDefault();
    const targetId =
      activeRole === 'student'
        ? currentStudentId
        : selectedStudentId || scopedInterns[0]?.id;
    if (!targetId || !tasks.trim()) return;

    onSubmitLog({
      id: `L-${Date.now().toString().slice(-4)}`,
      studentId: targetId,
      weekLabel: weekLabel.trim() || 'Weekly Log',
      dateRange: dateRange.trim() || 'Current Week',
      hours: Math.max(1, Math.min(80, Number(hours) || 40)),
      tasks: tasks.trim(),
      supervisorRemarks: 'Awaiting supervisor verification.',
      status: 'Pending Verification',
    });
    setTasks('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          {activeRole === 'student'
            ? 'My DTR & Weekly Accomplishment Logs'
            : activeRole === 'faculty'
            ? 'Advisee Journals & Hours Monitoring'
            : activeRole === 'partner'
            ? 'Approve Hosted Intern DTRs'
            : 'Internship Monitoring — 486-Hour DTR & Weekly Logs'}
        </h2>
        <p className="text-xs text-slate-600">
          {activeRole === 'student'
            ? 'Track your required internship hours and submit weekly accomplishment reports for supervisor sign-off.'
            : activeRole === 'partner'
            ? 'Verify and approve weekly on-site DTR hours submitted by interns hosted at your company.'
            : `Monitor intern hour progress, spot trainees below ${config.atRiskThresholdPct}%, and review weekly accomplishment logs.`}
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
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {activeRole === 'student'
                ? 'My Weekly DTR History'
                : 'Weekly Accomplishment & DTR Queue'}
            </h3>
            <span className="text-xs text-slate-500">{scopedLogs.length} total log(s)</span>
          </div>

          {scopedLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No DTR logs recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {scopedLogs.map((log) => {
                const student = students.find((s) => s.id === log.studentId);
                const isPending = log.status === 'Pending Verification';

                return (
                  <div
                    key={log.id}
                    className="border border-slate-200 rounded-xl p-4 text-xs space-y-2 bg-slate-50/50"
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
                        <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={remarksMap[log.id] ?? ''}
                            onChange={(e) =>
                              setRemarksMap({ ...remarksMap, [log.id]: e.target.value })
                            }
                            placeholder="Optional supervisor remark..."
                            className="flex-1 px-2.5 py-2 sm:py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                          />
                          <button
                            onClick={() => onVerifyLog(log.id, remarksMap[log.id])}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shrink-0"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verify & Approve Hours
                          </button>
                        </div>
                      ) : (
                        <p className="text-[11px] text-amber-700 italic">
                          Awaiting Industry Partner approval of on-site DTR hours.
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
    </div>
  );
}
