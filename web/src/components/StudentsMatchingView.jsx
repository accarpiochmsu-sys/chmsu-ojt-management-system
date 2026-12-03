import React, { useState } from 'react';
import {
  Building2,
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
  POST_CHECKLIST_ITEMS,
  PROGRAMS,
  computeChecklistSummary,
  computeMatchScore,
  computePostChecklistSummary,
  createPostChecklist,
  createPreChecklist,
  normalizePostChecklist,
} from '../data/chmsuData';
import { EndorsementModal, StatusBadge } from './SharedUI';

const STUDENT_STATUSES = [
  'Pending Documents',
  'Ready for Matching',
  'Endorsed',
  'Deployed / Ongoing',
  'Completed',
];

export default function StudentsMatchingView({
  activeRole,
  currentStudentId,
  currentPartnerId = 'P-001',
  students,
  partners,
  config,
  onToggleChecklistDoc,
  onTogglePostChecklistDoc,
  onSelectStudentCompany,
  onApproveProposedCompany,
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
  const [createdAccountNotice, setCreatedAccountNotice] = useState(null);
  const [showProposeCompany, setShowProposeCompany] = useState(false);
  const [proposeForm, setProposeForm] = useState({
    name: '',
    industry: '',
    city: 'Bacolod City',
    contactPerson: '',
    contactEmail: '',
  });
  const [companySavedMsg, setCompanySavedMsg] = useState('');

  const [newStudent, setNewStudent] = useState({
    name: '',
    studentNo: '',
    email: '',
    password: '',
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
    const myPreferredPartner = partners.find((p) => p.id === myStudent.preferredPartnerId);
    const summary = computeChecklistSummary(myStudent.checklist, config.mandatoryDocs);
    const postChecklist = normalizePostChecklist(myStudent.postChecklist);
    const postSummary = computePostChecklistSummary(postChecklist);
    const canChooseCompany =
      myStudent.status !== 'Deployed / Ongoing' && myStudent.status !== 'Completed';
    const recommendedPartners = partners
      .map((partner) => ({
        partner,
        match: computeMatchScore(myStudent, partner, config.matchingWeights),
      }))
      .sort((a, b) => b.match.score - a.match.score);

    const handleProposeSubmit = (e) => {
      e.preventDefault();
      if (!proposeForm.name.trim()) return;
      onSelectStudentCompany?.(myStudent.id, {
        partnerId: null,
        proposedCompany: {
          name: proposeForm.name.trim(),
          industry: proposeForm.industry.trim() || 'Industry Partner',
          city: proposeForm.city.trim() || myStudent.preferredCity || 'Bacolod City',
          contactPerson: proposeForm.contactPerson.trim(),
          contactEmail: proposeForm.contactEmail.trim(),
        },
      });
      setCompanySavedMsg(`Submitted "${proposeForm.name.trim()}" to your OJT Coordinator.`);
      setShowProposeCompany(false);
      setProposeForm({
        name: '',
        industry: '',
        city: 'Bacolod City',
        contactPerson: '',
        contactEmail: '',
      });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              My OJT Application, Company Choice & Requirements
            </h2>
            <p className="text-xs text-slate-600">
              Find and choose your OJT company (HTE) and track your Pre-Deployment (10) and Post-OJT
              (5) requirements toward your {myStudent.requiredHours}-hour OJT.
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

            {summary.isComplete ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium">
                All {summary.total}/{summary.total} Pre-Deployment Requirements complied! You are{' '}
                <span className="font-bold">Ready to Start OJT</span>.
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                Complete all{' '}
                <span className="font-bold">
                  {summary.total} Pre-Deployment Requirements ({summary.completed}/{summary.total}{' '}
                  verified)
                </span>{' '}
                to be cleared to start your OJT.
              </div>
            )}

            <div className="pt-1">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900">Pre-Deployment Requirements</span>
                <span className="text-chmsu-green-800 font-semibold">
                  {summary.completed}/{summary.total} Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2.5">
                Verified by your OJT Coordinator. All {summary.total} items must be complied with
                before starting OJT.
              </p>
              <div className="space-y-1.5">
                {DOC_CHECKLIST_ITEMS.map((doc) => {
                  const checked = Boolean(myStudent.checklist[doc.key]);
                  const isMandatory = config.mandatoryDocs?.[doc.key] !== false;
                  return (
                    <div
                      key={doc.key}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border ${
                        checked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <div>
                        <span className="font-semibold">{doc.label}</span>
                        {!isMandatory && (
                          <span className="ml-1.5 text-[10px] text-slate-500">(Optional)</span>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                          checked ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {checked ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900">Post-OJT Requirements</span>
                <span className="text-chmsu-green-800 font-semibold">
                  {postSummary.completed}/{postSummary.total} Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2.5">
                Required after completing your {myStudent.requiredHours} OJT hours for final
                clearance.
              </p>
              <div className="space-y-1.5">
                {POST_CHECKLIST_ITEMS.map((doc) => {
                  const checked = Boolean(postChecklist[doc.key]);
                  return (
                    <div
                      key={doc.key}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border ${
                        checked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="font-semibold">{doc.label}</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                          checked ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {checked ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Find & Choose Your OJT Company (HTE)
                </h3>
                <p className="text-slate-500 mt-0.5">
                  Select a registered company below or propose the company you found so your OJT
                  Coordinator can process your Endorsement Letter.
                </p>
              </div>
              {canChooseCompany && (
                <button
                  type="button"
                  onClick={() => setShowProposeCompany((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-chmsu-green-700 text-chmsu-green-800 font-semibold hover:bg-chmsu-green-50 shrink-0"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  {showProposeCompany ? 'Close Form' : 'Propose Another Company'}
                </button>
              )}
            </div>

            {companySavedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-2">
                <span className="font-medium">{companySavedMsg}</span>
                <button
                  type="button"
                  onClick={() => setCompanySavedMsg('')}
                  className="text-emerald-700 hover:text-emerald-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {(myPartner || myPreferredPartner || myStudent.proposedCompany) && (
              <div className="p-3.5 rounded-xl bg-chmsu-green-50/70 border border-chmsu-green-200 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-chmsu-green-800">
                  {myPartner
                    ? 'Assigned Host Training Establishment'
                    : myStudent.proposedCompany
                    ? 'Your Proposed OJT Company (Pending Coordinator Review)'
                    : 'Your Selected OJT Company'}
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {myPartner?.name ||
                    myPreferredPartner?.name ||
                    myStudent.proposedCompany?.name}
                </p>
                <p className="text-slate-600">
                  {myPartner
                    ? `${myPartner.city} • Supervisor: ${myPartner.contactPerson}`
                    : myPreferredPartner
                    ? `${myPreferredPartner.city} • Supervisor: ${myPreferredPartner.contactPerson}`
                    : `${myStudent.proposedCompany.city || 'Bacolod City'}${
                        myStudent.proposedCompany.contactPerson
                          ? ` • Supervisor: ${myStudent.proposedCompany.contactPerson}`
                          : ''
                      }`}
                </p>
              </div>
            )}

            {showProposeCompany && canChooseCompany && (
              <form
                onSubmit={handleProposeSubmit}
                className="p-4 rounded-xl border border-chmsu-green-200 bg-slate-50 space-y-3"
              >
                <p className="font-bold text-slate-900">
                  Propose a Company Not Listed in the Directory
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Company / Establishment Name *
                    </label>
                    <input
                      required
                      value={proposeForm.name}
                      onChange={(e) => setProposeForm({ ...proposeForm, name: e.target.value })}
                      placeholder="e.g., Negros Web Systems Corp."
                      className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      City / Location
                    </label>
                    <input
                      value={proposeForm.city}
                      onChange={(e) => setProposeForm({ ...proposeForm, city: e.target.value })}
                      placeholder="e.g., Bacolod City"
                      className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Supervisor / HR Contact Name
                    </label>
                    <input
                      value={proposeForm.contactPerson}
                      onChange={(e) =>
                        setProposeForm({ ...proposeForm, contactPerson: e.target.value })
                      }
                      placeholder="Optional"
                      className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Supervisor / HR Email
                    </label>
                    <input
                      type="email"
                      value={proposeForm.contactEmail}
                      onChange={(e) =>
                        setProposeForm({ ...proposeForm, contactEmail: e.target.value })
                      }
                      placeholder="Optional"
                      className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowProposeCompany(false)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900"
                  >
                    Submit My Chosen Company
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3 pt-1">
              {recommendedPartners.map(({ partner, match }) => {
                const isAssigned = myPartner?.id === partner.id;
                const isChosen = myPreferredPartner?.id === partner.id && !isAssigned;
                return (
                  <div
                    key={partner.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      isAssigned || isChosen
                        ? 'border-chmsu-green-600 bg-chmsu-green-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 font-bold">
                          {match.score}% Match
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{partner.name}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        {isAssigned ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-semibold text-[11px]">
                            Assigned Host
                          </span>
                        ) : isChosen ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-chmsu-green-800 text-white font-semibold text-[11px]">
                            Selected by You
                          </span>
                        ) : (
                          <>
                            <StatusBadge status={partner.moaStatus} />
                            {canChooseCompany && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectStudentCompany?.(myStudent.id, { partnerId: partner.id });
                                  setCompanySavedMsg(
                                    `Selected ${partner.name} as your preferred OJT company.`
                                  );
                                }}
                                className="px-2.5 py-1 rounded-lg bg-chmsu-green-800 text-white font-semibold text-[11px] hover:bg-chmsu-green-900"
                              >
                                Select Company
                              </button>
                            )}
                          </>
                        )}
                      </div>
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
          signatories={config.signatories}
          onClose={() => setEndorsementTargetId(null)}
        />
      </div>
    );
  }

  // INSTRUCTOR / HTE VIEWS
  const isCoordinator = activeRole === 'instructor';
  const canToggleChecklist = isCoordinator;

  const roleScopedStudents = students.filter((s) => {
    if (activeRole === 'hte') return s.partnerId === currentPartnerId;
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
    const reqHours = config.programHours[newStudent.program] || 600;
    const generatedStudentNo =
      newStudent.studentNo.trim() || `2023-${1000 + students.length + 1}`;
    const generatedEmail =
      newStudent.email.trim() ||
      `${newStudent.name.trim().toLowerCase().replace(/\s+/g, '.')}@chmsu.edu.ph`;
    const assignedPassword = newStudent.password.trim() || 'chmsu123';

    onAddStudent({
      id: `S-2026-${String(students.length + 1).padStart(3, '0')}`,
      studentNo: generatedStudentNo,
      name: newStudent.name.trim(),
      campus: newStudent.campus,
      program: newStudent.program,
      yearLevel: '4th Year',
      email: generatedEmail,
      password: assignedPassword,
      preferredCity: newStudent.preferredCity.trim() || 'Talisay City',
      skills: newStudent.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      checklist: createPreChecklist(false),
      postChecklist: createPostChecklist(false),
      status: 'Pending Documents',
      partnerId: null,
      hoursCompleted: 0,
      requiredHours: reqHours,
      evaluationStatus: 'Not Ready',
      facultyAdviser: newStudent.facultyAdviser.trim() || 'Engr. Maria Elena Santos',
    });

    setCreatedAccountNotice({
      name: newStudent.name.trim(),
      studentNo: generatedStudentNo,
      email: generatedEmail,
      password: assignedPassword,
    });
    setShowNewStudentModal(false);
    setNewStudent({
      name: '',
      studentNo: '',
      email: '',
      password: '',
      campus: CAMPUSES[0],
      program: 'BSIS',
      preferredCity: 'Talisay City',
      skills: 'System Analysis, Database Management, React/Web Dev',
      facultyAdviser: 'Engr. Maria Elena Santos',
    });
  };

  const matchingChecklistSummary = matchingStudent
    ? computeChecklistSummary(matchingStudent.checklist, config.mandatoryDocs)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {activeRole === 'hte'
              ? 'Endorsed & Hosted CHMSU Trainees'
              : 'OJT Trainees, Requirements & Smart Matching'}
          </h2>
          <p className="text-xs text-slate-600">
            {activeRole === 'hte'
              ? 'Accept endorsed CHMSU trainees and review active trainees hosted at your establishment.'
              : 'Create trainee accounts, verify all pre-deployment requirements, run HTE matching, and deploy cleared trainees.'}
          </p>
        </div>
        {isCoordinator && (
          <button
            onClick={() => setShowNewStudentModal(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-chmsu-green-800 text-white text-xs font-semibold hover:bg-chmsu-green-900 shadow-sm self-start"
          >
            <Plus className="w-4 h-4" /> Create Trainee Account
          </button>
        )}
      </div>

      {createdAccountNotice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-900 flex items-start justify-between gap-3">
          <div>
            <p className="font-bold">
              Trainee Account Created: {createdAccountNotice.name} ({createdAccountNotice.studentNo})
            </p>
            <p className="mt-0.5 text-emerald-800">
              Login Email / ID:{' '}
              <span className="font-mono font-semibold">{createdAccountNotice.email}</span> or{' '}
              <span className="font-mono font-semibold">{createdAccountNotice.studentNo}</span> •
              Password:{' '}
              <span className="font-mono font-semibold">{createdAccountNotice.password}</span>
            </p>
          </div>
          <button
            onClick={() => setCreatedAccountNotice(null)}
            className="p-1 rounded hover:bg-emerald-100 text-emerald-700"
            aria-label="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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

                {(isCoordinator || activeRole === 'hte') &&
                  assignedPartner &&
                  student.status === 'Endorsed' && (
                    <button
                      disabled={!summary.isComplete}
                      onClick={() => onDeployStudent(student.id, assignedPartner.id)}
                      title={
                        summary.isComplete
                          ? 'Deploy trainee'
                          : `Complete all mandatory Pre-Deployment Requirements (${summary.completed}/${summary.total}) first`
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <UserCheck className="w-3.5 h-3.5" />{' '}
                      {activeRole === 'hte' ? 'Accept & Deploy' : 'Deploy'}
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
              const postSummary = computePostChecklistSummary(
                normalizePostChecklist(student.postChecklist)
              );
              const assignedPartner = partners.find((p) => p.id === student.partnerId);
              const preferredPartner = partners.find((p) => p.id === student.preferredPartnerId);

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
                      Pre: {summary.completed}/{summary.total} • Post: {postSummary.completed}/
                      {postSummary.total}
                    </button>
                  </td>

                  <td className="py-3.5 px-4 space-y-1">
                    <StatusBadge status={student.status} />
                    <p className="text-[11px] text-slate-600">
                      {assignedPartner
                        ? assignedPartner.name
                        : preferredPartner
                        ? `Chosen: ${preferredPartner.name}`
                        : student.proposedCompany?.name
                        ? `Proposed: ${student.proposedCompany.name}`
                        : 'Unassigned'}
                    </p>
                    {isCoordinator && student.proposedCompany?.name && (
                      <button
                        type="button"
                        onClick={() => onApproveProposedCompany?.(student.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                      >
                        <Building2 className="w-3 h-3" /> Register & Link Proposed HTE
                      </button>
                    )}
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

                      {(isCoordinator || activeRole === 'hte') &&
                        assignedPartner &&
                        student.status === 'Endorsed' && (
                          <button
                            disabled={!summary.isComplete}
                            onClick={() => onDeployStudent(student.id, assignedPartner.id)}
                            title={
                              summary.isComplete
                                ? 'Deploy trainee'
                                : `Complete all mandatory Pre-Deployment Requirements (${summary.completed}/${summary.total}) first`
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 text-[11px] disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <UserCheck className="w-3.5 h-3.5" />{' '}
                            {activeRole === 'hte' ? 'Accept & Deploy' : 'Deploy'}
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
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-chmsu-green-900 text-white flex items-center justify-between shrink-0">
              <div>
                <p className="text-[11px] text-chmsu-gold-400 font-semibold uppercase">
                  Pre-Deployment & Post-OJT Requirements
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
            <div className="p-5 space-y-4 text-xs overflow-y-auto">
              <p className="text-slate-600">
                {canToggleChecklist
                  ? 'Verify each requirement below. Once all 10 Pre-Deployment Requirements are verified, the trainee is cleared to start OJT.'
                  : 'Document verification status managed by the CHMSU OJT Office.'}
              </p>

              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-chmsu-green-800">
                  Pre-Deployment Requirements ({DOC_CHECKLIST_ITEMS.length})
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
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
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
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
                  Post-OJT Requirements ({POST_CHECKLIST_ITEMS.length})
                </p>
                {POST_CHECKLIST_ITEMS.map((doc) => {
                  const postMap = normalizePostChecklist(checklistStudent.postChecklist);
                  const checked = Boolean(postMap[doc.key]);
                  return (
                    <button
                      key={doc.key}
                      type="button"
                      disabled={!canToggleChecklist}
                      onClick={() =>
                        canToggleChecklist && onTogglePostChecklistDoc?.(checklistStudent.id, doc.key)
                      }
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                        checked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      } ${canToggleChecklist ? 'hover:bg-slate-100' : 'cursor-default'}`}
                    >
                      <span className="font-semibold">{doc.label}</span>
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
              </div>

              <div className="pt-2 flex justify-end">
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
                  Trainee Company Placement & Endorsement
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
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                <p>
                  <span className="font-semibold text-slate-700">Student Skills:</span>{' '}
                  {matchingStudent.skills.join(', ')} •{' '}
                  <span className="font-semibold text-slate-700">Preferred City:</span>{' '}
                  {matchingStudent.preferredCity}
                </p>
                {matchingStudent.preferredPartnerId && (
                  <p className="text-chmsu-green-800 font-semibold">
                    Trainee's Chosen Company:{' '}
                    {partners.find((p) => p.id === matchingStudent.preferredPartnerId)?.name}
                  </p>
                )}
                {matchingStudent.proposedCompany?.name && (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                    <span className="font-semibold text-amber-900">
                      Trainee Proposed Company: {matchingStudent.proposedCompany.name} (
                      {matchingStudent.proposedCompany.city || 'Bacolod City'})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onApproveProposedCompany?.(matchingStudent.id);
                        setMatchingStudentId(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700"
                    >
                      Register & Endorse
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-200 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      matchingChecklistSummary?.isComplete
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    Pre-Deployment Clearance: {matchingChecklistSummary?.completed}/
                    {matchingChecklistSummary?.total} Mandatory Docs Verified
                    {matchingChecklistSummary?.isComplete ? ' — Ready to Start OJT' : ''}
                  </span>
                </div>
              </div>

              {rankedPartners.map(({ partner, match }) => (
                <div
                  key={partner.id}
                  className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-chmsu-green-600 transition ${
                    matchingStudent.preferredPartnerId === partner.id
                      ? 'border-chmsu-green-600 bg-chmsu-green-50/40'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 font-bold text-xs">
                        {match.score}% Match
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{partner.name}</h4>
                      {matchingStudent.preferredPartnerId === partner.id && (
                        <span className="px-2 py-0.5 rounded-full bg-chmsu-green-800 text-white text-[10px] font-bold">
                          Trainee's Choice
                        </span>
                      )}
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
                      disabled={match.openSlots === 0}
                      title="Endorse trainee to this HTE"
                      onClick={() => {
                        onEndorseStudent(matchingStudent.id, partner.id);
                        setMatchingStudentId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-900 font-bold hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Endorse Trainee
                    </button>
                    <button
                      disabled={
                        !matchingChecklistSummary?.isComplete ||
                        match.openSlots === 0 ||
                        partner.moaStatus !== 'Active MOA'
                      }
                      title={
                        !matchingChecklistSummary?.isComplete
                          ? `All ${matchingChecklistSummary?.total} mandatory requirements must be verified before deploying`
                          : 'Approve and deploy trainee'
                      }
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
              <h3 className="text-sm font-bold">Create Trainee Account & OJT Application</h3>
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
                  <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    placeholder="name@chmsu.edu.ph"
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    value={newStudent.password}
                    onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                    placeholder="Default: chmsu123"
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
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
                  Create Account & Enroll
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
        signatories={config.signatories}
        onClose={() => setEndorsementTargetId(null)}
      />
    </div>
  );
}
