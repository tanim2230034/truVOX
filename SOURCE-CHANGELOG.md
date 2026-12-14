# SOURCE-CHANGELOG.md — Simplification & Refactoring Summary

This document records the structural refactoring performed to transform the original `truVOX-Frontend` static prototype into the beginner-friendly HTML-first architecture in `D:\truVOX-Student-Friendly`, while preserving every visual element, route, role permission, and workflow.

---

## 1. Architecture Transformation Overview

| Aspect | Original (`truVOX-Frontend`) | Refactored (`truVOX-Student-Friendly`) |
|---|---|---|
| **Total Files** | 73 files | 54 files |
| **HTML Pages** | 45 `.html` pages (many mostly empty mount divs `#app`) | 45 `.html` pages containing full visible HTML markup (topbar, sidebar, headings, forms, labels, buttons, table headers, modals) |
| **CSS Files** | 5 CSS files (`tokens.css`, `base.css`, `components.css`, `layout.css`, `responsive.css`) | 2 CSS files (`css/style.css`, `css/responsive.css`) with zero visual changes |
| **JavaScript Files** | 19 JS modules (`app.js`, `components.js`, `data.js`, `storage.js`, `auth.js`, `permissions.js`, `navigation.js`, `i18n.js`, `sha256.js`, `sla.js`, `notifications.js`, `visits.js`, `complaints.js`, `cases.js`, `audit.js`, `ui-helpers.js`, plus page scripts) | 4 clean JS modules (`js/data.js`, `js/auth.js`, `js/features.js`, `js/app.js`) |
| **Static Server** | Designed for VS Code Live Server | Verified for standalone `py -m http.server 5500` (and equally compatible with Live Server) |

---

## 2. How HTML Was Put Back in Control

1. **Removed `document.body.innerHTML` / Page Shell Injection:**
   - Previously, `navigation.js` and `components.js` injected the public header, footer, workspace topbar, sidebar navigation links, and mobile backdrop dynamically via JS template strings.
   - Now, every HTML file explicitly contains its own `<header>`, `<aside class="tv-sidebar">`, and `<main class="tv-main-content">` markup with standard links (`./dashboard.html`, `./cases.html`, etc.).

2. **Moved Page Content Out of JS Strings:**
   - Previously, pages such as `pages/login.html`, `pages/citizen/dashboard.html`, `pages/police/case-detail.html`, and `pages/admin/users.html` mounted inside `<div id="app"></div>` rendered by JS template literals.
   - Now, every heading (`<h1>`, `<h2>`), description (`<p>`), form (`<label>`, `<input>`, `<select>`, `<button>`), table structure (`<table><thead>...`), tab strip, empty state, and modal dialog is written directly in the corresponding `.html` file.
   - JavaScript now only populates dynamic records (`<tbody>` rows, counts, timestamps, status stamps) and attaches event handlers.

3. **HTML-Preserving EN / বাংলা Switcher:**
   - Previously, `i18n.js` overwrote text using hardcoded English strings even if a student edited an HTML heading.
   - Now, `js/app.js` captures each element's original HTML text into `el.dataset.enOriginal` on page load before applying Bangla (`BN_DICTIONARY`) translations, ensuring manual edits in HTML files appear immediately in English mode without touching any JS file.

---

## 3. JavaScript Consolidation Map (19 Files → 4 Files)

- **`js/data.js`** (absorbs `data.js` + `storage.js` + audit/notification append helpers from `audit.js` & `notifications.js`):
  - Initial fictional demo state (`buildInitialDemoState`)
  - Safe `localStorage` load/save/update/reset (`getState`, `saveState`, `updateState`, `resetDemoData`)
  - Reference ID helpers (`TRV-CMP-...`, `TRV-CASE-...`, `TRV-FIR-...`, `TRV-CONF-...`)
- **`js/auth.js`** (absorbs `auth.js` + `permissions.js` + route path resolution from `navigation.js`):
  - Session persistence & credential login (`loginWithCredentials`, `registerCitizenAccount`, `logoutSession`)
  - RBAC permission checks (`hasRole`, `hasPermission`, `canAccessComplaint`, `canAccessCase`, `canReviewConfidential`, `requireAuthGuard`)
- **`js/features.js`** (absorbs `sha256.js` + `sla.js` + `complaints.js` + `cases.js` + `visits.js` + `notifications.js` + `audit.js` + `ui-helpers.js`):
  - Formatting, status stamps, reference pills, copy buttons, modal helpers, toasts
  - Native Web Crypto API `SHA-256` hashing & file verification comparison (`MATCH` / `MISMATCH`)
  - Complaint lifecycle, case lifecycle, timeline visibility separation (`CITIZEN_VISIBLE` vs `INTERNAL_ONLY`), internal notes separation, FIR entry/amendment, simulated GPS+OTP visit check-in, and SLA escalation engine
- **`js/app.js`** (absorbs `i18n.js` + `navigation.js` + `app.js` + all inline `<script type="module">` page bootstraps):
  - Language switcher (`EN` / `বাংলা`), workspace shell hydration (user name, unread badge, mobile drawer toggle, logout button), and clean `PAGE_SPECS` dispatcher matching `body[data-page]`.

---

## 4. CSS Consolidation Map (5 Files → 2 Files)

- **`css/style.css`**: Cleanly merges `tokens.css`, `base.css`, `components.css`, and `layout.css` in order, keeping exact hex colors, typography (`Inter`, `Manrope`, `JetBrains Mono`, `Noto Sans Bengali`), spacing, borders, radii, shadows, and elevation classes.
- **`css/responsive.css`**: Preserves all responsive breakpoints (`960px`, `860px`, `820px`, `640px`, `520px`) for mobile drawers, grids, metric strips, and landing/track layouts.

---

## 5. Preserved Protections & Limitations

All role boundaries, data separation rules, and honest prototype disclaimers remain identical to the reference version:
- Confidential reports remain invisible to standard Police Officers and System Administrators.
- `INTERNAL_ONLY` events and internal police notes never appear on citizen complaint detail or public tracking views.
- Existing `truvox_demo_state_v1` schema and `@truvox.demo` / `Demo@123` accounts remain 100% compatible.
