import React from 'react';
import {
  Clock,
  FileText,
  GraduationCap,
  Printer,
  X,
} from 'lucide-react';

const BADGE_STYLES = {
  'Active MOA': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'For Renewal': 'bg-amber-100 text-amber-800 border-amber-200',
  'Pending Review': 'bg-slate-100 text-slate-700 border-slate-200',
  'Pending Documents': 'bg-rose-100 text-rose-800 border-rose-200',
  'Ready for Matching': 'bg-sky-100 text-sky-800 border-sky-200',
  Endorsed: 'bg-amber-100 text-amber-800 border-amber-200',
  'Deployed / Ongoing': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Completed: 'bg-chmsu-green-900 text-white border-chmsu-green-900',
  Verified: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Pending Verification': 'bg-amber-100 text-amber-800 border-amber-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  'Not Ready': 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }) {
  const style = BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {status}
    </span>
  );
}

export function ProgressBar({ value, max, colorClass = 'bg-chmsu-green-700', showLabel = true }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="w-full">
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>
            {value} / {max} hrs
          </span>
          <span className="font-semibold text-slate-700">{pct}%</span>
        </div>
      )}
    </div>
  );
}

export function EndorsementModal({ student, partner, academicYear, signatories, onClose }) {
  if (!student) return null;

  const today = new Date().toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 print-sheet">
        <div className="no-print flex items-center justify-between px-6 py-3.5 border-b border-slate-200 bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <FileText className="w-4 h-4 text-chmsu-green-700" />
            Official OJT Endorsement Letter Preview
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-chmsu-green-800 text-white text-xs font-semibold hover:bg-chmsu-green-900"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
              aria-label="Close endorsement preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-5 text-sm text-slate-800 leading-relaxed">
          <div className="border-b-4 border-chmsu-green-800 pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 flex items-center justify-center shrink-0">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-chmsu-green-900">
                  CARLOS HILADO MEMORIAL STATE UNIVERSITY
                </h3>
                <p className="text-xs text-slate-600">
                  Alijis • Binalbagan • Fortune Towne • Talisay (Main) Campus
                </p>
                <p className="text-xs italic text-chmsu-green-700 font-medium">
                  Office of On-the-Job Training & Industry Linkage ({academicYear})
                </p>
              </div>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p className="font-semibold text-slate-700">REF: CHMSU-OJT-{student.studentNo}</p>
              <p>{today}</p>
            </div>
          </div>

          <div>
            <p className="font-semibold text-slate-900">
              {partner ? partner.contactPerson : 'Human Resources / Training Manager'}
            </p>
            <p>{partner ? partner.name : 'Industry Partner Organization'}</p>
            <p className="text-slate-600">{partner ? partner.city : 'Negros Occidental'}</p>
          </div>

          <p className="font-semibold">Dear Sir/Madam:</p>

          <p>
            Greetings of peace and excellence from Carlos Hilado Memorial State University!
          </p>

          <p>
            Pursuant to CHED Memorandum Order No. 104, series of 2017, we respectfully endorse{' '}
            <span className="font-bold underline">{student.name}</span> (Student ID:{' '}
            <span className="font-medium">{student.studentNo}</span>), a {student.yearLevel}{' '}
            student taking <span className="font-semibold">{student.program}</span> at{' '}
            <span className="font-semibold">{student.campus}</span>, to undergo On-the-Job Training
            (OJT) in your esteemed organization for a minimum requirement of{' '}
            <span className="font-bold">{student.requiredHours} hours</span>.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-1">
            <p className="font-semibold text-slate-800">
              Verified Student Competencies & Pre-Deployment Clearance:
            </p>
            <p>
              <span className="text-slate-500">Core Skills:</span> {student.skills.join(', ')}
            </p>
            <p>
              <span className="text-slate-500">Faculty Supervisor:</span> {student.facultyAdviser}
            </p>
            <p className="flex items-center gap-1 text-emerald-700 font-medium">
              <Clock className="w-3.5 h-3.5" /> Pre-deployment documents verified via CHMSU HEI-LIMS.
            </p>
          </div>

          <p>
            We believe this partnership will provide valuable workplace learning while allowing our
            trainee to contribute meaningfully to your team. Thank you for your continued support to
            CHMSU&apos;s industry-academe linkage.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-6 sm:gap-8 pt-6">
            <div>
              <p className="text-xs text-slate-500 mb-6">Prepared & Endorsed by:</p>
              <p className="font-bold text-slate-900 border-t border-slate-400 pt-1 inline-block">
                {signatories?.endorsedByName || 'CHMSU OJT Coordinator'}
              </p>
              <p className="text-xs text-slate-600">
                {signatories?.endorsedByTitle || 'Office of On-the-Job Training • CHMSU'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-6">Concurred (Industry Supervisor):</p>
              <p className="font-bold text-slate-900 border-t border-slate-400 pt-1 inline-block">
                {partner ? partner.contactPerson : 'Authorized Representative'}
              </p>
              <p className="text-xs text-slate-600">
                {partner ? partner.name : 'Industry Partner'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
