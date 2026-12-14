# truVOX — HTML-First Student-Friendly Frontend Prototype

**Official Tagline:** *Every Voice Deserves Accountability.*  
**Subtitle:** Digital Police GD, FIR & Investigation Accountability System (University Prototype)

---

## What is this version?

This project is an **HTML-first, beginner-friendly refactoring** of the truVOX static frontend prototype. It preserves the exact visual design, colors, typography, 45 routes, 5 role-based workspaces, workflows, and English/Bangla switcher of the original prototype while making every HTML page directly readable and editable without hunting through JavaScript template generators.

- **Pure Static Web Standards:** HTML5, CSS3, and Vanilla ES6+ JavaScript modules.
- **No Frameworks or Build Tools:** No React, TypeScript, Vite, Node.js, or database setup needed.
- **HTML Controls Visible Content:** Headings, labels, buttons, sidebar links, table headers, and modals live directly in each `.html` file.
- **Simplified Assets:** 2 CSS files (`css/style.css`, `css/responsive.css`) and 4 JavaScript files (`js/data.js`, `js/auth.js`, `js/features.js`, `js/app.js`).

> **Prototype Disclaimer:** This is a university Software Engineering Lab demonstration prototype, not an official Bangladesh Police system. No real police authentication, real GD submission, real FIR registration, or backend verification is performed.

---

## How to Run (PowerShell + Python HTTP Server)

ES6 JavaScript modules (`<script type="module">`) must be served over HTTP rather than opened directly via `file://`. Python's built-in HTTP server runs the project cleanly without any extensions or Node dependencies.

1. Open **PowerShell** (or Windows Terminal).
2. Run:

```powershell
cd "D:\truVOX-Student-Friendly"
py -m http.server 5500
```

3. Open your browser and visit:

```text
http://localhost:5500
```

To stop the server later, press `Ctrl + C` in PowerShell.

---

## Fictional Demo Accounts

On the Login page (`pages/login.html`), click any quick-fill role pill to populate the credentials automatically, or enter them manually:

| Role | Email | Password | Home Workspace |
|---|---|---|---|
| **Citizen** | `citizen@truvox.demo` | `Demo@123` | `pages/citizen/dashboard.html` |
| **Police Officer (IO)** | `officer@truvox.demo` | `Demo@123` | `pages/police/dashboard.html` |
| **Officer in Charge (OC)** | `oc@truvox.demo` | `Demo@123` | `pages/oc/dashboard.html` |
| **Senior Authority — DC, Gulshan Division (DMP)** | `sp@truvox.demo` | `Demo@123` | `pages/senior-authority/dashboard.html` |
| **System Administrator** | `admin@truvox.demo` | `Demo@123` | `pages/admin/dashboard.html` |

---

## Folder Structure

```text
truVOX-Student-Friendly/
├── index.html                  # Public landing page
├── README.md                   # Project overview & launch guide
├── STUDENT-GUIDE-BN.md         # Beginner-friendly Bengali editing guide
├── TRUVOX-CORE-MODULES-BOOK-BN.md # Complete Bengali handbook on core JS modules
├── SOURCE-CHANGELOG.md         # Architecture refactoring summary
├── QUALITY-AUDIT.md            # Multi-pass audit ledger & root-cause fixes
├── REAL-WORLD-DATA-SOURCES.md  # Official DMP Vatara & Gulshan Division sources
├── FEATURE-VALIDATION.md       # End-to-end feature test & verification results
├── css/
│   ├── style.css               # Design tokens, typography, layout, components
│   └── responsive.css          # Tablet & mobile breakpoints
├── js/
│   ├── data.js                 # Initial fictional demo seed & localStorage helpers
│   ├── auth.js                 # Demo login, registration, logout, RBAC route guards
│   ├── features.js             # Complaints, cases, Web Crypto SHA-256, SLA, visits, notifications
│   └── app.js                  # Language switcher (EN/বাংলা) & page event bindings
├── assets/
│   └── logos/truvox-mark.svg   # Geometric truVOX brand mark
└── pages/
    ├── about.html              # How truVOX works & legal distinctions
    ├── track.html              # Public reference tracker (sanitized view)
    ├── login.html              # Demo sign-in page with quick-fill pills
    ├── register.html           # Citizen demo registration
    ├── access-denied.html      # Role guard redirect notice
    ├── notifications.html      # Shared notifications center (OC / Division DC / Admin)
    ├── citizen/                # 7 Citizen portal HTML pages
    ├── police/                 # 8 Police Officer workspace HTML pages
    ├── oc/                     # 8 Officer in Charge workspace HTML pages
    ├── senior-authority/       # 8 Senior Authority oversight HTML pages
    └── admin/                  # 7 System Administrator HTML pages
```

---

## Manual Editing Cheat Sheet

| What You Want to Change | File to Edit |
|---|---|
| Landing page headline / cards | `index.html` |
| Login heading, labels, or button text | `pages/login.html` |
| Citizen registration labels | `pages/register.html` |
| Citizen / Police / OC / Division DC / Admin headings | Corresponding `.html` file inside `pages/<role>/` |
| Colors, fonts, shadows, or spacing | `css/style.css` (`:root` variables at the top) |
| Mobile / tablet layout rules | `css/responsive.css` |
| Login rules or role home paths | `js/auth.js` |
| Complaints, cases, SHA-256, or SLA logic | `js/features.js` |
| Initial fictional complaints, stations, or accounts | `js/data.js` |

*(For a step-by-step tutorial in Bengali, see `STUDENT-GUIDE-BN.md`.)*

---

## Browser Persistence & Resetting Demo Data

- Complaints, cases, timelines, SHA-256 evidence metadata, notifications, and demo settings persist in `localStorage` under `truvox_demo_state_v1`.
- Your current sign-in session is stored in `sessionStorage` / `localStorage`.
- To restore the original fictional seed data at any time:
  1. Sign in as **System Administrator** (`admin@truvox.demo` / `Demo@123`).
  2. Click **Reset Demo Data** on the Admin Dashboard (`pages/admin/dashboard.html`) or System Settings (`pages/admin/settings.html`).

---

## Prototype Limitations & Important Distinctions

- **Citizen Submission ≠ Official GD/FIR:** A citizen complaint or GD-related request does not register an FIR. FIR creation (`pages/police/case-detail.html` → FIR Records tab) is strictly an authorized officer workflow in this demo.
- **Evidence SHA-256:** Uses native `crypto.subtle.digest('SHA-256', ...)` locally in your browser. Matching SHA-256 hashes prove identical file bytes, not legal authenticity or tamper-proof vault custody. Large raw files are never stored inside `localStorage`.
- **Simulated Visits (GPS + OTP):** Browser geolocation and demo OTP verification are prototype simulations; GPS coordinates alone do not prove physical presence.
- **Confidentiality ≠ Anonymity:** Confidential reports restrict visibility away from normal officer/admin queues and log every access event, but do not claim reporter anonymity.
- **SLA Deadlines:** Target durations and escalation alerts are configurable demonstration rules, not statutory police deadlines.
