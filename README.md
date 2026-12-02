# CHMSU Higher Education–Industry Linkage and Internship Management System (HEI-LIMS)

A centralized, mobile-responsive internship and industry-linkage management portal designed for **Carlos Hilado Memorial State University (CHMSU)** across its four campuses (*Talisay Main, Alijis, Fortune Towne, and Binalbagan*).

## Features & Stakeholder Portals

The system provides **4 dedicated, non-overlapping role portals**:

1. **OJT Coordinator / Admin**
   - Industry partner & MOA registry (status tracking, expiration dates, slot capacities)
   - Student applications & automated **Smart Student–Industry Matching**
   - Printable official **CHMSU Endorsement Letters**
   - CSV bulk import/export for data migration, configurable program OJT hours, and printable CHMSU executive reports
2. **Student Intern**
   - Personal OJT dashboard & 486-hour progress tracker
   - Pre-deployment requirement checklist (*Resume/CV, Parent's Consent & Waiver, Medical Certificate*)
   - Recommended industry partner matches & endorsement letter viewer
   - Weekly DTR & accomplishment log submission
   - Final supervisor evaluation & transmuted grade view
3. **Faculty Supervisor**
   - Advisee pre-deployment checklist verification
   - Live progress monitoring & at-risk trainee alerts
   - Weekly accomplishment journal & industry grade review
4. **Industry Partner**
   - Acceptance & deployment of endorsed CHMSU interns (`Accept & Deploy`)
   - On-site DTR hour verification & approval
   - 5-criterion digital performance evaluation rubric with auto-transmuted grades and curriculum alignment feedback

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Lucide Icons (`web/`)
- **Backend:** Node.js, Express 4, `mysql2` (`server/`)
- **Database:** MySQL 8.4 (`database/chmsu_hei_lims.sql`) with automatic JSON fallback (`server/data/db.json`) when MySQL is offline

## Project Structure

```text
├── database/
│   └── chmsu_hei_lims.sql   # MySQL 8.4 schema & seed data
├── docs/
│   └── MIDTERM Final Output-HC (1).pdf
├── server/
│   ├── index.js             # Express REST API (/api/health, /api/state)
│   └── package.json
├── web/
│   ├── src/
│   │   ├── components/      # Role-based portal modules
│   │   ├── data/            # CHMSU seed data & scoring helpers
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
└── package.json
```

## Running Locally

1. **Install dependencies** (from the root folder):
   ```powershell
   npm install
   ```
2. **(Optional) Start MySQL in Laragon:**
   - Open Laragon and click **Start All** (port `3306`, user `root`, blank password).
   - You can also import `database/chmsu_hei_lims.sql` in HeidiSQL/phpMyAdmin.
3. **Start the Backend API (Terminal 1):**
   ```powershell
   cd server
   npm run dev
   ```
4. **Start the React Frontend (Terminal 2):**
   ```powershell
   cd web
   npm run dev
   ```
5. Open **http://localhost:5173/** in your browser.

## Demo Accounts (Password: `chmsu123`)

| Role | Email / Student ID | Password |
| :--- | :--- | :--- |
| **OJT Coordinator / Admin** | `coordinator@chmsu.edu.ph` *(or `admin@chmsu.edu.ph`)* | `chmsu123` |
| **Student Intern** | `accarpio.chmsu@gmail.com` *(or `2023-0142`)* | `chmsu123` |
| **Faculty Supervisor** | `faculty@chmsu.edu.ph` | `chmsu123` |
| **Industry Partner** | `hr@negrostech.ph` | `chmsu123` |
