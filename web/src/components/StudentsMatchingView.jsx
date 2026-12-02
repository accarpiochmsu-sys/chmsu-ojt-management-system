import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CAMPUSES,
  DOC_CHECKLIST_ITEMS,
  PROGRAMS,
  computeChecklistSummary,
  computeMatchScore,
} from '../data/chmsuData';
import { EndorsementModal, StatusBadge } from './SharedUI';

const STUDENT_STATUSES = [
  'Pending Documents',
  'Ready for Matching',
  'Endorsed',
  'Deployed / Ongoing',
  'Completed',
];

const STUDENT_EDITABLE_DOCS = new Set(['resume', 'waiver', 'medical']);

export default function StudentsMatchingView({
  activeRole,
  currentStudentId,
  students,
  partners,
  config,
  onToggleChecklistDoc,
  onEndorseStudent,
  onDeployStudent,
  onAddStudent,
}) {
  const [search, setSearch] = useState('');
  const [campusFilter, setCampusFilter] = useState('All');
  const [programFilter, setProgramFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [checklistStudentId, setChecklistStudentId] = useState(null);
  const [matchingStudentId, setMatchingStudentId] = useState(null);
  const [endorsementTargetId, setEndorsementTargetId] = useState(null);
  const [showNewStudentModal, setShowNewStudentModal] = useState(false);

  const [newStudent, setNewStudent] = useState({
    name: '',
    studentNo: '',
    campus: CAMPUSES[0],
    program: 'BSIS',
    preferredCity: 'Talisay City',
    skills: 'System Analysis, Database Management, React/Web Dev',
    facultyAdviser: 'Engr. Maria Elena Santos',
  });

  const endorsementStudent = students.find((s) => s.id === endorsementTargetId) || null;
  const endorsementPartner = endorsementStudent
    ? partners.find((p) => p.id === endorsementStudent.partnerId) || null
    : null;

  // STUDENT VIEW: Dedicated personal application & document checklist
  if (activeRole === 'student') {
    const myStudent =
      students.find((s) => s.id === currentStudentId) ||
      students.find((s) => s.studentNo === '2023-0142') ||
      students[0];

    if (!myStudent) return null;

    const myPartner = partners.find((p) => p.id === myStudent.partnerId);
    const summary = computeChecklistSummary(myStudent.checklist, config.mandatoryDocs);
    const recommendedPartners = partners
      .map((partner) => ({
        partner,
        match: computeMatchScore(myStudent, partner, config.matchingWeights),
      }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 4);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              My OJT Application & Pre-Deployment Requirements
            </h2>
            <p className="text-xs text-slate-600">
              Manage your pre-deployment checklist, track your placement status, and view matched
              industry partners.
            </p>
          </div>
          {myPartner && (
            <button
              onClick={() => setEndorsementTargetId(myStudent.id)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-chmsu-green-800 text-white text-xs font-semibold hover:bg-chmsu-green-900 self-start"
            >
              <FileText className="w-4 h-4" /> View My Endorsement Letter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-xs">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{myStudent.name}</h3>
                <p className="text-slate-500">
                  ID: {myStudent.studentNo} • {myStudent.program} ({myStudent.requiredHours} hrs)
                </p>
                <p className="text-slate-500">{myStudent.campus}</p>
              </div>
              <StatusBadge status={myStudent.status} />
            </div>

            <div>
              <p className="font-semibold text-slate-700 mb-1.5">Declared Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {myStudent.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded bg-chmsu-green-50 text-chmsu-green-800 border border-chmsu-green-100 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-900">Pre-Deployment Checklist</span>
                <span className="text-chmsu-green-800 font-semibold">
                  {summary.completed}/{summary.total} Verified
                </span>
              </div>
              <div className="space-y-2">
                {DOC_CHECKLIST_ITEMS.map((doc) => {
                  const checked = Boolean(myStudent.checklist[doc.key]);
                  const canStudentEdit = STUDENT_EDITABLE_DOCS.has(doc.key);
                  return (
                    <button
                      key={doc.key}
                      type="button"
                      disabled={!canStudentEdit}
                      onClick={() => canStudentEdit && onToggleChecklistDoc(myStudent.id, doc.key)}
                      className={`w-full flex items-center justify-between p-3.5 sm:p-2.5 rounded-xl border text-left transition ${
                        checked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      } ${!canStudentEdit ? 'opacity-80 cursor-default' : 'hover:border-chmsu-green-600'}`}
                    >
                      <div>
                        <span className="font-semibold">{doc.label}</span>
                        {!canStudentEdit && (
                          <span className="ml-1.5 text-[10px] text-slate-500">
                            (OJT Office Verified)
                          </span>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          checked ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {checked ? 'Submitted' : 'Pending'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Recommended Partner Matches for Your Program ({myStudent.program})
            </h3>
            <p className="text-slate-500">
              Based on your academic program, skill tags, and preferred city ({myStudent.preferredCity}).
            </p>
            <div className="space-y-3 pt-1">
              {recommendedPartners.map(({ partner, match }) => {
                const isAssigned = myPartner?.id === partner.id;
                return (
                  <div
                    key={partner.id}
                    className={`rounded-xl border p-4 space-y-1.5 ${
                      isAssigned
                        ? 'border-chmsu-green-600 bg-chmsu-green-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 font-bold">
                          {match.score}% Match
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{partner.name}</h4>
                      </div>
                      {isAssigned ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-semibold text-[11px]">
                          Assigned Host
                        </span>
                      ) : (
                        <StatusBadge status={partner.moaStatus} />
                      )}
                    </div>
                    <p className="text-slate-600">
                      {partner.city} • {match.openSlots} open slot(s) • Supervisor:{' '}
                      {partner.contactPerson}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Aligned Skills:{' '}
                      {match.overlappingSkills.length > 0
                        ? match.overlappingSkills.join(', ')
                        : partner.requiredSkills.slice(0, 3).join(', ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <EndorsementModal
          student={endorsementStudent}
          partner={endorsementPartner}
          academicYear={config.academicYear}
          onClose={() => setEndorsementTargetId(null)}
        />
      </div>
    );
  }

  // COORDINATOR / FACULTY / PARTNER VIEWS
  const isCoordinator = activeRole === 'coordinator' || activeRole === 'admin';
  const canToggleChecklist = isCoordinator || activeRole === 'faculty';

  const roleScopedStudents = students.filter((s) => {
    if (activeRole === 'faculty') return s.facultyAdviser === 'Engr. Maria Elena Santos';
    if (activeRole === 'partner') return s.partnerId === 'P-001';
    return true;
  });

  const checklistStudent = roleScopedStudents.find((s) => s.id === checklistStudentId) || null;
  const matchingStudent = roleScopedStudents.find((s) => s.id === matchingStudentId) || null;

  const filtered = roleScopedStudents.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.studentNo.toLowerCase().includes(q) ||
      s.skills.some((sk) => sk.toLowerCase().includes(q));
    const matchesCampus = campusFilter === 'All' || s.campus === campusFilter;
    const matchesProgram = programFilter === 'All' || s.program === programFilter;
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesCampus && matchesProgram && matchesStatus;
  });

  const rankedPartners = matchingStudent
    ? partners
        .map((partner) => ({
          partner,
          match: computeMatchScore(matchingStudent, partner, config.matchingWeights),
        }))
        .sort((a, b) => b.match.score - a.match.score)
    : [];

  const handleAddStudentSubmit = (e) => {
    e.preventDefault();
    if (!newStudent.name.trim()) return;
    const reqHours = config.programHours[newStudent.program] || 486;
    onAddStudent({
      id: `S-2026-${String(students.length + 1).padStart(3, '0')}`,
      studentNo: newStudent.studentNo.trim() || `2023-${1000 + students.length + 1}`,
      name: newStudent.name.trim(),
      campus: newStudent.campus,
      program: newStudent.program,
      yearLevel: '4th Year',
      email: `${newStudent.name.toLowerCase().replace(/\s+/g, '.')}@chmsu.edu.ph`,
      preferredCity: newStudent.preferredCity.trim() || 'Talisay City',
      skills: newStudent.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      checklist: {
        resume: true,
        waiver: false,
        medical: false,
        endorsement: false,
        moa: false,
        acceptance: false,
      },
      status: 'Pending Documents',
      partnerId: null,
      hoursCompleted: 0,
      requiredHours: reqHours,
      evaluationStatus: 'Not Ready',
      facultyAdviser: newStudent.facultyAdviser.trim() || 'Engr. Maria Elena Santos',
    });
    setShowNewStudentModal(false);
    setNewStudent({
      name: '',
      studentNo: '',
      campus: CAMPUSES[0],
      program: 'BSIS',
      preferredCity: 'Talisay City',
      skills: 'System Analysis, Database Management, React/Web Dev',
      facultyAdviser: 'Engr. Maria Elena Santos',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {activeRole === 'faculty'
              ? 'Verify Advisee Requirements & Placement'
              : activeRole === 'partner'
              ? 'Endorsed & Hosted CHMSU Interns'
              : 'Student Applications, Requirements & Smart Matching'}
          </h2>
          <p className="text-xs text-slate-600">
            {activeRole === 'faculty'
              ? 'Verify advisee pre-deployment documents and monitor placement status and endorsement letters.'
              : activeRole === 'partner'
              ? 'Accept endorsed CHMSU applicants and review active interns hosted at your company.'
              : 'Verify student pre-deployment documents, run automated partner matching, and generate official CHMSU endorsement letters.'}
          </p>
        </div>
        {isCoordinator && (
          <button
            onClick={() => setShowNewStudentModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-chmsu-green-800 text-white text-xs font-semibold hover:bg-chmsu-green-900 shadow-sm self-start"
          >
            <Plus className="w-4 h-4" /> New Student OJT Application
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 sm:top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, or skill..."
            className="w-full pl-9 pr-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <select
          value={campusFilter}
          onChange={(e) => setCampusFilter(e.target.value)}
          className="px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All Campuses</option>
          {CAMPUSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All Programs</option>
          {PROGRAMS.map((pr) => (
            <option key={pr.code} value={pr.code}>
              {pr.code}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All Placement Statuses</option>
          {STUDENT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Student Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((student) => {
          const summary = computeChecklistSummary(student.checklist, config.mandatoryDocs);
          const assignedPartner = partners.find((p) => p.id === student.partnerId);

          return (
            <div
              key={student.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{student.name}</p>
                  <p className="text-[11px] text-slate-500">
                    ID: {student.studentNo} • {student.campus}
                  </p>
                </div>
                <StatusBadge status={student.status} />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block px-2 py-0.5 rounded bg-chmsu-green-50 text-chmsu-green-800 font-semibold text-[11px]">
                    {student.program} ({student.requiredHours} hrs)
                  </span>
                  <span className="text-[11px] text-slate-600">
                    Host:{' '}
                    <span className="font-semibold text-slate-800">
                      {assignedPartner ? assignedPartner.name : 'Unassigned'}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {student.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                <button
                  onClick={() => setChecklistStudentId(student.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700"
                >
                  <ClipboardCheck className="w-3.5 h-3.5 text-chmsu-green-700" />
                  {summary.completed}/{summary.total} Docs
                </button>

                {isCoordinator && (
                  <button
                    onClick={() => setMatchingStudentId(student.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Match
                  </button>
                )}

                {(isCoordinator || activeRole === 'partner') &&
                  assignedPartner &&
                  student.status === 'Endorsed' && (
                    <button
                      onClick={() => onDeployStudent(student.id, assignedPartner.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                    >
                      <UserCheck className="w-3.5 h-3.5" />{' '}
                      {activeRole === 'partner' ? 'Accept & Deploy' : 'Deploy'}
                    </button>
                  )}

                <button
                  onClick={() => setEndorsementTargetId(student.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  <FileText className="w-3.5 h-3.5" /> Letter
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No intern records match the current view or filters.
          </div>
        )}
      </div>

      {/* Desktop Students Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Student & Campus</th>
              <th className="py-3 px-4">Program & Skills</th>
              <th className="py-3 px-4">Checklist</th>
              <th className="py-3 px-4">Status & Partner</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.map((student) => {
              const summary = computeChecklistSummary(student.checklist, config.mandatoryDocs);
              const assignedPartner = partners.find((p) => p.id === student.partnerId);

              return (
                <tr key={student.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{student.name}</p>
                    <p className="text-[11px] text-slate-500">
                      ID: {student.studentNo} • {student.campus}
                    </p>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2 py-0.5 rounded bg-chmsu-green-50 text-chmsu-green-800 font-semibold text-[11px] mb-1">
                      {student.program} ({student.requiredHours} hrs)
                    </span>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {student.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => setChecklistStudentId(student.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-medium text-slate-700"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5 text-chmsu-green-700" />
                      {summary.completed}/{summary.total} Docs
                    </button>
                  </td>

                  <td className="py-3.5 px-4 space-y-1">
                    <StatusBadge status={student.status} />
                    <p className="text-[11px] text-slate-600">
                      {assignedPartner ? assignedPartner.name : 'Unassigned'}
                    </p>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {isCoordinator && (
                        <button
                          onClick={() => setMatchingStudentId(student.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900 text-[11px]"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Match
                        </button>
                      )}

                      {(isCoordinator || activeRole === 'partner') &&
                        assignedPartner &&
                        student.status === 'Endorsed' && (
                          <button
                            onClick={() => onDeployStudent(student.id, assignedPartner.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 text-[11px]"
                          >
                            <UserCheck className="w-3.5 h-3.5" />{' '}
                            {activeRole === 'partner' ? 'Accept & Deploy' : 'Deploy'}
                          </button>
                        )}

                      <button
                        onClick={() => setEndorsementTargetId(student.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[11px]"
                        title="Generate Endorsement Letter"
                      >
                        <FileText className="w-3.5 h-3.5" /> Letter
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-6 text-center text-xs text-slate-500">
            No intern records match the current view or filters.
          </p>
        )}
      </div>

      {/* Checklist Modal */}
      {checklistStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-chmsu-green-900 text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] text-chmsu-gold-400 font-semibold uppercase">
                  Pre-Deployment Requirements
                </p>
                <h3 className="text-sm font-bold">{checklistStudent.name}</h3>
              </div>
              <button
                onClick={() => setChecklistStudentId(null)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-xs">
              <p className="text-slate-600 mb-2">
                {canToggleChecklist
                  ? 'Click any requirement below to verify or unverify. Completing core requirements marks the applicant Ready for Matching.'
                  : 'Document verification status managed by the CHMSU OJT Office.'}
              </p>
              {DOC_CHECKLIST_ITEMS.map((doc) => {
                const checked = Boolean(checklistStudent.checklist[doc.key]);
                const isMandatory = config.mandatoryDocs?.[doc.key] !== false;
                return (
                  <button
                    key={doc.key}
                    type="button"
                    disabled={!canToggleChecklist}
                    onClick={() =>
                      canToggleChecklist && onToggleChecklistDoc(checklistStudent.id, doc.key)
                    }
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                      checked
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    } ${canToggleChecklist ? 'hover:bg-slate-100' : 'cursor-default'}`}
                  >
                    <div>
                      <span className="font-semibold">{doc.label}</span>
                      {!isMandatory && (
                        <span className="ml-2 text-[10px] text-slate-500">(Optional)</span>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        checked ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {checked ? 'Verified' : 'Pending'}
                    </span>
                  </button>
                );
              })}
              <div className="pt-3 flex justify-end">
                <button
                  onClick={() => setChecklistStudentId(null)}
                  className="px-4 py-2 rounded-lg bg-chmsu-green-800 text-white font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smart Matching Modal */}
      {matchingStudent && isCoordinator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="sticky top-0 px-5 py-4 bg-chmsu-green-900 text-white flex items-center justify-between rounded-t-2xl">
              <div>
                <p className="text-[11px] text-chmsu-gold-400 font-semibold uppercase">
                  Smart Student–Industry Matching Engine
                </p>
                <h3 className="text-sm font-bold">
                  {matchingStudent.name} • {matchingStudent.program} ({matchingStudent.campus})
                </h3>
              </div>
              <button
                onClick={() => setMatchingStudentId(null)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <span className="font-semibold text-slate-700">Student Skills:</span>{' '}
                {matchingStudent.skills.join(', ')} •{' '}
                <span className="font-semibold text-slate-700">Preferred City:</span>{' '}
                {matchingStudent.preferredCity}
              </div>

              {rankedPartners.map(({ partner, match }) => (
                <div
                  key={partner.id}
                  className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-chmsu-green-600 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 font-bold text-xs">
                        {match.score}% Match
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{partner.name}</h4>
                      <StatusBadge status={partner.moaStatus} />
                    </div>
                    <p className="text-slate-600">
                      {partner.city} • {match.openSlots} open slot(s) •{' '}
                      {match.programMatch ? 'Program Aligned' : 'Cross-Program'}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Matched Skills:{' '}
                      {match.overlappingSkills.length > 0
                        ? match.overlappingSkills.join(', ')
                        : 'General IT/Admin Competencies'}
                    </p>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button
                      disabled={match.openSlots === 0 || partner.moaStatus !== 'Active MOA'}
                      onClick={() => {
                        onEndorseStudent(matchingStudent.id, partner.id);
                        setMatchingStudentId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-900 font-bold hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Endorse Intern
                    </button>
                    <button
                      disabled={match.openSlots === 0 || partner.moaStatus !== 'Active MOA'}
                      onClick={() => {
                        onDeployStudent(matchingStudent.id, partner.id);
                        setMatchingStudentId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Approve & Deploy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* New Student Application Modal */}
      {showNewStudentModal && isCoordinator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-chmsu-green-900 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">Submit Student OJT Application</h3>
              <button
                onClick={() => setShowNewStudentModal(false)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStudentSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  placeholder="e.g., Juan Dela Cruz"
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Student ID</label>
                  <input
                    value={newStudent.studentNo}
                    onChange={(e) => setNewStudent({ ...newStudent, studentNo: e.target.value })}
                    placeholder="2023-0912"
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Program</label>
                  <select
                    value={newStudent.program}
                    onChange={(e) => setNewStudent({ ...newStudent, program: e.target.value })}
                    className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {PROGRAMS.map((pr) => (
                      <option key={pr.code} value={pr.code}>
                        {pr.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">CHMSU Campus</label>
                  <select
                    value={newStudent.campus}
                    onChange={(e) => setNewStudent({ ...newStudent, campus: e.target.value })}
                    className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {CAMPUSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preferred City</label>
                  <input
                    value={newStudent.preferredCity}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, preferredCity: e.target.value })
                    }
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  value={newStudent.skills}
                  onChange={(e) => setNewStudent({ ...newStudent, skills: e.target.value })}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewStudentModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-chmsu-green-800 text-white font-semibold"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Endorsement Letter Modal */}
      <EndorsementModal
        student={endorsementStudent}
        partner={endorsementPartner}
        academicYear={config.academicYear}
        onClose={() => setEndorsementTargetId(null)}
      />
    </div>
  );
}
