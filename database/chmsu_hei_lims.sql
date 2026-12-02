-- CHMSU Higher Education–Industry Linkage and Internship Management System (HEI-LIMS)
-- MySQL 8.4 Schema & Seed Script for Laragon (HeidiSQL / phpMyAdmin)

CREATE DATABASE IF NOT EXISTS chmsu_hei_lims
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE chmsu_hei_lims;

CREATE TABLE IF NOT EXISTS industry_partners (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  industry VARCHAR(120) NOT NULL,
  city VARCHAR(100) NOT NULL,
  contact_person VARCHAR(120) NOT NULL,
  contact_email VARCHAR(150) NOT NULL,
  moa_status ENUM('Active MOA', 'For Renewal', 'Pending Review') NOT NULL DEFAULT 'Active MOA',
  moa_expiry DATE NOT NULL,
  total_slots INT NOT NULL DEFAULT 1,
  filled_slots INT NOT NULL DEFAULT 0,
  target_programs JSON NOT NULL,
  required_skills JSON NOT NULL,
  campus_preference VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_interns (
  id VARCHAR(32) PRIMARY KEY,
  student_no VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  campus VARCHAR(100) NOT NULL,
  program VARCHAR(32) NOT NULL,
  year_level VARCHAR(32) NOT NULL DEFAULT '4th Year',
  email VARCHAR(150) NOT NULL,
  preferred_city VARCHAR(100) NOT NULL,
  skills JSON NOT NULL,
  checklist_json JSON NOT NULL,
  status ENUM(
    'Pending Documents',
    'Ready for Matching',
    'Endorsed',
    'Deployed / Ongoing',
    'Completed'
  ) NOT NULL DEFAULT 'Pending Documents',
  partner_id VARCHAR(32) NULL,
  hours_completed INT NOT NULL DEFAULT 0,
  required_hours INT NOT NULL DEFAULT 486,
  evaluation_status ENUM('Not Ready', 'Pending', 'Completed') NOT NULL DEFAULT 'Not Ready',
  faculty_adviser VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_student_partner FOREIGN KEY (partner_id) REFERENCES industry_partners(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS ojt_weekly_logs (
  id VARCHAR(32) PRIMARY KEY,
  student_id VARCHAR(32) NOT NULL,
  week_label VARCHAR(50) NOT NULL,
  date_range VARCHAR(80) NOT NULL,
  hours INT NOT NULL,
  tasks TEXT NOT NULL,
  supervisor_remarks TEXT,
  status ENUM('Pending Verification', 'Verified') NOT NULL DEFAULT 'Pending Verification',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_log_student FOREIGN KEY (student_id) REFERENCES student_interns(id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS ojt_evaluations (
  id VARCHAR(32) PRIMARY KEY,
  student_id VARCHAR(32) NOT NULL,
  partner_id VARCHAR(32) NULL,
  evaluator_name VARCHAR(150) NOT NULL,
  date_submitted DATE NOT NULL,
  scores_json JSON NOT NULL,
  weighted_score DECIMAL(5,2) NOT NULL,
  transmuted_grade VARCHAR(64) NOT NULL,
  performance_feedback TEXT,
  curriculum_feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_eval_student FOREIGN KEY (student_id) REFERENCES student_interns(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_partner FOREIGN KEY (partner_id) REFERENCES industry_partners(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS system_state_kv (
  state_key VARCHAR(64) PRIMARY KEY,
  state_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed Industry Partners
INSERT IGNORE INTO industry_partners (
  id, name, industry, city, contact_person, contact_email, moa_status, moa_expiry,
  total_slots, filled_slots, target_programs, required_skills, campus_preference
) VALUES
(
  'P-001', 'Negros Tech Solutions Inc.', 'Software & IT Services', 'Bacolod City',
  'Engr. Marco Villanueva', 'hr@negrostech.ph', 'Active MOA', '2028-06-30', 6, 2,
  '["BSIS","BSIT"]', '["React/Web Dev","Database Management","System Analysis","UI/UX"]',
  'Talisay (Main) Campus'
),
(
  'P-002', 'Bacolod Digital Innovation Hub', 'GovTech & Digital Transformation', 'Bacolod City',
  'Clarissa Mendoza', 'internships@bacoloddih.gov.ph', 'Active MOA', '2027-12-15', 5, 2,
  '["BSIS","BSIT","BSA"]', '["System Analysis","Data Analytics","Database Management","Technical Support"]',
  'Alijis Campus'
),
(
  'P-003', 'Sugarland Enterprise Systems', 'Agri-ERP & Supply Chain IT', 'Talisay City',
  'Rafael Gaston', 'careers@sugarlanderp.com', 'Active MOA', '2028-03-20', 4, 1,
  '["BSIS","BSA","BSIT"]', '["Database Management","System Analysis","ERP Support","Excel/Reporting"]',
  'Talisay (Main) Campus'
),
(
  'P-004', 'Panay-Negros Telecom Corp.', 'Telecommunications & Networking', 'Bacolod City',
  'Engr. Paolo Locsin', 'ojt@pntelecom.ph', 'For Renewal', '2026-12-31', 5, 1,
  '["BSIT","BSIndTech","BSCE"]', '["Network Admin","Technical Support","Hardware Troubleshooting","CAD/Site Ops"]',
  'Alijis Campus'
),
(
  'P-005', 'Visayas FinTech & BPO Services', 'Financial Technology & Accounting', 'Bacolod City',
  'Atty. Denise Montelibano', 'talent@visayasfintech.ph', 'Active MOA', '2028-09-01', 6, 1,
  '["BSA","BSIS"]', '["Financial Auditing","Excel/Reporting","Database Management","React/Web Dev"]',
  'Fortune Towne Campus'
),
(
  'P-006', 'Talisay Smart Agro-Industrial Corp.', 'Manufacturing & Civil Infrastructure', 'Talisay City',
  'Engr. Noel Lizares', 'training@talisayagro.ph', 'Pending Review', '2027-08-30', 4, 0,
  '["BSIndTech","BSCE"]', '["CAD/Site Ops","Safety Compliance","Preventive Maintenance","Hardware Troubleshooting"]',
  'Binalbagan Campus'
);

-- Seed Student Interns
INSERT IGNORE INTO student_interns (
  id, student_no, name, campus, program, year_level, email, preferred_city,
  skills, checklist_json, status, partner_id, hours_completed, required_hours,
  evaluation_status, faculty_adviser
) VALUES
(
  'S-2023-001', '2023-0142', 'Arabelle C. Carpio', 'Talisay (Main) Campus', 'BSIS', '4th Year',
  'accarpio.chmsu@gmail.com', 'Talisay City',
  '["System Analysis","Database Management","React/Web Dev","UI/UX"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":true,"moa":true,"acceptance":true}',
  'Deployed / Ongoing', 'P-001', 342, 486, 'Pending', 'Engr. Maria Elena Santos'
),
(
  'S-2023-002', '2023-0218', 'Joshua Miguel Tan', 'Talisay (Main) Campus', 'BSIS', '4th Year',
  'jmtan.chmsu@gmail.com', 'Bacolod City',
  '["React/Web Dev","Database Management","Technical Support"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":false,"moa":true,"acceptance":false}',
  'Ready for Matching', NULL, 0, 486, 'Not Ready', 'Engr. Maria Elena Santos'
),
(
  'S-2023-003', '2023-0305', 'Katrina Mae Lopez', 'Alijis Campus', 'BSIT', '4th Year',
  'kmlopez.chmsu@gmail.com', 'Bacolod City',
  '["Network Admin","Technical Support","Database Management"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":true,"moa":true,"acceptance":true}',
  'Deployed / Ongoing', 'P-002', 410, 486, 'Completed', 'Prof. Ramonito Cruz'
),
(
  'S-2023-004', '2023-0411', 'Christian Jay Reyes', 'Fortune Towne Campus', 'BSA', '4th Year',
  'cjreyes.chmsu@gmail.com', 'Bacolod City',
  '["Financial Auditing","Excel/Reporting","ERP Support"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":true,"moa":true,"acceptance":true}',
  'Completed', 'P-005', 400, 400, 'Completed', 'Prof. Lourdes Magbanua, CPA'
),
(
  'S-2023-005', '2023-0529', 'Angela Grace Dizon', 'Talisay (Main) Campus', 'BSIS', '4th Year',
  'agdizon.chmsu@gmail.com', 'Talisay City',
  '["System Analysis","Data Analytics","Excel/Reporting","Database Management"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":true,"moa":true,"acceptance":false}',
  'Endorsed', 'P-003', 0, 486, 'Not Ready', 'Engr. Maria Elena Santos'
),
(
  'S-2023-006', '2023-0614', 'Mark Anthony Bautista', 'Alijis Campus', 'BSIndTech', '4th Year',
  'mabautista.chmsu@gmail.com', 'Bacolod City',
  '["Hardware Troubleshooting","Preventive Maintenance","Safety Compliance"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":true,"moa":true,"acceptance":true}',
  'Deployed / Ongoing', 'P-004', 148, 540, 'Pending', 'Engr. Roberto Villanueva'
),
(
  'S-2023-007', '2023-0740', 'Camille Rose Flores', 'Binalbagan Campus', 'BSIT', '4th Year',
  'crflores.chmsu@gmail.com', 'Bacolod City',
  '["UI/UX","React/Web Dev","System Analysis"]',
  '{"resume":true,"waiver":false,"medical":true,"endorsement":false,"moa":false,"acceptance":false}',
  'Pending Documents', NULL, 0, 486, 'Not Ready', 'Prof. Ramonito Cruz'
),
(
  'S-2023-008', '2023-0855', 'Nathaniel Lim', 'Talisay (Main) Campus', 'BSCE', '4th Year',
  'nlim.chmsu@gmail.com', 'Talisay City',
  '["CAD/Site Ops","Safety Compliance","Project Scheduling"]',
  '{"resume":true,"waiver":true,"medical":true,"endorsement":false,"moa":false,"acceptance":false}',
  'Ready for Matching', NULL, 0, 486, 'Not Ready', 'Engr. Danilo Navarro'
);

-- Seed Weekly Logs
INSERT IGNORE INTO ojt_weekly_logs (
  id, student_id, week_label, date_range, hours, tasks, supervisor_remarks, status
) VALUES
(
  'L-101', 'S-2023-001', 'Week 9', 'Nov 09 – Nov 13, 2026', 40,
  'Implemented student-industry matching UI prototypes and normalized PostgreSQL/MySQL schema views.',
  'Strong systems analysis skills and timely deliverable turnover.', 'Verified'
),
(
  'L-102', 'S-2023-001', 'Week 10', 'Nov 16 – Nov 20, 2026', 38,
  'Conducted UAT walkthroughs for partner portal workflows and documented bug fixes.',
  'Awaiting supervisor sign-off.', 'Pending Verification'
),
(
  'L-103', 'S-2023-003', 'Week 11', 'Nov 16 – Nov 20, 2026', 40,
  'Configured campus VLAN monitoring dashboard and resolved helpdesk ticket backlog.',
  'Consistently exceeds daily ticket resolution SLA.', 'Verified'
),
(
  'L-104', 'S-2023-006', 'Week 4', 'Nov 16 – Nov 20, 2026', 32,
  'Assisted field engineers in preventive diagnostics for Bacolod substation equipment.',
  'Needs extra hours next week to stay on pace for 540-hr target.', 'Pending Verification'
);

-- Seed Evaluations
INSERT IGNORE INTO ojt_evaluations (
  id, student_id, partner_id, evaluator_name, date_submitted, scores_json,
  weighted_score, transmuted_grade, performance_feedback, curriculum_feedback
) VALUES
(
  'E-201', 'S-2023-003', 'P-002', 'Clarissa Mendoza (GovTech Lead)', '2026-11-18',
  '{"competence":94,"attendance":96,"initiative":92,"communication":90,"ethics":95}',
  93.65, '1.25 (Outstanding)',
  'Demonstrates solid network diagnostics and proactively documents SOPs for incoming interns.',
  'Recommend adding more hands-on cloud security & Linux containerization labs in BSIT 3rd year.'
),
(
  'E-202', 'S-2023-004', 'P-005', 'Atty. Denise Montelibano', '2026-11-12',
  '{"competence":95,"attendance":98,"initiative":90,"communication":93,"ethics":96}',
  94.45, '1.25 (Outstanding)',
  'Completed full 400 hours ahead of schedule with zero audit discrepancies.',
  'CHMSU BSA graduates are well-prepared in ERP reconciliation and tax compliance.'
);
