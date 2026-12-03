export const CAMPUSES = [
  'Talisay (Main) Campus',
  'Alijis Campus',
  'Fortune Towne Campus',
  'Binalbagan Campus',
];

export const PROGRAMS = [
  { code: 'BSIS', name: 'BS in Information Systems', defaultHours: 600 },
  { code: 'BSIT', name: 'BS in Information Technology', defaultHours: 600 },
  { code: 'BSA', name: 'BS in Accountancy', defaultHours: 600 },
  { code: 'BSIndTech', name: 'BS in Industrial Technology', defaultHours: 600 },
  { code: 'BSCE', name: 'BS in Civil Engineering', defaultHours: 600 },
];

export const ROLES = [
  {
    id: 'instructor',
    label: 'OJT Instructor (Coordinator)',
    user: 'OJT Coordinator',
    office: 'CHMSU OJT Office',
    email: 'instructor@chmsu.edu.ph',
    password: 'chmsu123',
    summary:
      'Manage Host Training Establishments (HTEs) & MOAs, verify trainee pre- & post-OJT requirements, review trainee company choices & endorsement letters, monitor 600-hr progress, and generate CHMSU reports.',
  },
  {
    id: 'student',
    label: 'OJT Student (Trainee)',
    user: 'Arabelle C. Carpio',
    office: 'BSIS — Talisay (Main) Campus',
    email: 'accarpio.chmsu@gmail.com',
    password: 'chmsu123',
    summary:
      'Choose your OJT company (HTE), track pre- and post-OJT requirements, log weekly DTR hours toward 600 hours, and view your final evaluation.',
  },
  {
    id: 'hte',
    label: 'Host Training Establishment (HTE)',
    user: 'Negros Tech Solutions Inc.',
    office: 'M. Villanueva — HTE Training Supervisor',
    email: 'hte@negrostech.ph',
    password: 'chmsu123',
    summary:
      'Accept endorsed CHMSU trainees, verify and approve on-site DTR hours, and submit digital evaluation rubrics.',
  },
];

export const DOC_CHECKLIST_ITEMS = [
  { key: 'internshipAgreement', label: 'Internship Agreement' },
  { key: 'parentalConsent', label: 'Parental Consent' },
  { key: 'pledgeOfConduct', label: 'Pledge of Conduct' },
  { key: 'application', label: 'Application' },
  { key: 'enrollmentForm', label: 'Enrollment Form' },
  { key: 'moa', label: 'Memorandum of Agreement' },
  { key: 'trainingPlan', label: 'Training Plan' },
  { key: 'medicalCertificate', label: 'Medical Certificate' },
  { key: 'resume', label: 'Resume' },
  { key: 'endorsementLetter', label: 'Endorsement Letter' },
];

export const POST_CHECKLIST_ITEMS = [
  { key: 'certificateOfCompletion', label: 'Certificate of Completion' },
  { key: 'verifiedDtr', label: 'Verified Daily Time Record (DTR) & Weekly Report' },
  { key: 'hteEvaluation', label: 'HTE Performance Evaluation' },
  { key: 'narrativeReport', label: 'OJT Narrative Report / Portfolio' },
  { key: 'exitClearance', label: 'Trainee Feedback & Exit Clearance' },
];

export function createPreChecklist(fillValue = false) {
  return DOC_CHECKLIST_ITEMS.reduce((acc, item) => {
    acc[item.key] = fillValue;
    return acc;
  }, {});
}

export function createPostChecklist(fillValue = false) {
  return POST_CHECKLIST_ITEMS.reduce((acc, item) => {
    acc[item.key] = fillValue;
    return acc;
  }, {});
}

export function normalizePreChecklist(raw) {
  const base = createPreChecklist(false);
  if (!raw || typeof raw !== 'object') return base;
  // Support direct 10-key records and migrate legacy 6-key records seamlessly
  const hasNewKeys = DOC_CHECKLIST_ITEMS.some((item) => item.key in raw);
  if (hasNewKeys) {
    for (const item of DOC_CHECKLIST_ITEMS) {
      base[item.key] = Boolean(raw[item.key]);
    }
    return base;
  }
  const allLegacyComplete =
    raw.resume && raw.waiver && raw.medical && raw.endorsement && raw.moa && raw.acceptance;
  if (allLegacyComplete) return createPreChecklist(true);
  return {
    ...base,
    resume: Boolean(raw.resume),
    parentalConsent: Boolean(raw.waiver),
    medicalCertificate: Boolean(raw.medical),
    endorsementLetter: Boolean(raw.endorsement),
    moa: Boolean(raw.moa),
    application: Boolean(raw.resume),
  };
}

export function normalizePostChecklist(raw) {
  const base = createPostChecklist(false);
  if (!raw || typeof raw !== 'object') return base;
  for (const item of POST_CHECKLIST_ITEMS) {
    base[item.key] = Boolean(raw[item.key]);
  }
  return base;
}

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
    title: 'Application (Pre- & Post-OJT Requirements)',
    tab: 'students',
    manualPain: 'Students submit paper folders of 10 pre-deployment and post-OJT forms verified manually.',
    systemSolution: 'Digital 10-point Pre-Deployment & 5-point Post-OJT checklist tracking compliance before and after deployment.',
  },
  {
    step: 3,
    title: 'Placement (Company Selection & Endorsement)',
    tab: 'students',
    manualPain: 'Manual company requests and word-processed endorsement letters cause delays.',
    systemSolution: 'Trainees select or propose their OJT company + one-click printable CHMSU Endorsement Letter.',
  },
  {
    step: 4,
    title: 'Monitoring (600-Hour DTR & Weekly Logs)',
    tab: 'monitoring',
    manualPain: 'Paper DTRs and end-of-semester journals hide falling-behind interns until too late.',
    systemSolution: 'Live 600-hour progress bars with supervisor verification and at-risk intern alerts.',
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
    checklist: createPreChecklist(true),
    postChecklist: createPostChecklist(false),
    status: 'Deployed / Ongoing',
    partnerId: 'P-001',
    hoursCompleted: 342,
    requiredHours: 600,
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
      ...createPreChecklist(false),
      application: true,
      enrollmentForm: true,
      parentalConsent: true,
      medicalCertificate: true,
      resume: true,
      moa: true,
    },
    postChecklist: createPostChecklist(false),
    status: 'Ready for Matching',
    partnerId: null,
    hoursCompleted: 0,
    requiredHours: 600,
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
    checklist: createPreChecklist(true),
    postChecklist: {
      ...createPostChecklist(false),
      hteEvaluation: true,
    },
    status: 'Deployed / Ongoing',
    partnerId: 'P-002',
    hoursCompleted: 410,
    requiredHours: 600,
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
    checklist: createPreChecklist(true),
    postChecklist: createPostChecklist(true),
    status: 'Completed',
    partnerId: 'P-005',
    hoursCompleted: 600,
    requiredHours: 600,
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
      ...createPreChecklist(true),
      trainingPlan: false,
      internshipAgreement: false,
    },
    postChecklist: createPostChecklist(false),
    status: 'Endorsed',
    partnerId: 'P-003',
    hoursCompleted: 0,
    requiredHours: 600,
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
    checklist: createPreChecklist(true),
    postChecklist: createPostChecklist(false),
    status: 'Deployed / Ongoing',
    partnerId: 'P-004',
    hoursCompleted: 148,
    requiredHours: 600,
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
      ...createPreChecklist(false),
      resume: true,
      medicalCertificate: true,
    },
    postChecklist: createPostChecklist(false),
    status: 'Pending Documents',
    partnerId: null,
    hoursCompleted: 0,
    requiredHours: 600,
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
      ...createPreChecklist(false),
      application: true,
      enrollmentForm: true,
      parentalConsent: true,
      medicalCertificate: true,
      resume: true,
    },
    postChecklist: createPostChecklist(false),
    status: 'Ready for Matching',
    partnerId: null,
    hoursCompleted: 0,
    requiredHours: 600,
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
  // OJT Instructor (Coordinator) Notifications
  {
    id: 'N-INST-1',
    targetRole: 'instructor',
    targetTab: 'partners',
    title: 'MOA Expiring Soon',
    detail: 'Panay-Negros Telecom Corp. MOA expires on Dec 31, 2026 (For Renewal).',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'N-INST-2',
    targetRole: 'instructor',
    targetTab: 'monitoring',
    title: 'At-Risk Trainee Pace',
    detail: 'Mark Anthony Bautista is at 27% completion (148/540 hrs) — check in advised.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 'N-INST-3',
    targetRole: 'instructor',
    targetTab: 'students',
    title: 'Trainees Ready for HTE Matching',
    detail: '2 applicants have verified documents awaiting HTE matching.',
    time: '2 days ago',
    unread: false,
  },

  // OJT Student (Trainee) Notifications
  {
    id: 'N-STU-1',
    targetRole: 'student',
    studentId: 'S-2023-001',
    targetTab: 'monitoring',
    title: 'Week 9 DTR Approved (+40 hrs)',
    detail: 'Negros Tech Solutions Inc. verified your Week 9 log (342/600 hrs completed).',
    time: '1 day ago',
    unread: true,
  },
  {
    id: 'N-STU-2',
    targetRole: 'student',
    studentId: 'S-2023-001',
    targetTab: 'students',
    title: 'Pre-Deployment Checklist Verified',
    detail: 'All 6 OJT requirements are verified and your Endorsement Letter is available.',
    time: '1 week ago',
    unread: false,
  },

  // Host Training Establishment (HTE) Notifications
  {
    id: 'N-HTE-1',
    targetRole: 'hte',
    partnerId: 'P-001',
    targetTab: 'monitoring',
    title: 'Trainee DTR Awaiting Approval',
    detail: 'Arabelle C. Carpio submitted Week 10 DTR (38 hrs) for on-site verification.',
    time: '15 mins ago',
    unread: true,
  },
  {
    id: 'N-HTE-2',
    targetRole: 'hte',
    partnerId: 'P-001',
    targetTab: 'evaluations',
    title: 'Pending Trainee Evaluation',
    detail: 'Arabelle C. Carpio is at 70% completion; evaluation rubric is ready when hours finish.',
    time: '3 hours ago',
    unread: true,
  },
];

export const INITIAL_CONFIG = {
  academicYear: 'AY 2026–2027, 2nd Semester',
  programHours: {
    BSIS: 600,
    BSIT: 600,
    BSA: 600,
    BSIndTech: 600,
    BSCE: 600,
  },
  matchingWeights: {
    program: 45,
    skills: 40,
    location: 15,
  },
  mandatoryDocs: createPreChecklist(true),
  notifications: {
    onLogSubmit: true,
    onMoaExpiring: true,
    onEvaluationSubmit: true,
  },
  signatories: {
    preparedByName: 'CHMSU OJT Office',
    preparedByTitle: 'OJT Instructor / Coordinator',
    endorsedByName: 'CHMSU OJT Coordinator',
    endorsedByTitle: 'Office of On-the-Job Training • CHMSU',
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

export function computePostChecklistSummary(postChecklist) {
  const total = POST_CHECKLIST_ITEMS.length;
  const completed = POST_CHECKLIST_ITEMS.filter((item) => Boolean(postChecklist?.[item.key])).length;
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
