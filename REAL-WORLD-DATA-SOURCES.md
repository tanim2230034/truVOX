# REAL-WORLD-DATA-SOURCES.md — Bangladesh Police & Local Context Sources

**Verification Date:** 12 December 2026  
**Local Context Area:** Notun Bazar, Vatara, Pragati Sarani, Bashundhara Residential Area, Badda, Gulshan (Dhaka)

---

## 1. Official Dhaka Metropolitan Police (DMP) Reference Data

The station directory, administrative hierarchy, and public duty contact numbers integrated into **truVOX** (`js/data.js`, `pages/about.html`, `pages/senior-authority/stations.html`) are sourced from official DMP directory records:

- **Primary Official URLs:**
  - `https://dmp.gov.bd/contact-us/`
  - `https://dmp.gov.bd/find-your-local-police/`

### 1.1 Supervisory Hierarchy — Gulshan Division, DMP
Under Dhaka Metropolitan Police (DMP), local police stations are supervised by a Division headed by a **Deputy Commissioner of Police (DC)** — not a district Superintendent of Police (SP).

| Official Designation | Verified Public Contact | Email | Reported Current Officeholder & Source Note |
|---|---|---|---|
| **Deputy Commissioner (DC), Gulshan Division, DMP** | Mobile: `01320-041420`<br>Office Phone: `2222280072`<br>Fax: `2222287638` | `dcgulshan@dmp.gov.bd` | **Mohammad Ruhul Kabir Khan** (reported appointment in September 2026 via national press reports referencing DMP transfer orders, succeeding M. Tanvir Ahmed; police postings change periodically). |
| **ADC (Gulshan Zone), DMP** | Mobile: `01320-041421`<br>Phone: `9880211` | `adcgulshan@dmp.gov.bd` | Official zone contact from DMP directory (`dmp.gov.bd` / `portal.gov.bd`, verified 12 Dec 2026). Individual officer name not claimed without live posting order. |
| **ADC (Badda Zone), DMP** | Mobile: `01320-041423`<br>Phone: `9889400` | `adcbadda@dmp.gov.bd` | Official zone contact from DMP directory (verified 12 Dec 2026). Individual officer name not claimed without live posting order. |

### 1.2 Station Directory — Vatara Police Station & Neighboring Stations (Gulshan Division)

| Police Station | Verified Address / Jurisdiction Context | Official DMP Contacts (Verified 12 Dec 2026) | Reported OC Posting Note |
|---|---|---|---|
| **Vatara Police Station** (`DMP-VAT`) | Progoti Soroni, Gulshan Notun Bazar, Vatara, Dhaka, Bangladesh *(Context areas: Notun Bazar, Vatara, Bashundhara R/A, Pragati Sarani section)* | OC: `01320-041584`<br>Inspector (Investigation): `01320-041585`<br>Inspector (Operations): `01320-041586`<br>Duty Officer: `01320-041591`<br>Office Tel: `+88-02-9897438`<br>Email: `ocvatara@dmp.gov.bd` | DMP office order dated **24 March 2026** (reported via TBS News & Bangladeshi national dailies) appointed **Police Inspector Mohammad Mazharul Islam** as Officer in Charge, Vatara Thana (no subsequent OC transfer notice located up to 12 Dec 2026; subject to official DMP reshuffles). |
| **Badda Police Station** (`DMP-BDD`) | Badda / Pragati Sarani, Dhaka *(Neighboring Gulshan Division Thana)* | OC: `01320-041500`<br>Inspector (Investigation): `01320-041501`<br>Inspector (Operations): `01320-041502`<br>Duty Officer: `01320-041507` | Official desk numbers displayed; individual current OC/Inspector names omitted rather than invented. |
| **Gulshan Police Station** (`DMP-GUL`) | Gulshan, Dhaka *(Neighboring Gulshan Division Thana)* | OC: `01320-041472`<br>Inspector (Investigation): `01320-041473`<br>Inspector (Operations): `01320-041474`<br>Duty Officer: `01320-041479`<br>Email: `ocgulshan@dmp.gov.bd` | Official desk numbers displayed; individual current OC/Inspector names omitted rather than invented. |

---

## 2. Information Not Publicly Listed / Demonstration-Only Data

To avoid fabricating identities, non-public officer rosters, or private citizen records:

- **Fictional Supporting Police Officers:** Individual Sub-Inspectors used for interactive case investigation demos (`SI Tanvir Ahmed`, `SI Farhana Karim` under Vatara/Badda Inspector-Investigation desks) are explicitly labeled **`Demo Supporting Staff`** in `pages/senior-authority/officers.html` and `js/data.js`. They use official desk numbers as reference context, while login emails (`officer@truvox.demo`, `officer2@truvox.demo`) are fictional demo credentials.
- **Fictional Citizen Profiles:** Citizen accounts (`Nadia Rahman`, `Rafiqul Islam`), mobile numbers (`01711-000104`, `01711-000209`), and sample complaints/cases (`TRV-2026-000001..000004`) are 100% fictional university demonstration scenarios situated around Notun Bazar, Bashundhara R/A, Pragati Sarani, and Merul Badda.
- **Jurisdiction Disclaimer:** Official police station beat boundaries are determined strictly by DMP operational notifications. Citizen submission (`submit-complaint.html`) lets users select their verifying station among Vatara, Badda, and Gulshan rather than hardcoding automatic street-level jurisdiction boundaries.
- **Prototype Operational Notice:** `truVOX` is a client-side static university Software Engineering Lab project; it has zero live integration with Bangladesh Police servers, real GD books, real FIR registers, or live telecom SMS gateways.
