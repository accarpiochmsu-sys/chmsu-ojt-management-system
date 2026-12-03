import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Printer,
  Settings,
  Sliders,
  Upload,
} from 'lucide-react';
import {
  CAMPUSES,
  DOC_CHECKLIST_ITEMS,
  PROGRAMS,
  createPostChecklist,
  createPreChecklist,
} from '../data/chmsuData';

const SAMPLE_CSV_BATCH = `name,studentNo,campus,program,skills,preferredCity
Marianne Joyce Villanueva,2023-0901,Talisay (Main) Campus,BSIS,System Analysis;Database Management;UI/UX,Talisay City
Kenji Gabriel Soriano,2023-0902,Alijis Campus,BSIT,Network Admin;Technical Support;React/Web Dev,Bacolod City
Patricia Anne Morales,2023-0903,Fortune Towne Campus,BSA,Financial Auditing;Excel/Reporting;ERP Support,Bacolod City`;

function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ConfigReportsView({
  students,
  partners,
  evaluations,
  config,
  onUpdateConfig,
  onImportStudentsCsv,
  onApplyProgramHours,
}) {
  const [csvText, setCsvText] = useState(SAMPLE_CSV_BATCH);
  const [importMessage, setImportMessage] = useState('');
  const [hoursSavedMsg, setHoursSavedMsg] = useState('');

  const handleImport = () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const startIdx = lines[0].toLowerCase().startsWith('name,') ? 1 : 0;
    const imported = [];
    for (let i = startIdx; i < lines.length; i += 1) {
      const parts = lines[i].split(',').map((p) => p.trim());
      if (!parts[0]) continue;
      const programCode = PROGRAMS.some((p) => p.code === parts[3]) ? parts[3] : 'BSIS';
      const campusName = CAMPUSES.includes(parts[2]) ? parts[2] : CAMPUSES[0];
      imported.push({
        id: `S-IMP-${Date.now()}-${i}`,
        studentNo: parts[1] || `2023-IMP-${i}`,
        name: parts[0],
        campus: campusName,
        program: programCode,
        yearLevel: '4th Year',
        email: `${parts[0].toLowerCase().replace(/\s+/g, '.')}@chmsu.edu.ph`,
        preferredCity: parts[5] || 'Bacolod City',
        skills: (parts[4] || 'System Analysis;Technical Support')
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean),
        checklist: createPreChecklist(false),
        postChecklist: createPostChecklist(false),
        status: 'Pending Documents',
        partnerId: null,
        hoursCompleted: 0,
        requiredHours: config.programHours[programCode] || 600,
        evaluationStatus: 'Not Ready',
        facultyAdviser: 'Engr. Maria Elena Santos',
      });
    }

    if (imported.length > 0) {
      onImportStudentsCsv(imported);
      setImportMessage(`Successfully migrated ${imported.length} student record(s) into HEI-LIMS.`);
      setTimeout(() => setImportMessage(''), 4000);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setCsvText(ev.target.result);
      }
    };
    reader.readAsText(file);
  };

  const weightTotal =
    Number(config.matchingWeights.program) +
    Number(config.matchingWeights.skills) +
    Number(config.matchingWeights.location);

  const exportStudents = () => {
    downloadCsv(
      'chmsu-ojt-students.csv',
      ['Student ID', 'Name', 'Campus', 'Program', 'Status', 'Hours Completed', 'Required Hours'],
      students.map((s) => [
        s.studentNo,
        s.name,
        s.campus,
        s.program,
        s.status,
        s.hoursCompleted,
        s.requiredHours,
      ])
    );
  };

  const exportPartners = () => {
    downloadCsv(
      'chmsu-industry-partners.csv',
      ['Partner ID', 'Company Name', 'Industry', 'City', 'MOA Status', 'MOA Expiry', 'Slots Filled', 'Total Slots'],
      partners.map((p) => [
        p.id,
        p.name,
        p.industry,
        p.city,
        p.moaStatus,
        p.moaExpiry,
        p.filledSlots,
        p.totalSlots,
      ])
    );
  };

  const exportEvaluations = () => {
    downloadCsv(
      'chmsu-ojt-evaluations.csv',
      ['Eval ID', 'Student', 'Partner', 'Evaluator', 'Weighted Score', 'Transmuted Grade', 'Date'],
      evaluations.map((ev) => {
        const st = students.find((s) => s.id === ev.studentId);
        const pr = partners.find((p) => p.id === ev.partnerId);
        return [
          ev.id,
          st ? st.name : ev.studentId,
          pr ? pr.name : ev.partnerId,
          ev.evaluatorName,
          ev.weightedScore,
          ev.transmutedGrade,
          ev.dateSubmitted,
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h2 className="text-lg font-bold text-slate-900">
          System Settings, Data Import/Export & Reports
        </h2>
        <p className="text-xs text-slate-600">
          Manage academic term parameters, required OJT hours per program, CSV records, and
          printable CHMSU reports.
        </p>
      </div>

      {/* Data Import/Export + Academic Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        {/* Data Migration */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileSpreadsheet className="w-4 h-4 text-chmsu-green-700" />
              Data Migration (CSV Import & Export)
            </div>
            <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-700">
              <Upload className="w-3.5 h-3.5" /> Upload .CSV
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <p className="text-slate-600">
            Import legacy student records from Excel/CSV (`name, studentNo, campus, program,
            skills, preferredCity`) into the live system.
          </p>

          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-2.5 font-mono text-[11px] border border-slate-300 rounded-xl bg-slate-50"
          />

          {importMessage && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4" /> {importMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900"
            >
              <Upload className="w-3.5 h-3.5" /> Migrate CSV Batch to System
            </button>
            <button
              type="button"
              onClick={() => setCsvText(SAMPLE_CSV_BATCH)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
            >
              Reset Sample CSV
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="font-semibold text-slate-700 mb-2">Export Live System Datasets (CSV)</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={exportStudents}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 font-semibold text-slate-700"
              >
                <Download className="w-3.5 h-3.5" /> Students CSV
              </button>
              <button
                onClick={exportPartners}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 font-semibold text-slate-700"
              >
                <Download className="w-3.5 h-3.5" /> Partners CSV
              </button>
              <button
                onClick={exportEvaluations}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 font-semibold text-slate-700"
              >
                <Download className="w-3.5 h-3.5" /> Evaluations CSV
              </button>
            </div>
          </div>
        </div>

        {/* Academic & Internship Settings */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Settings className="w-4 h-4 text-chmsu-green-700" />
            Academic & Internship Settings
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Active Academic Year / Term
              </label>
              <input
                value={config.academicYear}
                onChange={(e) => onUpdateConfig({ ...config, academicYear: e.target.value })}
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                At-Risk Hours Threshold (%)
              </label>
              <input
                type="number"
                min={10}
                max={90}
                value={config.atRiskThresholdPct}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    atRiskThresholdPct: Number(e.target.value) || 40,
                  })
                }
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="font-semibold text-slate-700">
                Required OJT Hours by Program
              </label>
              <button
                type="button"
                onClick={() => {
                  onApplyProgramHours();
                  setHoursSavedMsg('Applied to enrolled students.');
                  setTimeout(() => setHoursSavedMsg(''), 3000);
                }}
                className="text-[11px] font-semibold text-chmsu-green-800 hover:underline"
              >
                Apply Hours to Active Students
              </button>
            </div>
            {hoursSavedMsg && <p className="text-[11px] text-emerald-700 mb-1">{hoursSavedMsg}</p>}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PROGRAMS.map((pr) => (
                <div key={pr.code} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">{pr.code}</span>
                  <input
                    type="number"
                    min={100}
                    max={1000}
                    value={config.programHours[pr.code] ?? pr.defaultHours}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        programHours: {
                          ...config.programHours,
                          [pr.code]: Number(e.target.value) || pr.defaultHours,
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-base sm:text-xs border border-slate-300 rounded bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-700 flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5" /> Smart Matching Algorithm Weights
              </span>
              <span
                className={`font-bold ${
                  weightTotal === 100 ? 'text-emerald-700' : 'text-amber-600'
                }`}
              >
                Total: {weightTotal}%
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {['program', 'skills', 'location'].map((key) => (
                <div key={key} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="capitalize text-slate-600 block mb-1">{key} (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={config.matchingWeights[key]}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        matchingWeights: {
                          ...config.matchingWeights,
                          [key]: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-base sm:text-xs border border-slate-300 rounded bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="font-semibold text-slate-700 block mb-1.5">
              Mandatory Pre-Deployment Requirements
            </span>
            <div className="flex flex-wrap gap-2">
              {DOC_CHECKLIST_ITEMS.map((doc) => {
                const active = config.mandatoryDocs?.[doc.key] !== false;
                return (
                  <button
                    key={doc.key}
                    type="button"
                    onClick={() =>
                      onUpdateConfig({
                        ...config,
                        mandatoryDocs: {
                          ...config.mandatoryDocs,
                          [doc.key]: !active,
                        },
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg border font-medium ${
                      active
                        ? 'bg-chmsu-green-50 border-chmsu-green-600 text-chmsu-green-900'
                        : 'bg-slate-50 border-slate-300 text-slate-400'
                    }`}
                  >
                    {doc.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <span className="font-semibold text-slate-700 block">
              Official Signatories (Endorsement Letter & Executive Report)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Submitted / Prepared By (Name)
                </label>
                <input
                  value={config.signatories?.preparedByName ?? 'CHMSU OJT Office'}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      signatories: {
                        ...(config.signatories || {}),
                        preparedByName: e.target.value,
                      },
                    })
                  }
                  placeholder="Enter full name"
                  className="w-full px-3 py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Submitted / Prepared By (Title)
                </label>
                <input
                  value={config.signatories?.preparedByTitle ?? 'OJT Instructor / Coordinator'}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      signatories: {
                        ...(config.signatories || {}),
                        preparedByTitle: e.target.value,
                      },
                    })
                  }
                  placeholder="Enter role or title"
                  className="w-full px-3 py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Approved & Endorsed By (Name)
                </label>
                <input
                  value={config.signatories?.endorsedByName ?? 'CHMSU OJT Coordinator'}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      signatories: {
                        ...(config.signatories || {}),
                        endorsedByName: e.target.value,
                      },
                    })
                  }
                  placeholder="Enter coordinator / dean name"
                  className="w-full px-3 py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Approved & Endorsed By (Title)
                </label>
                <input
                  value={
                    config.signatories?.endorsedByTitle ?? 'Office of On-the-Job Training • CHMSU'
                  }
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      signatories: {
                        ...(config.signatories || {}),
                        endorsedByTitle: e.target.value,
                      },
                    })
                  }
                  placeholder="Enter title or office"
                  className="w-full px-3 py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Official CHMSU Summary Report */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-8 print-sheet">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-4 border-chmsu-green-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-chmsu-green-900 text-chmsu-gold-400 flex items-center justify-center shrink-0">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-chmsu-green-900">
                CARLOS HILADO MEMORIAL STATE UNIVERSITY
              </h3>
              <p className="text-xs text-slate-600">
                Alijis Campus • Binalbagan Campus • Fortune Towne Campus • Talisay (Main) Campus
              </p>
              <p className="text-xs font-semibold text-chmsu-green-700">
                CHMSU HEI-LIMS — Executive Internship & Industry Linkage Report ({config.academicYear})
              </p>
            </div>
          </div>
          <button
            onClick={() => window.print()}
            className="no-print w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-chmsu-green-800 text-white text-xs font-semibold hover:bg-chmsu-green-900 shrink-0"
          >
            <Printer className="w-4 h-4" /> Print Official CHMSU Report
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Total Enrolled Interns</span>
            <p className="text-xl font-bold text-slate-900">{students.length}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Deployed / Completed</span>
            <p className="text-xl font-bold text-emerald-700">
              {students.filter((s) => s.status === 'Deployed / Ongoing' || s.status === 'Completed').length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Active Industry MOAs</span>
            <p className="text-xl font-bold text-chmsu-green-800">
              {partners.filter((p) => p.moaStatus === 'Active MOA').length} / {partners.length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Completed Evaluations</span>
            <p className="text-xl font-bold text-slate-900">{evaluations.length}</p>
          </div>
        </div>

        <div className="overflow-x-auto mb-6">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-y border-slate-300 text-slate-700">
                <th className="py-2 px-3">CHMSU Campus</th>
                <th className="py-2 px-3">Enrolled</th>
                <th className="py-2 px-3">Ready / Endorsed</th>
                <th className="py-2 px-3">Deployed / Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {CAMPUSES.map((campus) => {
                const list = students.filter((s) => s.campus === campus);
                const ready = list.filter(
                  (s) => s.status === 'Ready for Matching' || s.status === 'Endorsed'
                ).length;
                const active = list.filter(
                  (s) => s.status === 'Deployed / Ongoing' || s.status === 'Completed'
                ).length;
                return (
                  <tr key={campus}>
                    <td className="py-2 px-3 font-semibold text-slate-800">{campus}</td>
                    <td className="py-2 px-3">{list.length}</td>
                    <td className="py-2 px-3">{ready}</td>
                    <td className="py-2 px-3 font-semibold text-emerald-700">{active}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-slate-200 text-xs">
          <div>
            <p className="text-slate-500 uppercase tracking-wider font-semibold mb-8">
              SUBMITTED BY:
            </p>
            <p className="font-bold text-slate-900">
              {config.signatories?.preparedByName || 'CHMSU OJT Office'}
            </p>
            <p className="text-slate-600">
              {config.signatories?.preparedByTitle || 'OJT Instructor / Coordinator'}
            </p>
          </div>
          <div>
            <p className="text-slate-500 uppercase tracking-wider font-semibold mb-8">
              APPROVED AND ENDORSED BY:
            </p>
            <p className="font-bold text-slate-900">
              {config.signatories?.endorsedByName || 'CHMSU OJT Coordinator'}
            </p>
            <p className="text-slate-600">
              {config.signatories?.endorsedByTitle || 'Office of On-the-Job Training • CHMSU'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
