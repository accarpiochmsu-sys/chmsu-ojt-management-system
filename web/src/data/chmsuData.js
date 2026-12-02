export const CAMPUSES = [
  'Talisay (Main) Campus',
  'Alijis Campus',
  'Fortune Towne Campus',
  'Binalbagan Campus',
];

export const PROGRAMS = [
  { code: 'BSIS', name: 'BS in Information Systems', defaultHours: 486 },
  { code: 'BSIT', name: 'BS in Information Technology', defaultHours: 486 },
  { code: 'BSA', name: 'BS in Accountancy', defaultHours: 400 },
  { code: 'BSIndTech', name: 'BS in Industrial Technology', defaultHours: 540 },
  { code: 'BSCE', name: 'BS in Civil Engineering', defaultHours: 486 },
];

export const ROLES = [
  {
    id: 'coordinator',
    label: 'OJT Coordinator / Admin',
    user: 'Prof. Jose Leo G. Redoblo, PhD',
    office: 'CHMSU OJT Office (Talisay Main)',
    email: 'coordinator@chmsu.edu.ph',
    password: 'chmsu123',
    summary:
      'Manage industry partner MOAs, run smart matching & endorsement letters, configure university OJT rules, and generate official reports.',
  },
  {
    id: 'student',
    label: 'Student Intern',
    user: 'Arabelle C. Carpio',
    office: 'BSIS — Talisay (Main) Campus',
    email: 'accarpio.chmsu@gmail.com',
    password: 'chmsu123',
    summary:
      'Submit pre-deployment requirements, check partner matches, log weekly DTR hours, and view your final evaluation.',
  },
  {
    id: 'faculty',
    label: 'Faculty Supervisor',
    user: 'Engr. Maria Elena Santos',
    office: 'College of Computer Studies — Faculty Adviser',
    email: 'faculty@chmsu.edu.ph',
    password: 'chmsu123',
    summary:
      'Verify advisee pre-deployment checklists, monitor weekly accomplishment journals & at-risk hours, and review industry evaluation grades.',
  },
  {
    id: 'partner',
    label: 'Industry Partner',
    user: 'Negros Tech Solutions Inc.',
    office: 'M. Villanueva — HR & Training Supervisor',
    email: 'hr@negrostech.ph',
    password: 'chmsu123',
    summary:
      'Accept endorsed CHMSU interns, verify and approve on-site DTR hours, and submit digital evaluation rubrics.',
  },
];

export const DOC_CHECKLIST_ITEMS = [
  { key: 'resume', label: 'Resume / CV' },
  { key: 'waiver', label: "Parent's Consent & Waiver" },
  { key: 'medical', label: 'Medical Certificate' },
  { key: 'endorsement', label: 'Endorsement Letter' },
  { key: 'moa', label: 'MOA Verification' },
  { key: 'acceptance', label: 'Acceptance Letter' },
];

export const EVALUATION_CRITERIA = [
  {
    key: 'competence',
    label: 'Work Quality & Technical Competence',
    weight: 30,
    description: 'Accuracy, technical execution, and mastery of assigned tasks.',
  },
  {
    key: 'attendance',
    label: 'Attendance & Punctuality',
    weight: 20,
    description: 'Consistent adherence to work schedule and DTR reporting.',
  },
  {
    key: 'initiative',
    label: 'Initiative & Problem-Solving',
    weight: 20,
    description: 'Proactiveness, resourcefulness, and independent troubleshooting.',
  },
  {
    key: 'communication',
    label: 'Communication & Teamwork',
    weight: 15,
    description: 'Clarity in reporting, receptiveness to coaching, and collaboration.',
  },
  {
    key: 'ethics',
    label: 'Professionalism & Work Ethics',
    weight: 15,
    description: 'Integrity, workplace conduct, confidentiality, and safety compliance.',
  },
];

export const OJT_PROCESS_STAGES = [
  {
    step: 1,
    title: 'Coordination (MOA & Partner Registry)',
    tab: 'partners',
    manualPain: 'Partners and MOA expiration dates are tracked in scattered spreadsheets and physical folders.',
    systemSolution: 'Centralized partner directory with live MOA status, program alignment, and open slot counts.',
  },
  {
    step: 2,
    title: 'Application (Pre-Deployment Checklist)',
    tab: 'students',
    manualPain: 'Students submit paper folders (Resume, Waiver, Medical, Endorsement) verified manually.',
    systemSolution: 'Digital 6-point checklist tracking verified requirements before student deployment.',
  },
  {
    step: 3,
    title: 'Placement (Smart Matching & Endorsement)',
    tab: 'students',
    manualPain: 'Manual company searching and word-processed endorsement letters cause delays.',
    systemSolution: 'Automated skill/program/location matching score + one-click printable CHMSU Endorsement Letter.',
  },
  {
    step: 4,
    title: 'Monitoring (486-Hour DTR & Weekly Logs)',
    tab: 'monitoring',
    manualPain: 'Paper DTRs and end-of-semester journals hide falling-behind interns until too late.',
    systemSolution: 'Live 486-hour progress bars with supervisor verification and at-risk intern alerts.',
  },
  {
    step: 5,
    title: 'Evaluation & Reporting (Rubric & CHMSU Exports)',
    tab: 'evaluations',
    manualPain: 'Sealed paper evaluations and manual grade computation delay clearances and CHED reports.',
    systemSolution: 'Weighted digital rubric auto-computing final grades plus CSV migration & printable CHMSU reports.',
  },
];

export const INITIAL_PARTNERS = [
  {
    id: 'P-001',
    name: 'Negros Tech Solutions Inc.',
    industry: 'Software & IT Services',
    city: 'Bacolod City',
    contactPerson: 'Engr. Marco Villanueva',
    contactEmail: 'hr@negrostech.ph',
    moaStatus: 'Active MOA',
    moaExpiry: '2028-06-30',
    totalSlots: 6,
    filledSlots: 2,
    targetPrograms: ['BSIS', 'BSIT'],
    requiredSkills: ['React/Web Dev', 'Database Management', 'System Analysis', 'UI/UX'],
    campusPreference: 'Talisay (Main) Campus',
  },
  {
    id: 'P-002',
    name: 'Bacolod Digital Innovation Hub',
    industry: 'GovTech & Digital Transformation',
    city: 'Bacolod City',
    contactPerson: 'Clarissa Mendoza',
    contactEmail: 'internships@bacoloddih.gov.ph',
    moaStatus: 'Active MOA',
    moaExpiry: '2027-12-15',
    totalSlots: 5,
    filledSlots: 2,
    targetPrograms: ['BSIS', 'BSIT', 'BSA'],
    requiredSkills: ['System Analysis', 'Data Analytics', 'Database Management', 'Technical Support'],
    campusPreference: 'Alijis Campus',
  },
  {
    id: 'P-003',
    name: 'Sugarland Enterprise Systems',
    industry: 'Agri-ERP & Supply Chain IT',
    city: 'Talisay City',
    contactPerson: 'Rafael Gaston',
    contactEmail: 'careers@sugarlanderp.com',
    moaStatus: 'Active MOA',
    moaExpiry: '2028-03-20',
    totalSlots: 4,
    filledSlots: 1,
    targetPrograms: ['BSIS', 'BSA', 'BSIT'],
    requiredSkills: ['Database Management', 'System Analysis', 'ERP Support', 'Excel/Reporting'],
    campusPreference: 'Talisay (Main) Campus',
  },
  {
    id: 'P-004',
    name: 'Panay-Negros Telecom Corp.',
    industry: 'Telecommunications & Networking',
    city: 'Bacolod City',
    contactPerson: 'Engr. Paolo Locsin',
    contactEmail: 'ojt@pntelecom.ph',
    moaStatus: 'For Renewal',
    moaExpiry: '2026-12-31',
    totalSlots: 5,
    filledSlots: 1,
    targetPrograms: ['BSIT', 'BSIndTech', 'BSCE'],
    requiredSkills: ['Network Admin', 'Technical Support', 'Hardware Troubleshooting', 'CAD/Site Ops'],
    campusPreference: 'Alijis Campus',
  },
  {
    id: 'P-005',
    name: 'Visayas FinTech & BPO Services',
    industry: 'Financial Technology & Accounting',
    city: 'Bacolod City',
    contactPerson: 'Atty. Denise Montelibano',
    contactEmail: 'talent@visayasfintech.ph',
    moaStatus: 'Active MOA',
    moaExpiry: '2028-09-01',
    totalSlots: 6,
    filledSlots: 1,
    targetPrograms: ['BSA', 'BSIS'],
    requiredSkills: ['Financial Auditing', 'Excel/Reporting', 'Database Management', 'React/Web Dev'],
    campusPreference: 'Fortune Towne Campus',
  },
  {
    id: 'P-006',
    name: 'Talisay Smart Agro-Industrial Corp.',
    industry: 'Manufacturing & Civil Infrastructure',
    city: 'Talisay City',
    contactPerson: 'Engr. Noel Lizares',
    contactEmail: 'training@talisayagro.ph',
    moaStatus: 'Pending Review',
    moaExpiry: '2027-08-30',
    totalSlots: 4,
    filledSlots: 0,
    targetPrograms: ['BSIndTech', 'BSCE'],
    requiredSkills: ['CAD/Site Ops', 'Safety Compliance', 'Preventive Maintenance', 'Hardware Troubleshooting'],
    campusPreference: 'Binalbagan Campus',
  },
];

export const INITIAL_STUDENTS = [
  {
    id: 'S-2023-001',
    studentNo: '2023-0142',
    name: 'Arabelle C. Carpio',
    campus: 'Talisay (Main) Campus',
    program: 'BSIS',
    yearLevel: '4th Year',
    email: 'accarpio.chmsu@gmail.com',
    preferredCity: 'Talisay City',
    skills: ['System Analysis', 'Database Management', 'React/Web Dev', 'UI/UX'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: true,
      moa: true,
      acceptance: true,
    },
    status: 'Deployed / Ongoing',
    partnerId: 'P-001',
    hoursCompleted: 342,
    requiredHours: 486,
    evaluationStatus: 'Pending',
    facultyAdviser: 'Engr. Maria Elena Santos',
  },
  {
    id: 'S-2023-002',
    studentNo: '2023-0218',
    name: 'Joshua Miguel Tan',
    campus: 'Talisay (Main) Campus',
    program: 'BSIS',
    yearLevel: '4th Year',
    email: 'jmtan.chmsu@gmail.com',
    preferredCity: 'Bacolod City',
    skills: ['React/Web Dev', 'Database Management', 'Technical Support'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: false,
      moa: true,
      acceptance: false,
    },
    status: 'Ready for Matching',
    partnerId: null,
    hoursCompleted: 0,
    requiredHours: 486,
    evaluationStatus: 'Not Ready',
    facultyAdviser: 'Engr. Maria Elena Santos',
  },
  {
    id: 'S-2023-003',
    studentNo: '2023-0305',
    name: 'Katrina Mae Lopez',
    campus: 'Alijis Campus',
    program: 'BSIT',
    yearLevel: '4th Year',
    email: 'kmlopez.chmsu@gmail.com',
    preferredCity: 'Bacolod City',
    skills: ['Network Admin', 'Technical Support', 'Database Management'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: true,
      moa: true,
      acceptance: true,
    },
    status: 'Deployed / Ongoing',
    partnerId: 'P-002',
    hoursCompleted: 410,
    requiredHours: 486,
    evaluationStatus: 'Completed',
    facultyAdviser: 'Prof. Ramonito Cruz',
  },
  {
    id: 'S-2023-004',
    studentNo: '2023-0411',
    name: 'Christian Jay Reyes',
    campus: 'Fortune Towne Campus',
    program: 'BSA',
    yearLevel: '4th Year',
    email: 'cjreyes.chmsu@gmail.com',
    preferredCity: 'Bacolod City',
    skills: ['Financial Auditing', 'Excel/Reporting', 'ERP Support'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: true,
      moa: true,
      acceptance: true,
    },
    status: 'Completed',
    partnerId: 'P-005',
    hoursCompleted: 400,
    requiredHours: 400,
    evaluationStatus: 'Completed',
    facultyAdviser: 'Prof. Lourdes Magbanua, CPA',
  },
  {
    id: 'S-2023-005',
    studentNo: '2023-0529',
    name: 'Angela Grace Dizon',
    campus: 'Talisay (Main) Campus',
    program: 'BSIS',
    yearLevel: '4th Year',
    email: 'agdizon.chmsu@gmail.com',
    preferredCity: 'Talisay City',
    skills: ['System Analysis', 'Data Analytics', 'Excel/Reporting', 'Database Management'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: true,
      moa: true,
      acceptance: false,
    },
    status: 'Endorsed',
    partnerId: 'P-003',
    hoursCompleted: 0,
    requiredHours: 486,
    evaluationStatus: 'Not Ready',
    facultyAdviser: 'Engr. Maria Elena Santos',
  },
  {
    id: 'S-2023-006',
    studentNo: '2023-0614',
    name: 'Mark Anthony Bautista',
    campus: 'Alijis Campus',
    program: 'BSIndTech',
    yearLevel: '4th Year',
    email: 'mabautista.chmsu@gmail.com',
    preferredCity: 'Bacolod City',
    skills: ['Hardware Troubleshooting', 'Preventive Maintenance', 'Safety Compliance'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: true,
      moa: true,
      acceptance: true,
    },
    status: 'Deployed / Ongoing',
    partnerId: 'P-004',
    hoursCompleted: 148,
    requiredHours: 540,
    evaluationStatus: 'Pending',
    facultyAdviser: 'Engr. Roberto Villanueva',
  },
  {
    id: 'S-2023-007',
    studentNo: '2023-0740',
    name: 'Camille Rose Flores',
    campus: 'Binalbagan Campus',
    program: 'BSIT',
    yearLevel: '4th Year',
    email: 'crflores.chmsu@gmail.com',
    preferredCity: 'Bacolod City',
    skills: ['UI/UX', 'React/Web Dev', 'System Analysis'],
    checklist: {
      resume: true,
      waiver: false,
      medical: true,
      endorsement: false,
      moa: false,
      acceptance: false,
    },
    status: 'Pending Documents',
    partnerId: null,
    hoursCompleted: 0,
    requiredHours: 486,
    evaluationStatus: 'Not Ready',
    facultyAdviser: 'Prof. Ramonito Cruz',
  },
  {
    id: 'S-2023-008',
    studentNo: '2023-0855',
    name: 'Nathaniel Lim',
    campus: 'Talisay (Main) Campus',
    program: 'BSCE',
    yearLevel: '4th Year',
    email: 'nlim.chmsu@gmail.com',
    preferredCity: 'Talisay City',
    skills: ['CAD/Site Ops', 'Safety Compliance', 'Project Scheduling'],
    checklist: {
      resume: true,
      waiver: true,
      medical: true,
      endorsement: false,
      moa: false,
      acceptance: false,
    },
    status: 'Ready for Matching',
    partnerId: null,
    hoursCompleted: 0,
    requiredHours: 486,
    evaluationStatus: 'Not Ready',
    facultyAdviser: 'Engr. Danilo Navarro',
  },
];

export const INITIAL_LOGS = [
  {
    id: 'L-101',
    studentId: 'S-2023-001',
    weekLabel: 'Week 9',
    dateRange: 'Nov 09 – Nov 13, 2026',
    hours: 40,
    tasks: 'Implemented student-industry matching UI prototypes and normalized PostgreSQL/MySQL schema views.',
    supervisorRemarks: 'Strong systems analysis skills and timely deliverable turnover.',
    status: 'Verified',
  },
  {
    id: 'L-102',
    studentId: 'S-2023-001',
    weekLabel: 'Week 10',
    dateRange: 'Nov 16 – Nov 20, 2026',
    hours: 38,
    tasks: 'Conducted UAT walkthroughs for partner portal workflows and documented bug fixes.',
    supervisorRemarks: 'Awaiting supervisor sign-off.',
    status: 'Pending Verification',
  },
  {
    id: 'L-103',
    studentId: 'S-2023-003',
    weekLabel: 'Week 11',
    dateRange: 'Nov 16 – Nov 20, 2026',
    hours: 40,
    tasks: 'Configured campus VLAN monitoring dashboard and resolved helpdesk ticket backlog.',
    supervisorRemarks: 'Consistently exceeds daily ticket resolution SLA.',
    status: 'Verified',
  },
  {
    id: 'L-104',
    studentId: 'S-2023-006',
    weekLabel: 'Week 4',
    dateRange: 'Nov 16 – Nov 20, 2026',
    hours: 32,
    tasks: 'Assisted field engineers in preventive diagnostics for Bacolod substation equipment.',
    supervisorRemarks: 'Needs extra hours next week to stay on pace for 540-hr target.',
    status: 'Pending Verification',
  },
];

export const INITIAL_EVALUATIONS = [
  {
    id: 'E-201',
    studentId: 'S-2023-003',
    partnerId: 'P-002',
    evaluatorName: 'Clarissa Mendoza (GovTech Lead)',
    dateSubmitted: '2026-11-18',
    scores: {
      competence: 94,
      attendance: 96,
      initiative: 92,
      communication: 90,
      ethics: 95,
    },
    weightedScore: 93.65,
    transmutedGrade: '1.25 (Outstanding)',
    performanceFeedback: 'Demonstrates solid network diagnostics and proactively documents SOPs for incoming interns.',
    curriculumFeedback: 'Recommend adding more hands-on cloud security & Linux containerization labs in BSIT 3rd year.',
  },
  {
    id: 'E-202',
    studentId: 'S-2023-004',
    partnerId: 'P-005',
    evaluatorName: 'Atty. Denise Montelibano',
    dateSubmitted: '2026-11-12',
    scores: {
      competence: 95,
      attendance: 98,
      initiative: 90,
      communication: 93,
      ethics: 96,
    },
    weightedScore: 94.45,
    transmutedGrade: '1.25 (Outstanding)',
    performanceFeedback: 'Completed full 400 hours ahead of schedule with zero audit discrepancies.',
    curriculumFeedback: 'CHMSU BSA graduates are well-prepared in ERP reconciliation and tax compliance.',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'N-1',
    title: 'Weekly OJT Log Submitted',
    detail: 'Arabelle C. Carpio submitted Week 10 DTR (38 hrs) awaiting verification.',
    time: '15 mins ago',
    unread: true,
  },
  {
    id: 'N-2',
    title: 'MOA Expiring Soon',
    detail: 'Panay-Negros Telecom Corp. MOA expires on Dec 31, 2026 (For Renewal).',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'N-3',
    title: 'At-Risk Hours Alert',
    detail: 'Mark Anthony Bautista is at 27% completion (148/540 hrs) — schedule adviser check-in.',
    time: 'Yesterday',
    unread: false,
  },
];

export const INITIAL_CONFIG = {
  academicYear: 'AY 2026–2027, 2nd Semester',
  programHours: {
    BSIS: 486,
    BSIT: 486,
    BSA: 400,
    BSIndTech: 540,
    BSCE: 486,
  },
  matchingWeights: {
    program: 45,
    skills: 40,
    location: 15,
  },
  mandatoryDocs: {
    resume: true,
    waiver: true,
    medical: true,
    endorsement: true,
    moa: true,
    acceptance: true,
  },
  notifications: {
    onLogSubmit: true,
    onMoaExpiring: true,
    onEvaluationSubmit: true,
  },
  atRiskThresholdPct: 40,
};

export function computeChecklistSummary(checklist, mandatoryDocs) {
  const activeKeys = DOC_CHECKLIST_ITEMS.filter((item) => mandatoryDocs?.[item.key] !== false).map(
    (item) => item.key
  );
  const total = activeKeys.length || DOC_CHECKLIST_ITEMS.length;
  const completed = activeKeys.filter((key) => Boolean(checklist?.[key])).length;
  return { completed, total, isComplete: completed === total };
}

export function computeMatchScore(student, partner, weights) {
  const w = weights || INITIAL_CONFIG.matchingWeights;
  const programMatch = partner.targetPrograms.includes(student.program) ? 1 : 0;

  const partnerSkills = partner.requiredSkills.map((s) => s.toLowerCase());
  const overlappingSkills = student.skills.filter((s) => partnerSkills.includes(s.toLowerCase()));
  const skillRatio =
    partner.requiredSkills.length > 0
      ? Math.min(1, overlappingSkills.length / Math.min(3, partner.requiredSkills.length))
      : 0;

  const locationMatch =
    partner.city.toLowerCase() === (student.preferredCity || '').toLowerCase() ||
    partner.campusPreference === student.campus
      ? 1
      : 0.4;

  const rawScore = Math.round(
    programMatch * w.program + skillRatio * w.skills + locationMatch * w.location
  );
  const moaPenalty = partner.moaStatus === 'Active MOA' ? 0 : 15;
  const score = Math.max(0, Math.min(100, rawScore - moaPenalty));

  return {
    score,
    programMatch: programMatch === 1,
    overlappingSkills,
    openSlots: Math.max(0, partner.totalSlots - partner.filledSlots),
  };
}

export function computeWeightedEvaluation(scores) {
  const total = EVALUATION_CRITERIA.reduce((acc, c) => {
    const val = Number(scores?.[c.key] ?? 0);
    return acc + (val * c.weight) / 100;
  }, 0);
  return Number(total.toFixed(2));
}

export function transmuteGrade(weightedScore) {
  if (weightedScore >= 96) return '1.00 (Excellent)';
  if (weightedScore >= 92) return '1.25 (Outstanding)';
  if (weightedScore >= 88) return '1.50 (Very Satisfactory)';
  if (weightedScore >= 84) return '1.75 (Satisfactory)';
  if (weightedScore >= 80) return '2.00 (Good)';
  if (weightedScore >= 75) return '2.50 (Fair / Passed)';
  return '3.00 (Needs Improvement)';
}
