# truVOX — শিক্ষার্থী-বান্ধব সম্পাদনা গাইড (বাংলা)

এই গাইডটি কম্পিউটার সায়েন্স ও সফটওয়্যার ইঞ্জিনিয়ারিং-এর শিক্ষার্থীদের জন্য সহজ বাংলায় তৈরি করা হয়েছে, যাতে আপনি জটিল JavaScript না ঘেঁটেই **truVOX** প্রজেক্টের লেখা, ফর্ম, বাটন, রঙ ও লেআউট সহজে পরিবর্তন করতে পারেন।

---

## ১. কোন HTML ফাইল কোন পেজ নিয়ন্ত্রণ করে

প্রজেক্টের প্রতিটি পেজের জন্য আলাদা একটি `.html` ফাইল আছে। যে পেজটি পরিবর্তন করতে চান, ঠিক সেই `.html` ফাইলটি খুলুন:

| পেজের নাম | ফাইলের অবস্থান |
|---|---|
| মূল হোম পেজ (Landing Page) | `index.html` |
| লগইন পেজ | `pages/login.html` |
| নতুন নাগরিক নিবন্ধন (Register) | `pages/register.html` |
| অভিযোগ ট্র্যাকিং পেজ (Public Track) | `pages/track.html` |
| কার্যপদ্ধতি পেজ (About) | `pages/about.html` |
| প্রবেশ নিষেধ পেজ (Access Denied) | `pages/access-denied.html` |
| নাগরিক (Citizen) ড্যাশবোর্ড ও অভিযোগ পেজ | `pages/citizen/dashboard.html`, `submit-complaint.html`, `my-complaints.html`, `complaint-detail.html`, `confidential-reports.html`, `notifications.html`, `profile.html` |
| পুলিশ কর্মকর্তা (Police Officer) পেজসমূহ | `pages/police/dashboard.html`, `complaints.html`, `complaint-review.html`, `cases.html`, `case-detail.html`, `evidence.html`, `visits.html`, `notifications.html` |
| অফিসার ইন চার্জ (OC) পেজসমূহ | `pages/oc/dashboard.html`, `complaints.html`, `complaint-review.html`, `assignments.html`, `cases.html`, `case-detail.html`, `escalations.html`, `reports.html` |
| ঊর্ধ্বতন কর্মকর্তা (Senior Authority / SP) পেজসমূহ | `pages/senior-authority/dashboard.html`, `escalations.html`, `cases.html`, `case-detail.html`, `stations.html`, `officers.html`, `confidential-reports.html`, `audit.html` |
| সিস্টেম অ্যাডমিন (Admin) পেজসমূহ | `pages/admin/dashboard.html`, `users.html`, `roles.html`, `stations.html`, `sla.html`, `settings.html`, `audit.html` |

---

## ২. পেজের শিরোনাম (Heading) কীভাবে পরিবর্তন করবেন

প্রতিটি পেজের শিরোনাম সরাসরি ওই HTML ফাইলের `<h1>`, `<h2>` বা `<h3>` ট্যাগের ভেতরে লেখা আছে। কোনো JavaScript ফাইল পরিবর্তন করার দরকার নেই।

**উদাহরণ (`pages/login.html`):**
1. `pages/login.html` ফাইলটি VS Code বা যেকোনো টেক্সট এডিটরে খুলুন।
2. এই লাইনটি খুঁজুন:
   ```html
   <h1 style="font-size:1.45rem;margin-bottom:0.25rem;" data-i18n="signInTitle">Sign in to truVOX</h1>
   ```
3. `Sign in to truVOX` অংশটি বদলে আপনার পছন্দের শিরোনাম লিখুন (যেমন: `Welcome to truVOX Portal`) এবং ফাইল সেভ (`Ctrl + S`) করুন।
4. ব্রাউজার রিলোড (`F5`) করলেই নতুন শিরোনাম দেখা যাবে।

*(দ্রষ্টব্য: ভাষা পরিবর্তন বাটন দিয়ে `বাংলা` নির্বাচন করা হলে `js/app.js`-এর অনুবাদ দেখায়, আর ইংরেজি মোডে সরাসরি HTML-এর লেখাই দেখায়। আপনি চাইলে পুরো পেজে এক ভাষার স্থায়ী শিরোনাম রাখতে চাইলে `data-i18n="..."` অ্যাট্রিবিউটটি সরিয়ে দিতে পারেন।)*

---

## ৩. বাটনের লেখা (Button Text) কীভাবে পরিবর্তন করবেন

বাটনের লেখা সরাসরি HTML-এর `<button>...</button>` বা `<a class="tv-btn ...">...</a>` ট্যাগের ভেতরে থাকে।

**উদাহরণ ১ — লগইন বাটন (`pages/login.html`):**
```html
<button type="submit" id="login-submit-btn" class="tv-btn tv-btn-primary tv-btn-block" data-i18n="login">Sign In</button>
```
এখানে `Sign In` বদলে `Login Now` লিখে সেভ করলে বাটনের লেখা সঙ্গে সঙ্গে বদলে যাবে।

**উদাহরণ ২ — নতুন অভিযোগ জমা দেওয়ার বাটন (`pages/citizen/dashboard.html`):**
```html
<a href="./submit-complaint.html" class="tv-btn tv-btn-primary tv-btn-sm" data-i18n="submitComplaint">+ Submit Complaint</a>
```
এখানে `+ Submit Complaint` লেখাটি সরাসরি পরিবর্তন করা যাবে।

---

## ৪. ফর্মের লেবেল (Label) ও প্লেসহোল্ডার (Placeholder) কীভাবে পরিবর্তন করবেন

ফর্মের প্রতিটি ইনপুট বক্সের ওপরের লেখা `<label>` ট্যাগে এবং বক্সের ভেতরের হালকা লেখা `placeholder="..."` অ্যাট্রিবিউটে থাকে।

**উদাহরণ — ইমেইল ও পাসওয়ার্ড ফিল্ড (`pages/login.html`):**
```html
<label class="tv-label" for="login-email" data-i18n="emailLabel">Email Address</label>
<input id="login-email" type="email" required class="tv-input" placeholder="citizen@truvox.demo" />
```
- লেবেল বদলাতে `Email Address` লেখাটি পরিবর্তন করুন।
- ইনপুট বক্সের ভেতরের নমুনা লেখা বদলাতে `placeholder="citizen@truvox.demo"` অংশটি পরিবর্তন করুন।
- একইভাবে `pages/register.html` বা `pages/citizen/submit-complaint.html`-এও যেকোনো ফর্মের লেবেল ও প্লেসহোল্ডার বদলানো যাবে।

---

## ৫. কোনো দৃশ্যমান অংশ (Section) কীভাবে যোগ বা বাদ দেবেন

প্রতিটি পেজের ভেতরের অংশগুলো পরিষ্কার HTML মন্তব্য (comment) দিয়ে আলাদা করা আছে, যেমন `<!-- Quick Demo Access Pills -->` বা `<!-- Operational Metrics -->`।

- **কোনো অংশ বাদ দিতে চাইলে:** ওই মন্তব্য থেকে শুরু করে সংশ্লিষ্ট `<div>...</div>` বা `<section>...</section>` ব্লকটি মুছে ফেলুন (অথবা `<!-- ... -->` দিয়ে কমেন্ট করে রাখুন)।
- **নতুন অংশ যোগ করতে চাইলে:** একটি কার্ডের (`<div class="tv-sheet-padded">...</div>`) কোড কপি করে নিচে বসিয়ে ভেতরের শিরোনাম ও লেখা পরিবর্তন করুন।

*(সতর্কতা: যে উপাদানগুলোতে `id="..."` আছে এবং JavaScript সেগুলোতে ডেটা দেখায়—যেমন `<tbody id="pi-tbody">`—সেগুলো মুছে ফেললে ওই অংশের ডায়নামিক তালিকা কাজ করবে না।)*

---

## ৬. রঙ (Colors) ও ফন্ট (Fonts) কীভাবে পরিবর্তন করবেন

পুরো ওয়েবসাইটের রঙ ও ফন্ট এক জায়গা থেকে নিয়ন্ত্রণ করা হয়: **`css/style.css`**।

1. `css/style.css` ফাইলটি খুলুন।
2. একদম ওপরে `:root { ... }` অংশে মূল রঙ ও ফন্টগুলো পাবেন:
   ```css
   :root {
     --ink-navy: #142B33;       /* হেডার ও নেভিগেশনের গাঢ় রঙ */
     --deep-teal: #245A62;      /* মূল বাটন ও অ্যাকসেন্ট রঙ */
     --bg-canvas: #F5F4F0;      /* পেজের মূল পটভূমি (Background) */
     --font-sans: 'Inter', 'Noto Sans Bengali', sans-serif;
     --font-display: 'Manrope', 'Noto Sans Bengali', sans-serif;
   }
   ```
3. যেকোনো হেক্স রঙ (যেমন `#245A62`) বদলে সেভ করলেই সব পেজের বাটন বা ব্যাকগ্রাউন্ডের রঙ একসাথে বদলে যাবে।
4. মোবাইল বা ট্যাবলেটের লেআউট ঠিক করতে চাইলে **`css/responsive.css`** সম্পাদনা করুন।

---

## ৭. কোন JavaScript ফাইল লগইন নিয়ন্ত্রণ করে

লগইন ও নিরাপত্তা যাচাইয়ের সব কাজ করে **`js/auth.js`**:
- ইমেইল ও পাসওয়ার্ড যাচাই (`loginWithCredentials`)
- নতুন নাগরিক অ্যাকাউন্ট তৈরি (`registerCitizenAccount`)
- সেশন সেভ করা ও সাইন আউট (`getSessionUser`, `logoutSession`)
- কে কোন পেজে ঢুকতে পারবে তার ভূমিকা-ভিত্তিক অনুমোদন (`requireAuthGuard`, `canAccessComplaint`, `canAccessCase`)

*(আর লগইন পেজের ডান পাশের Quick Demo বাটনগুলোর ক্লিক যুক্তি আছে `js/app.js`-এর `initLoginPage` ফাংশনে।)*

---

## ৮. কোন JavaScript ফাইল অন্যান্য ফিচার নিয়ন্ত্রণ করে

মূল JavaScript সংখ্যা ১৯টি থেকে কমিয়ে মাত্র **৪টি** সহজ ফাইলে আনা হয়েছে:

| ফাইল | কী কাজ করে |
|---|---|
| `js/data.js` | শুরুর কাল্পনিক ডেটা (ডেমো ইউজার, থানা, অভিযোগ, কেস, SLA নীতিমালা) এবং `localStorage`-এ ডেটা সংরক্ষণ ও রিসেট |
| `js/auth.js` | লগইন, নিবন্ধন, লগআউট, সেশন এবং রোল-ভিত্তিক প্রবেশাধিকার |
| `js/features.js` | অভিযোগ দাখিল ও রিভিউ, কেস ও FIR ব্যবস্থাপনা, Web Crypto `SHA-256` হ্যাশ যাচাই, SLA গণনা, ভিজিট OTP/GPS সিমুলেশন, নোটিফিকেশন ও অডিট টেবিল |
| `js/app.js` | ইংরেজি/বাংলা ভাষা পরিবর্তন এবং প্রতিটি HTML পেজ চালু হলে সঠিক ফাংশনটি চালু করা (`PAGE_SPECS`) |

---

## ৯. PowerShell দিয়ে প্রজেক্ট কীভাবে চালাবেন

JavaScript মডিউল (`type="module"`) সঠিকভাবে চলার জন্য প্রজেক্টটি সরাসরি ডাবল-ক্লিক (`file://`) না করে লোকাল সার্ভার দিয়ে চালাতে হয়। এর জন্য VS Code Live Server বা Node কিছুই লাগবে না—শুধু Python থাকলেই হবে:

1. কম্পিউটারে **PowerShell** খুলুন।
2. নিচের কমান্ড দুটি একটার পর একটা লিখে `Enter` চাপুন:
   ```powershell
   cd "D:\truVOX-Student-Friendly"
   py -m http.server 5500
   ```
3. আপনার ব্রাউজার (Chrome বা Edge) খুলে ঠিকানা বারে লিখুন:
   ```text
   http://localhost:5500
   ```
4. কাজ শেষে সার্ভার বন্ধ করতে PowerShell উইন্ডোতে `Ctrl + C` চাপুন।

---

## ১০. সাধারণ সমস্যার সমাধান (Troubleshooting)

- **সমস্যা: পেজ সাদা দেখাচ্ছে বা বাটন কাজ করছে না**
  - নিশ্চিত করুন আপনি `file:///D:/...` দিয়ে না খুলে `http://localhost:5500` ঠিকানায় খুলেছেন।
  - ব্রাউজারে `F12` চেপে `Console` ট্যাবে লাল রঙের কোনো এরর আছে কিনা দেখুন।

- **সমস্যা: `py` কমান্ড কাজ করছে না**
  - `py -m http.server 5500`-এর বদলে `python -m http.server 5500` চেষ্টা করুন অথবা পোর্টের নম্বর বদলে `py -m http.server 5501` দিন (যদি ৫৫০০ পোর্ট আগে থেকেই ব্যবহৃত হয়)।

- **সমস্যা: আমার নতুন পরিবর্তন ব্রাউজারে দেখা যাচ্ছে না**
  - HTML/CSS ফাইল সেভ (`Ctrl + S`) করার পর ব্রাউজারে `Ctrl + Shift + R` চেপে হার্ড রিলোড দিন (যাতে পুরোনো ক্যাশ মুছে যায়)।

- **সমস্যা: ডেমো ডেটা এলোমেলো হয়ে গেছে বা আগের অবস্থায় ফেরত নিতে চাই**
  - অ্যাডমিন অ্যাকাউন্ট (`admin@truvox.demo` / `Demo@123`) দিয়ে লগইন করুন।
  - ড্যাশবোর্ডের ওপরের ডান দিকে **Reset Demo Data** বাটনে ক্লিক করে নিশ্চিত করুন। সব ডেমো তথ্য আবার আগের অবস্থায় ফিরে আসবে।
