import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const JSON_DB_PATH = path.join(DATA_DIR, 'db.json');
const PORT = Number(process.env.PORT) || 3001;
const DB_NAME = 'chmsu_hei_lims';

const MYSQL_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  connectTimeout: 2000,
};

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

async function getMysqlConnection() {
  const conn = await mysql.createConnection(MYSQL_CONFIG);
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.changeUser({ database: DB_NAME });
  await ensureTables(conn);
  return conn;
}

async function ensureTables(conn) {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS industry_partners (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      industry VARCHAR(120) NOT NULL,
      city VARCHAR(100) NOT NULL,
      contact_person VARCHAR(120) NOT NULL,
      contact_email VARCHAR(150) NOT NULL,
      moa_status VARCHAR(32) NOT NULL,
      moa_expiry VARCHAR(32) NOT NULL,
      total_slots INT NOT NULL DEFAULT 1,
      filled_slots INT NOT NULL DEFAULT 0,
      target_programs JSON NOT NULL,
      required_skills JSON NOT NULL,
      campus_preference VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS student_interns (
      id VARCHAR(32) PRIMARY KEY,
      student_no VARCHAR(32) NOT NULL,
      name VARCHAR(150) NOT NULL,
      campus VARCHAR(100) NOT NULL,
      program VARCHAR(32) NOT NULL,
      year_level VARCHAR(32) NOT NULL DEFAULT '4th Year',
      email VARCHAR(150) NOT NULL,
      preferred_city VARCHAR(100) NOT NULL,
      skills JSON NOT NULL,
      checklist_json JSON NOT NULL,
      status VARCHAR(48) NOT NULL,
      partner_id VARCHAR(32) NULL,
      hours_completed INT NOT NULL DEFAULT 0,
      required_hours INT NOT NULL DEFAULT 486,
      evaluation_status VARCHAR(32) NOT NULL DEFAULT 'Not Ready',
      faculty_adviser VARCHAR(150) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS ojt_weekly_logs (
      id VARCHAR(32) PRIMARY KEY,
      student_id VARCHAR(32) NOT NULL,
      week_label VARCHAR(50) NOT NULL,
      date_range VARCHAR(80) NOT NULL,
      hours INT NOT NULL,
      tasks TEXT NOT NULL,
      supervisor_remarks TEXT,
      status VARCHAR(32) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS ojt_evaluations (
      id VARCHAR(32) PRIMARY KEY,
      student_id VARCHAR(32) NOT NULL,
      partner_id VARCHAR(32) NULL,
      evaluator_name VARCHAR(150) NOT NULL,
      date_submitted VARCHAR(32) NOT NULL,
      scores_json JSON NOT NULL,
      weighted_score DECIMAL(5,2) NOT NULL,
      transmuted_grade VARCHAR(64) NOT NULL,
      performance_feedback TEXT,
      curriculum_feedback TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS system_state_kv (
      state_key VARCHAR(64) PRIMARY KEY,
      state_json LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

async function syncRelationalTables(conn, state) {
  if (!state) return;

  if (Array.isArray(state.partners)) {
    for (const p of state.partners) {
      await conn.query(
        `INSERT INTO industry_partners
          (id, name, industry, city, contact_person, contact_email, moa_status, moa_expiry,
           total_slots, filled_slots, target_programs, required_skills, campus_preference)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name), industry = VALUES(industry), city = VALUES(city),
           contact_person = VALUES(contact_person), contact_email = VALUES(contact_email),
           moa_status = VALUES(moa_status), moa_expiry = VALUES(moa_expiry),
           total_slots = VALUES(total_slots), filled_slots = VALUES(filled_slots),
           target_programs = VALUES(target_programs), required_skills = VALUES(required_skills),
           campus_preference = VALUES(campus_preference)`,
        [
          p.id,
          p.name,
          p.industry,
          p.city,
          p.contactPerson,
          p.contactEmail,
          p.moaStatus,
          p.moaExpiry,
          p.totalSlots,
          p.filledSlots,
          JSON.stringify(p.targetPrograms || []),
          JSON.stringify(p.requiredSkills || []),
          p.campusPreference,
        ]
      );
    }
  }

  if (Array.isArray(state.students)) {
    for (const s of state.students) {
      await conn.query(
        `INSERT INTO student_interns
          (id, student_no, name, campus, program, year_level, email, preferred_city,
           skills, checklist_json, status, partner_id, hours_completed, required_hours,
           evaluation_status, faculty_adviser)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           student_no = VALUES(student_no), name = VALUES(name), campus = VALUES(campus),
           program = VALUES(program), year_level = VALUES(year_level), email = VALUES(email),
           preferred_city = VALUES(preferred_city), skills = VALUES(skills),
           checklist_json = VALUES(checklist_json), status = VALUES(status),
           partner_id = VALUES(partner_id), hours_completed = VALUES(hours_completed),
           required_hours = VALUES(required_hours), evaluation_status = VALUES(evaluation_status),
           faculty_adviser = VALUES(faculty_adviser)`,
        [
          s.id,
          s.studentNo,
          s.name,
          s.campus,
          s.program,
          s.yearLevel || '4th Year',
          s.email || '',
          s.preferredCity || '',
          JSON.stringify(s.skills || []),
          JSON.stringify(s.checklist || {}),
          s.status,
          s.partnerId || null,
          s.hoursCompleted || 0,
          s.requiredHours || 486,
          s.evaluationStatus || 'Not Ready',
          s.facultyAdviser || '',
        ]
      );
    }
  }

  if (Array.isArray(state.logs)) {
    for (const l of state.logs) {
      await conn.query(
        `INSERT INTO ojt_weekly_logs
          (id, student_id, week_label, date_range, hours, tasks, supervisor_remarks, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           week_label = VALUES(week_label), date_range = VALUES(date_range),
           hours = VALUES(hours), tasks = VALUES(tasks),
           supervisor_remarks = VALUES(supervisor_remarks), status = VALUES(status)`,
        [
          l.id,
          l.studentId,
          l.weekLabel,
          l.dateRange,
          l.hours,
          l.tasks,
          l.supervisorRemarks || '',
          l.status,
        ]
      );
    }
  }

  if (Array.isArray(state.evaluations)) {
    for (const ev of state.evaluations) {
      await conn.query(
        `INSERT INTO ojt_evaluations
          (id, student_id, partner_id, evaluator_name, date_submitted, scores_json,
           weighted_score, transmuted_grade, performance_feedback, curriculum_feedback)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           evaluator_name = VALUES(evaluator_name), scores_json = VALUES(scores_json),
           weighted_score = VALUES(weighted_score), transmuted_grade = VALUES(transmuted_grade),
           performance_feedback = VALUES(performance_feedback),
           curriculum_feedback = VALUES(curriculum_feedback)`,
        [
          ev.id,
          ev.studentId,
          ev.partnerId || null,
          ev.evaluatorName,
          ev.dateSubmitted,
          JSON.stringify(ev.scores || {}),
          ev.weightedScore,
          ev.transmutedGrade,
          ev.performanceFeedback || '',
          ev.curriculumFeedback || '',
        ]
      );
    }
  }
}

async function readJsonFallback() {
  try {
    const content = await fs.readFile(JSON_DB_PATH, 'utf8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

async function writeJsonFallback(state) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(JSON_DB_PATH, JSON.stringify(state, null, 2), 'utf8');
}

app.get('/api/health', async (_req, res) => {
  let conn;
  try {
    conn = await getMysqlConnection();
    res.json({ ok: true, storage: 'mysql', database: DB_NAME });
  } catch {
    res.json({ ok: true, storage: 'json-file', database: DB_NAME });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
});

app.get('/api/state', async (_req, res) => {
  let conn;
  try {
    conn = await getMysqlConnection();
    const [rows] = await conn.query(
      'SELECT state_json FROM system_state_kv WHERE state_key = ? LIMIT 1',
      ['app_state']
    );
    const saved = rows.length > 0 ? JSON.parse(rows[0].state_json) : null;
    res.json({ ok: true, storage: 'mysql', state: saved });
  } catch {
    const saved = await readJsonFallback();
    res.json({ ok: true, storage: 'json-file', state: saved });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
});

app.post('/api/state', async (req, res) => {
  const payload = req.body?.state ?? req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ ok: false, error: 'Invalid state payload' });
  }

  let conn;
  try {
    conn = await getMysqlConnection();
    await conn.query(
      `INSERT INTO system_state_kv (state_key, state_json)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE state_json = VALUES(state_json)`,
      ['app_state', JSON.stringify(payload)]
    );
    await syncRelationalTables(conn, payload);
    return res.json({ ok: true, storage: 'mysql' });
  } catch {
    await writeJsonFallback(payload);
    return res.json({ ok: true, storage: 'json-file' });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`CHMSU HEI-LIMS API listening on http://127.0.0.1:${PORT}`);
});
