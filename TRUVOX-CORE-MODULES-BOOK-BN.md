# truVOX কোর মডিউল পরিচিতি ও কার্যপ্রণালী বই (বাংলা)

**প্রজেক্টের নাম:** truVOX — Digital Police GD, FIR & Investigation Accountability System  
**ট্যাগলাইন:** *Every Voice Deserves Accountability.*  
**বইয়ের উদ্দেশ্য:** এই বইটিতে **truVOX** প্রজেক্টের শুধুমাত্র **কোর মডিউলগুলো (Core Modules)** ভেতর থেকে কীভাবে কাজ করে তা অধ্যায় আকারে সহজ বাংলায় ও প্রকৃত ফাংশনের নামসহ সম্পূর্ণভাবে ব্যাখ্যা করা হয়েছে—যাতে ল্যাব উপস্থাপনা (Viva), কোড বোঝা, কিংবা ফিচার আপডেট করা একদম পরিষ্কার হয়ে যায়।

---

## ভূমিকা: সম্পূর্ণ সিস্টেমের আর্কিটেকচার একনজরে

প্রজেক্টটি **HTML-First Static Architecture**-এ তৈরি। এখানে ৪৫টি `.html` পেজ দৃশ্যমান কাঠামো ধরে রাখে, ২টি `.css` ফাইল (`style.css`, `responsive.css`) ডিজাইন নিয়ন্ত্রণ করে, এবং মাত্র **৪টি কোর JavaScript মডিউল** পুরো অ্যাপ্লিকেশনের যুক্তি, নিরাপত্তা, ডেটা এবং ইন্টারঅ্যাক্টিভিটি পরিচালনা করে:

```text
[ ব্যবহারকারীর HTML পেজ (<body data-page="...">) ]
                         │
                         ▼
   [ js/app.js ] ── পেজ চালু হলে রুট মেলায় (PAGE_SPECS), ভাষা (EN/বাংলা) ও ইভেন্ট যুক্ত করে
         │
         ├──► [ js/auth.js ]     ── সেশন যাচাই, লগইন, নিবন্ধন ও রোল/রেকর্ড পারমিশন
         │
         └──► [ js/features.js ] ── অভিযোগ, জিডি, কেস, এফআইআর, SHA-256, SLA, ভিজিট, বিজ্ঞপ্তি
                   │
                   ▼
             [ js/data.js ]      ── localStorage ('truvox_demo_state_v1') পড়া, লেখা ও রিসেট
```

---

## অধ্যায় ১: ডেটা লেয়ার ও পার্সিস্টেন্স মডিউল (`js/data.js`)

যেহেতু প্রজেক্টে কোনো ব্যাকএন্ড সার্ভার বা PostgreSQL ডেটাবেজ নেই, তাই `js/data.js` ব্রাউজারের ভেতরেই একটি সম্পূর্ণ ডেটাবেজের ভূমিকা পালন করে।

### ১.১ `localStorage` কী এবং সিড ডেটা (`buildInitialDemoState`)
- মূল ডেটা স্টোরেজ কী হলো: `STORAGE_KEY = 'truvox_demo_state_v1'`।
- প্রথমবার ওয়েবসাইট খুললে `getState()` দেখে `localStorage`-এ বৈধ ডেটা আছে কি না। না থাকলে (অথবা পুরোনো `version < 2` হলে) `buildInitialDemoState()` কল করে প্রাথমিক ডেটাসেট তৈরি করে এবং `saveState()` দিয়ে ব্রাউজারে সেভ করে।
- **`buildInitialDemoState()`-এর ভেতরে ১৮টি মূল কালেকশন থাকে:**
  1. `permissions` (১৯টি পারমিশন কী, যেমন `complaint:submit`, `gd:manage`, `fir:manage`, `confidential:review`)
  2. `roles` (৫টি রোল: `CITIZEN`, `POLICE_OFFICER`, `OC`, `SENIOR_AUTHORITY`, `SYSTEM_ADMIN`)
  3. `stations` (বাস্তব DMP গুলশান বিভাগের **ভাটারা থানা**, **বাড্ডা থানা**, এবং **গুলশান থানা**—যাচাইকৃত সরকারি ফোন ও ইমেইলসহ)
  4. `users` (ডেমো নাগরিক, সহায়ক তদন্ত কর্মকর্তা, এবং যাচাইকৃত পাবলিক পোস্টের তথ্যসহ OC ও DC গুলশান বিভাগ)
  5. `slaConfigs` (কনফিগারযোগ্য ডেমো SLA সময়সীমার নিয়ম)
  6. `cases`, `complaints`, `gdRecords`, `firRecords`
  7. `evidence`, `events`, `internalNotes`, `visits`
  8. `escalationAlerts`, `confidentialReports`, `notifications`, `auditLogs`, `systemSettings`

### ১.২ ডেটা পড়া, আপডেট ও রিসেট কীভাবে কাজ করে
- **`getState()`:** `JSON.parse()` দিয়ে নিরাপদে ডেটা পড়ে। কোনো কারণে `localStorage` নষ্ট বা খালি থাকলে ক্র্যাশ না করে `buildInitialDemoState()` দিয়ে পুনরায় ডেটা তৈরি করে।
- **`updateState(mutator)`:** কোনো পরিবর্তন করতে হলে সরাসরি ডেটা এডিট না করে `updateState((state) => { ... })` ব্যবহার করা হয়। এটি বর্তমান `state` পড়ে, মিউটেটর ফাংশন চালায় এবং সাথে সাথে `saveState(state)` দিয়ে `localStorage`-এ স্থায়ী করে। ফলে ব্যবহারকারী নতুন অভিযোগ জমা দিলে বা স্ট্যাটাস বদলালে **পেজ রিলোড করলেও তা হারিয়ে যায় না**।
- **`resetDemoData()`:** অ্যাডমিন ড্যাশবোর্ড বা সেটিংস থেকে **Reset Demo Data** চাপলে `buildInitialDemoState()` পুনরায় চালু করে পুরো ডেমো পরিবেশ আগের অবস্থায় ফিরিয়ে আনে।

### ১.৩ রেফারেন্স আইডি, অডিট লগ ও বিজ্ঞপ্তি তৈরি
- **`nextFormattedReference(prefix, existingRefs)`:** প্রতিটি রেকর্ড আলাদা প্রিফিক্স ও ক্রমিক নম্বর পায়, যেমন:
  - নাগরিক অভিযোগ: `TRV-2026-000001`
  - আলাদা জিডি এন্ট্রি: `TRV-GD-2026-000001`
  - তদন্ত কেস: `TRV-CASE-2026-000001`
  - আলাদা এফআইআর এন্ট্রি: `TRV-FIR-2026-000001`
  - ডিজিটাল প্রমাণ: `TRV-EVD-2026-000001`
  - মাঠ পরিদর্শন: `TRV-VST-2026-000001`
  - গোপন প্রতিবেদন: `TRV-CONF-2026-000001`
- **`appendAudit(state, {...})`:** সিস্টেমে যেকোনো গুরুত্বপূর্ণ কাজ হলে (লগইন, অভিযোগ দাখিল, স্ট্যাটাস বদল, হ্যাশ যাচাই, গোপন প্রতিবেদন দেখা) স্বয়ংক্রিয়ভাবে সময়, অভিনেতা (`actor`), রোল ও রেফারেন্সসহ `auditLogs`-এ রেকর্ড যোগ করে।
- **`pushNotification(state, {...})`:** নির্দিষ্ট ইউজার আইডির (`recipientId`) ইনবক্সে অপঠিত (`isRead: false`) বিজ্ঞপ্তি পাঠায়।

---

## অধ্যায় ২: প্রমাণীকরণ, সেশন ও রোল-ভিত্তিক প্রবেশাধিকার (`js/auth.js`)

এই মডিউলটি ঠিক করে **কে সিস্টেমে ঢুকতে পারবে** এবং **কোন ইউজার কোন পেজ বা রেকর্ড দেখতে পারবে**।

### ২.১ লগইন, নিবন্ধন ও সেশন (`truvox_session_v1`)
- **`loginWithCredentials(email, password)`:**
  1. ইউজারের দেওয়া ইমেইল ছোট হাতের অক্ষরে রূপান্তর করে (এবং প্রয়োজনে `EMAIL_ALIASES` দিয়ে পুরোনো `.local` বা `dcgulshan@truvox.demo` ঠিকানা ম্যাপিং করে)।
  2. `getState().users`-এ ইমেইল খোঁজে, পাসওয়ার্ড মেলায় এবং অ্যাকাউন্ট সক্রিয় (`isActive === true`) কিনা দেখে।
  3. সফল হলে `setSessionUser(user.id)` কল করে `truvox_session_v1` কী-তে `{ userId, signedInAt }` সেভ করে এবং অডিট লগে `USER_LOGIN_DEMO` যোগ করে।
- **`registerCitizenAccount({...})`:** নতুন নাগরিক অ্যাকাউন্ট তৈরি করার আগে একই ইমেইল বা মোবাইল আগে থেকে আছে কি না যাচাই করে, তারপর `CITIZEN` রোলসহ ইউজার সেভ করে স্বয়ংক্রিয়ভাবে লগইন করিয়ে দেয়।
- **`getSessionUser()`:** বর্তমানে লগইন থাকা ইউজারের শুধু আইডি নয়—তার থানা (`station`) এবং তার রোলের সমস্ত পারমিশন (`permissions` অ্যারে) একত্রিত করে ফেরত দেয়।
- **`logoutSession()`:** `USER_LOGOUT_DEMO` অডিট করে `clearSession()` দিয়ে `truvox_session_v1` মুছে ফেলে।

### ২.২ দুই স্তরের নিরাপত্তা নিয়ন্ত্রণ (Page Guard ও Record Guard)

1. **পেজ-লেভেল গার্ড — `requireAuthGuard(allowedRoles)`:**
   - প্রতিটি প্রোটেক্টেড HTML পেজ লোড হওয়ার সাথে সাথে `app.js` এটি চালায়।
   - সেশন না থাকলে সরাসরি `pages/login.html`-এ পাঠায়।
   - ইউজারের রোল (`hasRole`) ওই পেজের অনুমোদিত রোলের তালিকায় না থাকলে (`সিস্টেম অ্যাডমিন` বা `নাগরিক` অন্য রোলের URL-এ সরাসরি ঢুকতে চাইলে) সাথে সাথে `pages/access-denied.html`-এ রিডাইরেক্ট করে।

2. **রেকর্ড-লেভেল পারমিশন (শুধু সাইডবার লুকানো নয়):**
   - **`canAccessComplaint(user, complaint, state)`:**
     - `SYSTEM_ADMIN` কখনোই নাগরিক অভিযোগের ভেতরের বিবরণ দেখতে পারেন না (`false`)।
     - `CITIZEN` শুধু নিজের দাখিল করা (`complaint.citizenId === user.id`) অভিযোগ দেখেন।
     - `OC` শুধু নিজের থানার (`complaint.stationId === user.stationId`) অভিযোগ দেখেন।
     - `POLICE_OFFICER` দেখেন নিজের অ্যাসাইন করা অভিযোগ, নিজের অ্যাসাইন করা কেসের সাথে যুক্ত অভিযোগ, অথবা নিজের থানার এখনো অ্যাসাইন-না-হওয়া ইনটেক কিউ-এর অভিযোগ। অন্য অফিসারের অ্যাসাইন করা অভিযোগ তিনি দেখতে পান না।
     - `SENIOR_AUTHORITY` (DC, গুলশান বিভাগ) বিভাগের সব থানার অভিযোগ তদারকি করতে পারেন।
   - **`canAccessCase(user, caseRecord, state)`:**
     - `POLICE_OFFICER` **শুধুমাত্র নিজের অ্যাসাইন করা (`assignedOfficerId === user.id`) বা তত্ত্বাবধানকৃত কেসই** দেখতে পান—থানার সব কেসে তার অবারিত অ্যাক্সেস থাকে না (এটি বাড্ডা থানার `officer2` দিয়ে ভাটারার `case-1` খোলার চেষ্টা করলে ব্লক হয়)।
     - `OC` নিজের থানার সব কেস দেখতে পারেন; `SENIOR_AUTHORITY` বিভাগের সব কেস দেখেন; `CITIZEN` শুধু নিজের অভিযোগের সাথে যুক্ত কেসের অনুমোদিত অংশ দেখেন।
   - **`canReviewConfidential(user)`:**
     - গোপনীয় প্রতিবেদন (`confidentialReports`) শুধুমাত্র `SENIOR_AUTHORITY` বা স্পষ্ট `confidential:review` পারমিশনপ্রাপ্ত তদারককারী দেখতে পারেন। সাধারণ `POLICE_OFFICER` ও `SYSTEM_ADMIN` সম্পূর্ণ ব্লক থাকেন।

> **গুরুত্বপূর্ণ সীমাবদ্ধতা:** ফ্রন্টএন্ড JavaScript ও `localStorage` দিয়ে তৈরি প্রোটোটাইপ হওয়ায় এই পারমিশন ডেমো হিসেবে কাজ করে; বাস্তব প্রোডাকশনে এগুলো অবশ্যই সার্ভার-সাইড (Backend + Encrypted DB) দিয়ে সুরক্ষিত হতে হবে।

---

## অধ্যায় ৩: অভিযোগ, জিডি, কেস ও এফআইআর মডিউল (`js/features.js`)

এই অংশটি প্রজেক্টের মূল কর্মপ্রবাহ (Workflow Engine)। বাংলাদেশের পুলিশি প্রক্রিয়ার সাথে মিল রেখে এখানে ৪টি বিষয়কে স্পষ্টভাবে আলাদা রাখা হয়েছে:

| ধরন | কে তৈরি করে | রেফারেন্স ফরম্যাট | অর্থ |
|---|---|---|---|
| নাগরিক অভিযোগ / জিডি আবেদন | নাগরিক | `TRV-2026-xxxxxx` | নাগরিকের প্রাথমিক আবেদন; এটি কোনো সরকারি জিডি বা এফআইআর নয় |
| অনুমোদিত জিডি এন্ট্রি | পুলিশ অফিসার / ওসি | `TRV-GD-2026-xxxxxx` | `recordGdEntry()` দিয়ে থানায় পৃথকভাবে নথিভুক্ত সাধারণ ডায়েরি |
| তদন্ত কেস | পুলিশ অফিসার / ওসি | `TRV-CASE-2026-xxxxxx` | আনুষ্ঠানিক তদন্ত, SLA মনিটরিং ও ভিজিটের মূল ফাইল |
| অনুমোদিত এফআইআর এন্ট্রি | পুলিশ অফিসার / ওসি | `TRV-FIR-2026-xxxxxx` | `createFirRecord()` দিয়ে কেসের ভেতরে পৃথকভাবে রেকর্ডকৃত FIR নথি |

### ৩.১ ধাপে ধাপে কর্মপ্রবাহ
1. **অভিযোগ দাখিল (`createCitizenComplaint`):** নাগরিক `submit-complaint.html`-এ ৪ ধাপের ফর্ম পূরণ করলে এটি অভিযোগ সংরক্ষণ করে, `SUBMITTED` স্ট্যাটাস দেয়, নাগরিক ও সংশ্লিষ্ট থানার অফিসার/ওসি-কে বিজ্ঞপ্তি পাঠায় এবং সংযুক্ত ফাইলগুলোর SHA-256 হ্যাশ সেভ করে।
2. **পর্যালোচনা ও স্ট্যাটাস ট্রানজিশন সুরক্ষা (`reviewComplaint`):**
   - মডিউলে `ALLOWED_COMPLAINT_TRANSITIONS` এবং `ALLOWED_CASE_TRANSITIONS` ম্যাপ বসানো আছে।
   - যেমন: `SUBMITTED` থেকে `UNDER_REVIEW`, `ADDITIONAL_INFORMATION_REQUIRED`, `ACCEPTED_FOR_PROCESSING` বা `REJECTED`-এ যাওয়া যাবে। কিন্তু একবার `REJECTED` বা `CLOSED` হয়ে গেলে তা থেকে আবার `ACCEPTED_FOR_PROCESSING` হওয়া বা `createCaseFromComplaint()` দিয়ে কেস খোলা **সম্ভব নয়**—ফাংশন সাথে সাথে এরর ছুড়ে দেয় এবং UI-তে বাটন লুকিয়ে দেয়।
   - বাতিল (`REJECTED`) করতে হলে কমপক্ষে ৫ অক্ষরের কারণ (`reason`) বাধ্যতামূলক।
3. **তথ্য চাওয়া ও উত্তর (`requestAdditionalInfo` ও `submitCitizenInfoReply`):** অফিসার নাগরিকের কাছে স্পষ্টীকরণ চাইলে স্ট্যাটাস হয় `ADDITIONAL_INFORMATION_REQUIRED`। নাগরিক উত্তর দিলে তা পুনরায় `UNDER_REVIEW`-এ ফিরে আসে এবং অফিসার বিজ্ঞপ্তি পান।
4. **আলাদা জিডি এন্ট্রি (`recordGdEntry`):** `gd:manage` পারমিশন থাকা অফিসার বা ওসি **Record GD Entry** বাটনে ক্লিক করে আলাদা `TRV-GD-...` নম্বর নথিভুক্ত করতে পারেন, যা নাগরিকের ডিটেইল পেজ ও পাবলিক ট্র্যাকারে আলাদা ঘরে দেখা যায়।
5. **কেস খোলা, বণ্টন ও বন্ধ করা:**
   - `createCaseFromComplaint()`: অনুমোদিত অভিযোগ থেকে `TRV-CASE-...` কেস তৈরি করে এবং `slaConfigs` থেকে উপযুক্ত টার্গেট ডেডলাইন বসায়।
   - `assignCaseOfficer()`: ওসি (বা সিনিয়র কর্তৃপক্ষ) কোনো অফিসারকে অ্যাসাইন/রিঅ্যাসাইন করলে পূর্বের সক্রিয় অ্যাসাইনমেন্ট বন্ধ করে নতুন রেকর্ড `case.assignments`-এ যোগ করে এবং নাগরিক ও নতুন অফিসারকে বিজ্ঞপ্তি পাঠায়।
   - `updateCaseStatus()`: কেস `CLOSED` করতে চাইলে কমপক্ষে ৫ অক্ষরের আনুষ্ঠানিক সমাপ্তির কারণ (`closedReason`) বাধ্যতামূলক এবং বন্ধ হলে সংশ্লিষ্ট SLA অ্যালার্টগুলো স্বয়ংক্রিয়ভাবে `RESOLVED` হয়ে যায়।
   - `createFirRecord()` / `updateFirRecord()`: শুধু `fir:manage` পারমিশনপ্রাপ্ত পুলিশ কর্মকর্তা কেসের `FIR Records` ট্যাবে এফআইআর নথিভুক্ত বা সংশোধন করতে পারেন।

---

## অধ্যায় ৪: ডিজিটাল প্রমাণের SHA-256 হ্যাশিং ও যাচাই মডিউল (`js/features.js`)

এই মডিউলটি ব্রাউজারের নিজস্ব ক্রিপ্টোগ্রাফিক ক্ষমতা ব্যবহার করে ফাইল পরিবর্তন হয়েছে কি না তা পরীক্ষা করে।

1. **কনফিগারেশন ও যাচাই (`getUploadConfig`, `validateEvidenceFile`):**
   - `systemSettings` থেকে অ্যাডমিনের সেট করা অনুমোদিত ফাইল ফরম্যাট (`JPEG`, `PNG`, `PDF`, `MP3`, `WAV`, `MP4`) এবং সর্বোচ্চ সাইজ (`20 MB`) পড়ে ফাইল গ্রহণ বা বাতিল করে।
2. **প্রকৃত SHA-256 গণনা (`computeFileSha256`):**
   ```javascript
   const buffer = await file.arrayBuffer();
   const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
   ```
   - এটি কোনো কাল্পনিক বা র‍্যান্ডম স্ট্রিং নয়—ফাইলের **আসল বাইটগুলো** পড়ে ব্রাউজারের `Web Crypto API` দিয়ে ৬৪-অক্ষরের (২৫৬-বিট) হেক্সাডেসিমেল ফিঙ্গারপ্রিন্ট তৈরি করে।
   - যদি ব্রাউজারে `crypto.subtle` না থাকে (যেমন অনিরাপদ কন্টেক্সট), তবে স্পষ্ট বাংলা/ইংরেজি বার্তায় তা জানিয়ে দেয়।
3. **মেটাডেটা সংরক্ষণ (`saveEvidenceMetadata`):**
   - মূল ফাইল (ছবি বা ভিডিও) `localStorage`-এ রাখা হয় না (কারণ ব্রাউজারের স্টোরেজ সীমিত)। শুধুমাত্র ফাইলের নাম, ধরন, সাইজ এবং `sha256Hash` `TRV-EVD-...` আইডিতে সংরক্ষিত থাকে।
4. **পুনঃযাচাই (`verifyEvidenceHashAgainstFile`):**
   - অফিসার বা নাগরিক **Compare Local File** বাটনে ক্লিক করে ডিভাইস থেকে ফাইল বেছে নিলে সিস্টেম পুনরায় SHA-256 হিসাব করে সংরক্ষিত `ev.sha256Hash`-এর সাথে মেলায়:
     - হুবহু মিললে: ফলাফল **`MATCH`**, স্ট্যাটাস **`VERIFIED`**।
     - এক বাইটও বদলালে: ফলাফল **`MISMATCH`**, স্ট্যাটাস **`INTEGRITY_MISMATCH`** (যা ড্যাশবোর্ডের `Evidence Mismatches` কাউন্টারে লাল রঙে ওঠে)।
   - প্রতিটি পরীক্ষার ইতিহাস `ev.verificationLogs` ও `auditLogs`-এ জমা হয়।

> **কারিগরি ও আইনি ব্যাখ্যা:** দুটি ফাইলের SHA-256 হ্যাশ মিলে যাওয়া প্রমাণ করে যে ফাইল দুটির বাইট হুবহু এক; কিন্তু আপলোডের *আগেই* ফাইলটি এডিট করা হয়েছিল কি না তা শুধু হ্যাশ দিয়ে প্রমাণ হয় না, এবং সার্ভার-ছাড়া ব্রাউজার স্টোরেজ টেম্পার-প্রুফ ভল্টের নিশ্চয়তা দেয় না।

---

## অধ্যায় ৫: টাইমলাইন দৃশ্যমানতা পৃথকীকরণ ও গোপন নোট (`js/features.js`)

পুলিশের অভ্যন্তরীণ তদন্তের তথ্য যেন নাগরিক বা সাধারণ ট্র্যাকিং পেজে ফাঁস না হয়, সেজন্য তিনটি জায়গায় কড়া ফিল্টার বসানো আছে:

1. **দুই স্তরের টাইমলাইন ইভেন্ট:** প্রতিটি `event`-এ `visibility` ফিল্ড থাকে—`CITIZEN_VISIBLE` অথবা `INTERNAL_ONLY`।
2. **পৃথক অভ্যন্তরীণ নোট (`internalNotes`):** অভিযোগ রিভিউ এবং কেস ডিটেইলে অফিসারদের লেখা নোট সম্পূর্ণ আলাদা `internalNotes` অ্যারেতে থাকে।
3. **তিন স্তরের ফিল্টারিং:**
   - `enrichComplaint(c, state, viewer)`: যদি দর্শক `CITIZEN` হন (এবং পুলিশ/ওসি/সিনিয়র রোল না থাকে), তবে `events` থেকে `INTERNAL_ONLY` বাদ দেয় এবং `notes` সম্পূর্ণ খালি `[]` পাঠায়।
   - `filterEventsForViewer(events, viewerRole)`: `CITIZEN` বা `PUBLIC` রোল হলে শুধুমাত্র `CITIZEN_VISIBLE` ইভেন্ট রেন্ডার করে।
   - `trackPublicComplaintByReference(referenceId)`: পাবলিক `pages/track.html` থেকে কোনো নাগরিকের ব্যক্তিগত নাম, মোবাইল, ঠিকানা, বা অভ্যন্তরীণ নোট কখনোই রিটার্ন করে না—শুধুমাত্র স্ট্যাটাস, থানা, আলাদা `gdReference`, যুক্ত `linkedCaseReference`, এবং `CITIZEN_VISIBLE` টাইমলাইন দেখায়।

---

## অধ্যায় ৬: SLA মনিটরিং, এস্কেলেশন ও ভিজিট যাচাই মডিউল (`js/features.js`)

### ৬.১ SLA সময়সীমা ও স্বয়ংক্রিয় এস্কেলেশন
- **সময়সীমা গণনা:**
  - `addDuration(startDate, days, basis)`: `CALENDAR_DAYS` হলে সব দিন গুনে, আর `BUSINESS_DAYS` হলে শনি ও রবিবার বাদ দিয়ে টার্গেট তারিখ নির্ধারণ করে।
  - `computeReminderDate(startDate, deadlineDate, reminderPct)`: নির্ধারিত শতকরা সময়ে (যেমন `75%`) রিমাইন্ডার তারিখ বের করে।
- **`runSlaMonitoringCycle(actor)`:** অ্যাক্টিভ (অ-সমাপ্ত) প্রতিটি কেস পরীক্ষা করে ৪টি ধাপে কাজ করে এবং `uniqueKey` দিয়ে ডুপ্লিকেট অ্যালার্ট হওয়া আটকায়:
  1. **Level 1 (`REMINDER`):** রিমাইন্ডার তারিখ পার হলে কিন্তু ডেডলাইন পার না হলে → অ্যাসাইনকৃত অফিসার (`POLICE_OFFICER`)-কে অ্যালার্ট + `APPROACHING_DEADLINE` ব্যাজ।
  2. **Level 2 (`OVERDUE`):** ডেডলাইন পার হয়ে গেলে → সংশ্লিষ্ট থানার `OC`-কে অ্যালার্ট + `OVERDUE` ব্যাজ।
  3. **Level 2 (`ESCALATION:L2`):** ডেডলাইন + `escalationThresholdDays` পার হলে → থানার `OC`-কে `ESCALATED` অ্যালার্ট।
  4. **Level 3 (`ESCALATION:L3`):** আরও বেশি দিন অতিক্রম হলে → `SENIOR_AUTHORITY` (DC, গুলশান বিভাগ)-কে উচ্চতর এস্কেলেশন অ্যালার্ট।

*(মনে রাখতে হবে: এই SLA সংখ্যাগুলো ডেমো সেটিংস, বাংলাদেশ পুলিশের কোনো আইনি বা বিধিবদ্ধ সময়সীমা নয়।)*

### ৬.২ মাঠ পরিদর্শন (Visit) — GPS + Timestamp + Simulated OTP (`renderVisitCards`)
- অফিসার `Schedule Visit` দিয়ে পরিদর্শন নির্ধারণ করলে নাগরিকও তা নিজের অভিযোগের পেজে দেখতে পান।
- অফিসার **Check In** বাটনে ক্লিক করলে ব্রাউজারের `navigator.geolocation.getCurrentPosition()` কল হয় (কখনোই আগেভাগে বা গোপনে নয়)।
  - ব্যবহারকারী অনুমতি দিলে অক্ষাংশ (`latitude`), দ্রাঘিমাংশ (`longitude`) এবং নির্ভুলতা (`locationAccuracy` মিটারে) সংরক্ষিত হয় (`CAPTURED`)।
  - অনুমতি না দিলে বা ডিভাইসে GPS না থাকলে সিস্টেম ভেঙে না গিয়ে `PERMISSION_DENIED` বা `UNAVAILABLE` হিসেবে রেকর্ড করে এগিয়ে যায়।
- এরপর সিস্টেম একটি ৬-সংখ্যার সিমুলেটেড OTP (`demoOtp`) তৈরি করে এবং স্ট্যাটাস হয় `OTP_PENDING`।
- নাগরিক বা অফিসার ৬-সংখ্যার কোড মিলিয়ে **Verify Simulated OTP** চাপলে `status: 'VERIFIED'` হয় এবং টাইমলাইনে `VISIT_VERIFIED` যোগ হয়। (সিস্টেম স্পষ্টভাবে জানায় যে শুধু GPS শারীরিক উপস্থিতির প্রমাণ নয় এবং কোনো আসল SMS পাঠানো হয়নি।)

---

## অধ্যায় ৭: বুটস্ট্র্যাপ, রুট ডিসপ্যাচার ও দ্বিভাষিক সিস্টেম (`js/app.js`)

১০০% HTML-First কাঠামো বজায় রেখে `js/app.js` সম্পূর্ণ ওয়েবসাইটকে যুক্ত করে।

### ৭.১ পেজ ডিসপ্যাচার (`PAGE_SPECS` ও `startApp`)
- প্রতিটি `.html` ফাইলের `<body>` ট্যাগে একটি নির্দিষ্ট নাম লেখা থাকে, যেমন `<body data-page="oc-assignments">`।
- পেজ লোড হলে `startApp()` ([app.js](file:///D:/truVOX-Student-Friendly/js/app.js#L2289-L2303)) `PAGE_SPECS` থেকে ওই পেজের কনফিগারেশন খোঁজে:
  - যদি `auth: false` (যেমন `index.html`, `login.html`, `track.html`), তবে `wirePublicHeader()` এবং ওই পেজের ফাংশন চালায়।
  - অন্যথায় প্রথমে `requireAuthGuard(spec.roles)` চালিয়ে রোল যাচাই করে, তারপর `wireWorkspaceShell(user)` (টপবার ইউজার নাম, পদবি/থানা, অপঠিত নোটিফিকেশন সংখ্যা, সাইন আউট বাটন ও মোবাইল ড্রয়ার মেনু) চালু করে এবং পেজের নির্দিষ্ট ইনিশিয়ালাইজার (যেমন `initCaseDetail(user)`, `initAccountabilityDashboard(user, 'senior-authority')`) কল করে।

### ৭.২ HTML-বান্ধব বাংলা/ইংরেজি ভাষা সুইচার (`applyLanguage`)
- ব্যবহারকারী টপবারে **EN** বা **বাংলা** চাপলে পছন্দটি `localStorage`-এ (`truvox_lang`) সেভ হয়।
- **গুরুত্বপূর্ণ বৈশিষ্ট্য:** `applyLanguage()` প্রথমবার `[data-i18n]` উপাদানের আসল HTML লেখা `el.dataset.enOriginal`-এ সংরক্ষণ করে রাখে।
  - **বাংলা মোডে** `BN_DICTIONARY` থেকে বাংলা দেখায়।
  - **ইংরেজি মোডে** কোনো হার্ডকোডেড স্ট্রিং না বসিয়ে সরাসরি `el.dataset.enOriginal` বসায়। ফলে কোনো শিক্ষার্থী যদি `.html` ফাইলে কোনো ইংরেজি শিরোনাম বা বাটন বদলান, তবে JavaScript না ছুঁয়েই তা ওয়েবসাইটে সাথে সাথে কাজ করে!

### ৭.৩ ড্যাশবোর্ড পরিসংখ্যান ও ফিল্টারের একতা (`initAccountabilityDashboard` ও `initPoliceOrOcDashboard`)
- ড্যাশবোর্ডের কোনো সংখ্যা অনুমাননির্ভর বা আলাদা নয়:
  - পুলিশ/ওসি ড্যাশবোর্ডের `stat-evidence` শুধুমাত্র ওই ইউজারের অনুমোদিত কেস ও অভিযোগের প্রমাণ সংখ্যা গুনে।
  - OC রিপোর্ট ও DC গুলশান বিভাগ ড্যাশবোর্ডে থানা, ক্যাটাগরি, অফিসার বা এস্কেলেশন লেভেল ফিল্টার বদলালে উপরের ৬টি KPI কার্ড, বকেয়া কেসের তালিকা, অফিসার ওয়ার্কলোড টেবিল এবং থানা সারাংশ টেবিল—**সবগুলো একই ফিল্টার করা তালিকা থেকে নতুন করে হিসাব হয়**।

---

## অধ্যায় ৮: ল্যাব প্রেজেন্টেশন ও ভাইভা (Viva) দ্রুত রেফারেন্স

শিক্ষক যদি জিজ্ঞাসা করেন কোনো একটি ফিচার কোথা থেকে ও কীভাবে কাজ করে, একনজরে দেখে নিন:

| প্রশ্ন / ফিচার | মূল ফাইল | মূল ফাংশন |
|---|---|---|
| ডেমো ডেটা কোথায় ও রিসেট কীভাবে হয়? | `js/data.js` | `buildInitialDemoState()`, `getState()`, `resetDemoData()` |
| লগইন ও পাসওয়ার্ড মিলিয়ে সেশন কীভাবে তৈরি হয়? | `js/auth.js` + `js/app.js` | `loginWithCredentials()`, `setSessionUser()`, `initLoginPage()` |
| রোল ছাড়া কেউ অন্য পেজে ঢুকলে কী হয়? | `js/auth.js` | `requireAuthGuard()`, `canAccessCase()`, `canAccessComplaint()`, `canReviewConfidential()` |
| অভিযোগ, জিডি ও এফআইআর কীভাবে আলাদা থাকে? | `js/features.js` + `js/data.js` | `createCitizenComplaint()`, `recordGdEntry()`, `createCaseFromComplaint()`, `createFirRecord()` |
| বাতিল/বন্ধ অভিযোগে ভুল স্ট্যাটাস বদল কীভাবে আটকানো হয়? | `js/features.js` | `ALLOWED_COMPLAINT_TRANSITIONS`, `ALLOWED_CASE_TRANSITIONS`, `reviewComplaint()`, `updateCaseStatus()` |
| ফাইলের আসল SHA-256 কীভাবে হিসাব ও তুলনা হয়? | `js/features.js` | `computeFileSha256()`, `saveEvidenceMetadata()`, `verifyEvidenceHashAgainstFile()` |
| অভ্যন্তরীণ নোট নাগরিক থেকে কীভাবে আড়াল করা হয়? | `js/features.js` | `enrichComplaint()`, `filterEventsForViewer()`, `trackPublicComplaintByReference()` |
| SLA ওভারডিউ ও এস্কেলেশন কীভাবে চলে? | `js/features.js` | `addDuration()`, `computeReminderDate()`, `runSlaMonitoringCycle()` |
| মাঠ ভিজিটের GPS ও OTP কীভাবে কাজ করে? | `js/features.js` | `scheduleCaseVisit()`, `renderVisitCards()` |
| HTML বদলালেও EN/বাংলা সুইচার কেন ভাঙে না? | `js/app.js` | `applyLanguage()`, `el.dataset.enOriginal`, `PAGE_SPECS`, `startApp()` |

---

> **চূড়ান্ত নোট:** এই সম্পূর্ণ আর্কিটেকচারটি একটি **স্ট্যাটিক ফ্রন্টএন্ড ল্যাব প্রোটোটাইপ** হিসেবে তৈরি। ভবিষ্যতে ব্যাকএন্ড (Node.js/Express + PostgreSQL/Prisma) যুক্ত করতে চাইলে শুধু `data.js` ও `auth.js`-এর `localStorage` কলগুলোকে REST API `fetch()` কল দিয়ে বদলালেই পুরো সিস্টেম বাস্তব সার্ভারে সংযুক্ত হতে পারবে।
