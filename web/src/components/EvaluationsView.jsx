import React, { useState } from 'react';
import { Award, CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import {
  EVALUATION_CRITERIA,
  computeWeightedEvaluation,
  transmuteGrade,
} from '../data/chmsuData';
import { StatusBadge } from './SharedUI';

const DEFAULT_SCORES = {
  competence: 90,
  attendance: 92,
  initiative: 88,
  communication: 90,
  ethics: 94,
};

export default function EvaluationsView({
  activeRole,
  currentStudentId,
  students,
  partners,
  evaluations,
  onSubmitEvaluation,
}) {
  const canGrade = activeRole === 'partner';

  const eligibleInterns = students.filter((s) => {
    const deployedOrDone = s.status === 'Deployed / Ongoing' || s.status === 'Completed';
    if (!deployedOrDone) return false;
    if (activeRole === 'partner') return s.partnerId === 'P-001';
    if (activeRole === 'faculty') return s.facultyAdviser === 'Engr. Maria Elena Santos';
    if (activeRole === 'student') return s.id === currentStudentId;
    return true;
  });

  const visibleEvaluations = evaluations.filter((ev) => {
    if (activeRole === 'student') return ev.studentId === currentStudentId;
    if (activeRole === 'partner') return ev.partnerId === 'P-001';
    if (activeRole === 'faculty') {
      const st = students.find((s) => s.id === ev.studentId);
      return st?.facultyAdviser === 'Engr. Maria Elena Santos';
    }
    return true;
  });

  const firstPending =
    eligibleInterns.find((s) => s.evaluationStatus !== 'Completed') || eligibleInterns[0];

  const [studentId, setStudentId] = useState(firstPending?.id || '');
  const [evaluatorName, setEvaluatorName] = useState('Engr. Marco Villanueva');
  const [scores, setScores] = useState(DEFAULT_SCORES);
  const [performanceFeedback, setPerformanceFeedback] = useState('');
  const [curriculumFeedback, setCurriculumFeedback] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const selectedStudent = eligibleInterns.find((s) => s.id === studentId) || eligibleInterns[0];
  const selectedPartner = partners.find((p) => p.id === selectedStudent?.partnerId);

  const liveWeighted = computeWeightedEvaluation(scores);
  const liveGrade = transmuteGrade(liveWeighted);

  const handleStudentChange = (nextId) => {
    setStudentId(nextId);
    const st = eligibleInterns.find((s) => s.id === nextId);
    const pr = partners.find((p) => p.id === st?.partnerId);
    if (pr) {
      setEvaluatorName(pr.contactPerson);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedStudent) return;

    onSubmitEvaluation({
      id: `E-${Date.now().toString().slice(-4)}`,
      studentId: selectedStudent.id,
      partnerId: selectedStudent.partnerId,
      evaluatorName: evaluatorName.trim() || 'Industry Supervisor',
      dateSubmitted: new Date().toISOString().slice(0, 10),
      scores: { ...scores },
      weightedScore: liveWeighted,
      transmutedGrade: liveGrade,
      performanceFeedback:
        performanceFeedback.trim() ||
        'Meets industry expectations across assigned technical and teamwork deliverables.',
      curriculumFeedback:
        curriculumFeedback.trim() ||
        'Continue reinforcing practical enterprise tooling and documentation standards.',
    });

    setPerformanceFeedback('');
    setCurriculumFeedback('');
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          {activeRole === 'student'
            ? 'My Internship Performance Evaluation'
            : activeRole === 'faculty'
            ? 'Supervised Intern Evaluations'
            : 'Digital Performance Evaluation & Industry Feedback'}
        </h2>
        <p className="text-xs text-slate-600">
          {activeRole === 'student'
            ? 'View your industry supervisor evaluation ratings and feedback upon completion.'
            : 'Standardized CHMSU OJT evaluation rubric auto-computing weighted ratings and capturing industry feedback.'}
        </p>
      </div>

      <div className={`grid grid-cols-1 ${canGrade ? 'lg:grid-cols-12' : ''} gap-6`}>
        {canGrade && (
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ClipboardList className="w-4 h-4 text-chmsu-green-700" />
                Submit Intern Rubric Evaluation
              </div>
              <span className="px-2.5 py-1 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 font-bold">
                {liveWeighted}% • {liveGrade}
              </span>
            </div>

            {savedBanner && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4" /> Evaluation saved and student record updated!
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Intern</label>
                <select
                  value={selectedStudent?.id || ''}
                  onChange={(e) => handleStudentChange(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {eligibleInterns.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.program})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Evaluating Supervisor
                </label>
                <input
                  value={evaluatorName}
                  onChange={(e) => setEvaluatorName(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {selectedPartner && (
              <p className="text-[11px] text-slate-500">
                Host Organization:{' '}
                <span className="font-semibold text-slate-700">{selectedPartner.name}</span>
              </p>
            )}

            <div className="space-y-3 pt-1">
              {EVALUATION_CRITERIA.map((crit) => (
                <div key={crit.key} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-slate-800">
                      {crit.label} ({crit.weight}%)
                    </span>
                    <input
                      type="number"
                      min={60}
                      max={100}
                      value={scores[crit.key]}
                      onChange={(e) =>
                        setScores({
                          ...scores,
                          [crit.key]: Math.max(60, Math.min(100, Number(e.target.value) || 60)),
                        })
                      }
                      className="w-16 px-2 py-1 text-right text-base sm:text-xs font-bold border border-slate-300 rounded bg-white shrink-0"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mb-1.5">{crit.description}</p>
                  <input
                    type="range"
                    min={60}
                    max={100}
                    value={scores[crit.key]}
                    onChange={(e) =>
                      setScores({ ...scores, [crit.key]: Number(e.target.value) })
                    }
                    className="w-full accent-chmsu-green-800"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Intern Performance Remarks
              </label>
              <textarea
                rows={2}
                value={performanceFeedback}
                onChange={(e) => setPerformanceFeedback(e.target.value)}
                placeholder="Strengths, workplace readiness, and areas for growth..."
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Industry Feedback on CHMSU Curriculum Alignment
              </label>
              <textarea
                rows={2}
                value={curriculumFeedback}
                onChange={(e) => setCurriculumFeedback(e.target.value)}
                placeholder="Skills or tools CHMSU should emphasize for future interns..."
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={!selectedStudent}
              className="w-full py-3 sm:py-2.5 rounded-xl bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900 disabled:opacity-50"
            >
              Submit Digital Evaluation
            </button>
          </form>
        )}

        <div className={`${canGrade ? 'lg:col-span-6' : ''} space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {activeRole === 'student' ? 'Evaluation Result' : 'Recorded Evaluations'}
            </h3>
            <span className="text-xs text-slate-500">
              {visibleEvaluations.length} evaluation(s)
            </span>
          </div>

          {visibleEvaluations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
              <Clock className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="text-sm font-bold text-slate-900">Evaluation Pending</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Your industry supervisor will submit your performance rubric upon completion of
                your OJT hours.
              </p>
            </div>
          ) : (
            visibleEvaluations.map((ev) => {
              const student = students.find((s) => s.id === ev.studentId);
              const partner = partners.find((p) => p.id === ev.partnerId);

              return (
                <div
                  key={ev.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-chmsu-gold-600" />
                        <h4 className="text-sm font-bold text-slate-900">
                          {student ? student.name : ev.studentId}
                        </h4>
                      </div>
                      <p className="text-slate-500 mt-0.5">
                        {partner ? partner.name : 'Industry Partner'} • Evaluated by{' '}
                        {ev.evaluatorName}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-chmsu-green-900 text-white font-bold">
                        {ev.weightedScore}%
                      </span>
                      <p className="text-[11px] font-semibold text-chmsu-green-800 mt-1">
                        {ev.transmutedGrade}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-2 border-t border-slate-100 text-center">
                    {EVALUATION_CRITERIA.map((c) => (
                      <div
                        key={c.key}
                        className="bg-slate-50 rounded-lg p-1.5 border border-slate-100"
                      >
                        <p className="text-[10px] text-slate-500 truncate">
                          {c.label.split(' ')[0]}
                        </p>
                        <p className="font-bold text-slate-900">{ev.scores[c.key]}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Performance:</span>{' '}
                      {ev.performanceFeedback}
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-chmsu-green-800">
                        Industry Feedback:
                      </span>{' '}
                      {ev.curriculumFeedback}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                      <span>Submitted: {ev.dateSubmitted}</span>
                      <StatusBadge status="Completed" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
