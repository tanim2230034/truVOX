/* ==========================================================================
   truVOX — Application Bootstrap, Language Switcher & Page Bindings
   Connects static HTML pages to auth.js, data.js, and features.js.
   ========================================================================== */

import {
  canReviewConfidential,
  getHomeRouteForRole,
  getProjectRootUrl,
  getSessionUser,
  hasPermission,
  hasRole,
  loginWithCredentials,
  logoutSession,
  redirectIfAuthenticated,
  registerCitizenAccount,
  requireAuthGuard
} from './auth.js';
import {
  ALL_ROLES,
  appendAudit,
  generateId,
  getState,
  getUserById,
  nextFormattedReference,
  pushNotification,
  resetDemoData,
  updateState,
  VERIFIED_DMP_SOURCES
} from './data.js';
import {
  addCaseEvent,
  addCaseInternalNote,
  addComplaintInternalNote,
  assignCaseOfficer,
  closeHtmlModal,
  computeFileSha256,
  createCaseFromComplaint,
  createCitizenComplaint,
  createFirRecord,
  escapeHtml,
  formatDate,
  formatDateTime,
  getAuthorizedCaseById,
  getAuthorizedComplaintById,
  getQueryParam,
  linkComplaintToCase,
  listAuthorizedCases,
  listAuthorizedComplaints,
  openHtmlModal,
  recordGdEntry,
  renderAuditTableRows,
  renderEvidenceTableRows,
  renderNotificationsInto,
  renderReferencePill,
  renderSlaBadge,
  renderStatusStamp,
  renderTimelineList,
  renderVisitCards,
  requestAdditionalInfo,
  reviewComplaint,
  runSlaMonitoringCycle,
  saveEvidenceMetadata,
  scheduleCaseVisit,
  showToast,
  submitCitizenInfoReply,
  trackPublicComplaintByReference,
  updateCaseStatus,
  updateFirRecord,
  validateEvidenceFile,
  wireCopyButtons,
  wireHtmlModalClose
} from './features.js';

/* --------------------------------------------------------------------------
   1. Bilingual English / Bangla Switcher (Preserves Manual HTML Edits)
   -------------------------------------------------------------------------- */

const LANG_KEY = 'truvox_lang';

const BN_DICTIONARY = {
  brandTagline: 'প্রতিটি কণ্ঠস্বর জবাবদিহিতার দাবিদার।',
  prototypeBadge: 'বিশ্ববিদ্যালয় প্রোটোটাইপ — ফ্রন্টএন্ড ডেমো',
  heroHeadline: 'স্বচ্ছ অভিযোগ ট্র্যাকিং। দৃঢ় জনজবাবদিহিতা।',
  heroSubtitle: 'truVOX হলো অভিযোগ দাখিল, অনুমোদিত তদন্ত অগ্রগতি পর্যবেক্ষণ, ডিজিটাল প্রমাণের অখণ্ডতা যাচাই এবং সময়সীমা ও জবাবদিহিতা তদারকির একটি প্রোটোটাইপ ডিজিটাল প্ল্যাটফর্ম।',
  submitComplaintCta: 'অভিযোগ দাখিল করুন',
  trackComplaintCta: 'অভিযোগ ট্র্যাক করুন',
  aboutNav: 'কার্যপদ্ধতি',
  login: 'সাইন ইন',
  register: 'নিবন্ধন',
  logout: 'সাইন আউট',
  dashboard: 'ড্যাশবোর্ড',
  overview: 'সারসংক্ষেপ',
  submitComplaint: 'অভিযোগ দাখিল',
  myComplaints: 'আমার অভিযোগসমূহ',
  confidentialReports: 'গোপনীয় প্রতিবেদন',
  notifications: 'বিজ্ঞপ্তি',
  profile: 'প্রোফাইল',
  complaintInbox: 'অভিযোগ ইনবক্স',
  myCases: 'আমার কেসসমূহ',
  evidence: 'প্রমাণ ভল্ট',
  investigationVisits: 'তদন্ত পরিদর্শন',
  complaints: 'অভিযোগসমূহ',
  caseAssignment: 'কেস বণ্টন',
  investigations: 'তদন্ত কার্যক্রম',
  overdueEscalations: 'মেয়াদোত্তীর্ণ ও এস্কেলেশন',
  reports: 'প্রতিবেদন',
  escalations: 'এস্কেলেশন',
  stations: 'থানাসমূহ',
  officers: 'কর্মকর্তাবৃন্দ',
  audit: 'অডিট লগ',
  users: 'ব্যবহারকারী',
  rolesPermissions: 'ভূমিকা ও অনুমতি',
  slaConfiguration: 'এসএলএ নীতিমালা',
  systemSettings: 'সিস্টেম সেটিংস',
  gdNotice: 'গুরুত্বপূর্ণ: সাধারণ অভিযোগ বা জিডি-সংক্রান্ত আবেদন দাখিল করলে তা স্বয়ংক্রিয়ভাবে সরকারি জিডি বা এফআইআর হিসেবে নিবন্ধিত হয় না। অনুমোদিত পুলিশ কর্মকর্তা কর্তৃক যাচাইয়ের পর পৃথকভাবে জিডি ও এফআইআর নথিভুক্ত হয়।',
  demoDisclaimer: 'truVOX — বিশ্ববিদ্যালয় সফটওয়্যার ইঞ্জিনিয়ারিং ল্যাব প্রোটোটাইপ। বাংলাদেশ পুলিশ বা সরকারি ডেটাবেজের সাথে সরাসরি সংযুক্ত নয়; সরকারি থানার যোগাযোগ নম্বর DMP-এর উন্মুক্ত নির্দেশিকা থেকে সংকলিত ও ডেমো হিসাবসমূহ কাল্পনিক।',
  signInTitle: 'truVOX-এ সাইন ইন করুন',
  signInSub: 'আপনার অনুমোদিত নাগরিক বা পুলিশ কর্মক্ষেত্রে প্রবেশ করুন।',
  emailLabel: 'ইমেইল ঠিকানা',
  passwordLabel: 'পাসওয়ার্ড',
  demoModeBanner: 'ডেমো মোড — কাল্পনিক লগইন তথ্য',
  quickDemoHeading: 'ডেমো অ্যাকাউন্ট (পাসওয়ার্ড: Demo@123)',
  totalSubmitted: 'মোট দাখিলকৃত',
  underReview: 'পর্যালোচনাধীন',
  inProgress: 'চলমান',
  resolvedClosed: 'নিষ্পত্তিকৃত',
  unreadNotices: 'অপঠিত বিজ্ঞপ্তি',
  recentSubmissions: 'সাম্প্রতিক অভিযোগসমূহ',
  authorizedActivityUpdates: 'অনুমোদিত অগ্রগতি আপডেট',
  resetDemoData: 'ডেমো ডেটা রিসেট করুন'
};

function getLang() {
  try {
    return localStorage.getItem(LANG_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function applyLanguage() {
  const lang = getLang();
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (el.dataset.enOriginal === undefined) {
      el.dataset.enOriginal = el.textContent;
    }
    const key = el.getAttribute('data-i18n');
    if (lang === 'bn' && BN_DICTIONARY[key]) {
      el.textContent = BN_DICTIONARY[key];
    } else {
      el.textContent = el.dataset.enOriginal;
    }
  });

  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-set-lang') === lang);
  });
}

function wireLanguageToggle() {
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    if (btn.dataset.langWired) return;
    btn.dataset.langWired = '1';
    btn.addEventListener('click', () => {
      try {
        localStorage.setItem(LANG_KEY, btn.getAttribute('data-set-lang') === 'bn' ? 'bn' : 'en');
      } catch {}
      applyLanguage();
    });
  });
  applyLanguage();
}

/* --------------------------------------------------------------------------
   2. Public Header & Role Workspace Navigation Wiring
   -------------------------------------------------------------------------- */

function wirePublicHeader() {
  wireLanguageToggle();
  const user = getSessionUser();
  const guestLinks = document.getElementById('public-guest-links');
  const dashLink = document.getElementById('public-dashboard-link');
  const landingCta = document.getElementById('landing-submit-cta');

  if (user) {
    if (guestLinks) guestLinks.classList.add('tv-hidden');
    if (dashLink) {
      dashLink.classList.remove('tv-hidden');
      dashLink.href = getHomeRouteForRole(user.primaryRole);
    }
    if (landingCta) {
      const root = getProjectRootUrl();
      landingCta.href = hasRole(user, 'CITIZEN')
        ? `${root}pages/citizen/submit-complaint.html`
        : getHomeRouteForRole(user.primaryRole);
    }
  }
}

function updateTopbarUnreadBadge(user) {
  const badge = document.getElementById('topbar-notif-count');
  if (!badge) return;
  const state = getState();
  const count = state.notifications.filter((n) => n.recipientId === user.id && !n.isRead).length;
  badge.textContent = String(count);
  badge.classList.toggle('tv-hidden', count === 0);
}

function wireWorkspaceShell(user) {
  wireLanguageToggle();
  const root = getProjectRootUrl();
  const nameEl = document.getElementById('topbar-user-name');
  const subEl = document.getElementById('topbar-user-sub');
  const roleBadgeEl = document.getElementById('topbar-role-badge');

  const ROLE_BADGE_LABELS = {
    CITIZEN: 'CITIZEN PORTAL',
    POLICE_OFFICER: 'INVESTIGATING OFFICER WORKSPACE',
    OC: 'OC STATION WORKSPACE',
    SENIOR_AUTHORITY: 'DMP GULSHAN DIVISION OVERSIGHT',
    SYSTEM_ADMIN: 'SYSTEM ADMIN WORKSPACE'
  };
  if (nameEl) nameEl.textContent = user.fullName;
  if (subEl) subEl.textContent = user.station ? user.station.name : (user.division || user.designation || user.email);
  if (roleBadgeEl) roleBadgeEl.textContent = ROLE_BADGE_LABELS[user.primaryRole] || `${user.primaryRole.replace(/_/g, ' ')} WORKSPACE`;
  updateTopbarUnreadBadge(user);

  const menuBtn = document.getElementById('tv-mobile-menu-btn');
  const sidebar = document.getElementById('tv-sidebar');
  const backdrop = document.getElementById('tv-sidebar-backdrop');
  if (menuBtn && sidebar && backdrop) {
    const toggle = (open) => {
      const next = typeof open === 'boolean' ? open : !sidebar.classList.contains('open');
      sidebar.classList.toggle('open', next);
      backdrop.classList.toggle('tv-hidden', !next);
    };
    menuBtn.addEventListener('click', () => toggle());
    backdrop.addEventListener('click', () => toggle(false));
  }

  const logoutBtn = document.getElementById('tv-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logoutSession();
      window.location.href = `${root}pages/login.html`;
    });
  }
}

/* --------------------------------------------------------------------------
   3. Public Portal Pages (Track, Login, Register, Access Denied)
   -------------------------------------------------------------------------- */

function initTrackPage() {
  const form = document.getElementById('tv-track-form');
  const input = document.getElementById('tv-track-input');
  const errorBox = document.getElementById('tv-track-error');
  const resultCard = document.getElementById('tv-track-result');

  const runSearch = () => {
    const val = (input.value || '').trim();
    errorBox.classList.add('tv-hidden');
    if (!val) {
      resultCard.classList.add('tv-hidden');
      errorBox.textContent = 'Enter a complaint reference ID (e.g., TRV-2026-000001).';
      errorBox.classList.remove('tv-hidden');
      return;
    }
    const result = trackPublicComplaintByReference(val);
    if (!result) {
      resultCard.classList.add('tv-hidden');
      errorBox.textContent = `No complaint found with reference ID "${val}".`;
      errorBox.classList.remove('tv-hidden');
      return;
    }

    resultCard.classList.remove('tv-hidden');
    document.getElementById('track-ref-pill').innerHTML = renderReferencePill(result.referenceId, true);
    document.getElementById('track-status-stamp').innerHTML = renderStatusStamp(result.status);
    document.getElementById('track-updated').textContent = `Updated: ${formatDateTime(result.updatedAt)}`;
    document.getElementById('track-type').textContent = result.complaintType.replace(/_/g, ' ');
    document.getElementById('track-category').textContent = result.category;
    document.getElementById('track-station').textContent = result.station ? result.station.name : result.incidentDistrict;

    const caseWrap = document.getElementById('track-case-wrap');
    if (result.linkedCaseReference) {
      caseWrap.classList.remove('tv-hidden');
      document.getElementById('track-case-ref').textContent = result.linkedCaseReference;
    } else {
      caseWrap.classList.add('tv-hidden');
    }

    const gdWrap = document.getElementById('track-gd-wrap');
    if (gdWrap) {
      if (result.gdReference) {
        gdWrap.classList.remove('tv-hidden');
        document.getElementById('track-gd-ref').textContent = result.gdReference;
      } else {
        gdWrap.classList.add('tv-hidden');
      }
    }

    const reasonEl = document.getElementById('track-status-reason');
    if (result.statusReason) {
      reasonEl.classList.remove('tv-hidden');
      reasonEl.innerHTML = `<strong>Status Explanation:</strong> ${escapeHtml(result.statusReason)}`;
    } else {
      reasonEl.classList.add('tv-hidden');
    }

    renderTimelineList(document.getElementById('track-timeline'), result.timeline, { viewerRole: 'PUBLIC' });
    wireCopyButtons(resultCard);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runSearch();
  });
}

function initLoginPage() {
  if (redirectIfAuthenticated()) return;
  const emailEl = document.getElementById('login-email');
  const passEl = document.getElementById('login-password');
  const errEl = document.getElementById('tv-login-error');

  document.querySelectorAll('[data-demo-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      emailEl.value = btn.getAttribute('data-demo-email');
      passEl.value = 'Demo@123';
      errEl.classList.add('tv-hidden');
    });
  });

  document.getElementById('tv-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    errEl.classList.add('tv-hidden');
    try {
      const user = loginWithCredentials(emailEl.value, passEl.value);
      showToast('Signed in', `Welcome back, ${user.fullName}`, 'success');
      window.location.href = getHomeRouteForRole(user.primaryRole);
    } catch (err) {
      errEl.textContent = err instanceof Error ? err.message : 'Unable to sign in';
      errEl.classList.remove('tv-hidden');
    }
  });

  // Forgot Password simulated OTP modal (markup lives in pages/login.html)
  wireHtmlModalClose('reset-modal');
  let generatedOtp = null;
  let targetEmail = '';

  document.getElementById('tv-forgot-btn').addEventListener('click', () => {
    document.getElementById('tv-reset-step1').classList.remove('tv-hidden');
    document.getElementById('tv-reset-step2').classList.add('tv-hidden');
    openHtmlModal('reset-modal');
  });

  document.getElementById('tv-req-otp-btn').addEventListener('click', () => {
    targetEmail = document.getElementById('reset-email').value.trim().toLowerCase();
    const state = getState();
    const found = state.users.find((u) => u.email.toLowerCase() === targetEmail);
    if (!found) {
      showToast('Not Found', 'No demo account matches that email.', 'error');
      return;
    }
    generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    document.getElementById('tv-reset-step1').classList.add('tv-hidden');
    document.getElementById('tv-reset-step2').classList.remove('tv-hidden');
    document.getElementById('tv-dev-otp-code').textContent = generatedOtp;
  });

  document.getElementById('tv-reset-step2').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const code = document.getElementById('reset-otp').value.trim();
    const npw = document.getElementById('reset-new-pw').value;
    const cpw = document.getElementById('reset-confirm-pw').value;
    if (code !== generatedOtp) return showToast('Invalid OTP', 'Simulated OTP does not match.', 'error');
    if (npw !== cpw) return showToast('Mismatch', 'Passwords do not match.', 'error');

    updateState((s) => {
      const u = s.users.find((item) => item.email.toLowerCase() === targetEmail);
      if (u) {
        u.password = npw;
        appendAudit(s, { actor: u, action: 'DEMO_PASSWORD_RESET', entityType: 'User', entityId: u.id, entityReference: u.email });
      }
    });
    closeHtmlModal('reset-modal');
    showToast('Password Reset', 'Demo password updated. You can now sign in.', 'success');
  });
}

function initRegisterPage() {
  if (redirectIfAuthenticated()) return;
  const root = getProjectRootUrl();
  const errEl = document.getElementById('tv-reg-error');

  document.getElementById('tv-reg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    errEl.classList.add('tv-hidden');
    const fullName = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const mobile = document.getElementById('reg-mobile').value.trim();
    const address = document.getElementById('reg-address').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm').value;
    const consent = document.getElementById('reg-consent').checked;

    const fail = (msg) => {
      errEl.textContent = msg;
      errEl.classList.remove('tv-hidden');
    };

    if (fullName.length < 2) return fail('Full name must be at least 2 characters.');
    if (!/^\+?[0-9]{8,15}$/.test(mobile)) return fail('Enter a valid mobile number (8-15 digits).');
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      return fail('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
    }
    if (password !== confirmPassword) return fail('Passwords do not match.');
    if (!consent) return fail('Please accept the prototype privacy notice to register.');

    try {
      registerCitizenAccount({ fullName, email, mobile, address, password });
      showToast('Account Created', 'Welcome to truVOX citizen portal.', 'success');
      window.location.href = `${root}pages/citizen/dashboard.html`;
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Registration failed');
    }
  });
}

function initAccessDeniedPage() {
  const root = getProjectRootUrl();
  const user = getSessionUser();
  const btn = document.getElementById('tv-access-return-btn');
  if (btn) btn.href = user ? getHomeRouteForRole(user.primaryRole) : `${root}pages/login.html`;
}

/* --------------------------------------------------------------------------
   4. Citizen Pages
   -------------------------------------------------------------------------- */

function initCitizenDashboard(user) {
  const state = getState();
  const mine = listAuthorizedComplaints(user);
  const unread = state.notifications.filter((n) => n.recipientId === user.id && !n.isRead).length;

  document.getElementById('stat-total').textContent = String(mine.length);
  document.getElementById('stat-review').textContent = String(mine.filter((c) => ['SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(c.status)).length);
  document.getElementById('stat-progress').textContent = String(mine.filter((c) => ['ACCEPTED_FOR_PROCESSING', 'ASSIGNED', 'IN_PROGRESS'].includes(c.status)).length);
  document.getElementById('stat-closed').textContent = String(mine.filter((c) => ['REPORT_SUBMITTED', 'CLOSED'].includes(c.status)).length);
  document.getElementById('stat-unread').textContent = String(unread);

  const tbody = document.getElementById('citizen-recent-tbody');
  const recent = mine.slice(0, 5);
  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--secondary-text);">No complaints submitted yet.</td></tr>`;
  } else {
    tbody.innerHTML = recent
      .map(
        (c) => `
        <tr>
          <td>${renderReferencePill(c.referenceId)}</td>
          <td>
            <div style="font-weight:600;color:var(--ink-navy);">${escapeHtml(c.subject)}</div>
            <div style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(c.category)} · ${c.complaintType === 'GD_REQUEST' ? 'GD Request' : 'Complaint'}</div>
          </td>
          <td>${renderStatusStamp(c.status)}</td>
          <td class="mono" style="font-size:0.78rem;white-space:nowrap;">${escapeHtml(formatDate(c.createdAt))}</td>
          <td><a href="complaint-detail.html?id=${encodeURIComponent(c.id)}" class="tv-btn tv-btn-secondary tv-btn-sm">View</a></td>
        </tr>
      `
      )
      .join('');
  }

  const myCompIds = new Set(mine.map((c) => c.id));
  const myCaseIds = new Set(mine.map((c) => c.caseId).filter(Boolean));
  const activity = state.events
    .filter((ev) => ev.visibility === 'CITIZEN_VISIBLE' && (myCompIds.has(ev.complaintId) || myCaseIds.has(ev.caseId)))
    .sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))
    .slice(0, 6);

  const actList = document.getElementById('citizen-activity-list');
  if (activity.length === 0) {
    actList.innerHTML = `<li style="color:var(--secondary-text);font-size:0.88rem;">No public timeline updates recorded yet.</li>`;
  } else {
    actList.innerHTML = activity
      .map((ev) => {
        const comp = state.complaints.find((c) => c.id === ev.complaintId);
        const cs = state.cases.find((c) => c.id === ev.caseId);
        const ref = comp?.referenceId || cs?.caseReferenceId || '';
        return `
          <li style="border-bottom:1px solid #ECEFEA;padding-bottom:0.7rem;">
            <div style="display:flex;justify-content:space-between;gap:0.5rem;margin-bottom:2px;">
              <strong style="font-size:0.87rem;color:var(--ink-navy);">${escapeHtml(ev.title)}</strong>
              ${ref ? `<span class="mono" style="font-size:0.75rem;color:var(--deep-teal);">${escapeHtml(ref)}</span>` : ''}
            </div>
            <p style="margin:0 0 0.25rem 0;font-size:0.82rem;color:var(--body-text);">${escapeHtml(ev.description)}</p>
            <span class="mono" style="font-size:0.74rem;color:var(--secondary-text);">${escapeHtml(formatDateTime(ev.occurredAt))}</span>
          </li>
        `;
      })
      .join('');
  }
}

function initCitizenSubmit(user) {
  const state = getState();
  const stationSel = document.getElementById('comp-station');
  state.stations.filter((s) => s.isActive).forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    const areas = s.coverageAreas?.length ? ` · ${s.coverageAreas.slice(0, 2).join(', ')}` : '';
    opt.textContent = `${s.name} (${s.code}${areas})`;
    stationSel.appendChild(opt);
  });

  const dateInput = document.getElementById('comp-date');
  if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);

  let step = 1;
  let complaintType = 'GENERAL_COMPLAINT';
  const queuedFiles = [];

  const showStep = (nextStep) => {
    step = nextStep;
    const header = document.getElementById('wizard-stepper');
    if (header) header.classList.toggle('tv-hidden', step === 5);

    for (let i = 1; i <= 5; i++) {
      const panel = document.getElementById(`wizard-step-${i}`);
      if (panel) panel.classList.toggle('tv-hidden', i !== step);
      const cell = document.querySelector(`[data-step-indicator="${i}"]`);
      if (cell) {
        cell.classList.toggle('active', i === step);
        cell.classList.toggle('done', i < step);
      }
    }
  };

  document.querySelectorAll('[data-pick-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      complaintType = btn.getAttribute('data-pick-type');
      document.querySelectorAll('[data-pick-type]').forEach((b) => b.classList.toggle('selected', b === btn));
    });
  });

  document.getElementById('tv-step1-next').addEventListener('click', () => showStep(2));
  document.getElementById('tv-step2-back').addEventListener('click', () => showStep(1));

  document.getElementById('tv-step2-next').addEventListener('click', () => {
    const errBox = document.getElementById('tv-step2-err');
    errBox.classList.add('tv-hidden');
    const subject = document.getElementById('comp-subject').value.trim();
    const desc = document.getElementById('comp-desc').value.trim();
    const date = document.getElementById('comp-date').value;
    const dist = document.getElementById('comp-district').value.trim();
    const loc = document.getElementById('comp-location').value.trim();

    const fail = (msg) => {
      errBox.textContent = msg;
      errBox.classList.remove('tv-hidden');
      showToast('Validation Required', msg, 'error');
    };
    if (subject.length < 5) return fail('Enter a complaint subject of at least 5 characters.');
    if (desc.length < 20) return fail('Provide at least 20 characters describing what occurred.');
    if (!date) return fail('Select the incident date.');
    if (!dist || loc.length < 3) return fail('Enter both district and incident location (at least 3 characters).');
    showStep(3);
  });

  const renderQueued = () => {
    const listEl = document.getElementById('queued-files-list');
    listEl.innerHTML = queuedFiles
      .map(
        (q, idx) => `
        <div style="border:var(--border-hairline);border-radius:var(--radius-sm);padding:0.7rem;display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;">
          <div style="flex:1;min-width:200px;">
            <div style="font-weight:600;font-size:0.86rem;">${escapeHtml(q.file.name)}</div>
            <div class="mono" style="font-size:0.75rem;color:var(--secondary-text);">${escapeHtml(q.file.size)} bytes · ${escapeHtml(q.file.type || 'unknown')}</div>
          </div>
          <input type="text" class="tv-input" style="flex:1.4;min-width:200px;" placeholder="Brief evidence description (optional)" value="${escapeHtml(q.description)}" data-q-desc="${idx}" />
          <button type="button" class="tv-btn tv-btn-ghost tv-btn-sm" style="color:var(--danger);" data-q-del="${idx}">Remove</button>
        </div>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-q-desc]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(inp.getAttribute('data-q-desc'));
        if (queuedFiles[idx]) queuedFiles[idx].description = e.target.value;
      });
    });
    listEl.querySelectorAll('[data-q-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        queuedFiles.splice(Number(btn.getAttribute('data-q-del')), 1);
        renderQueued();
      });
    });
  };

  document.getElementById('tv-evidence-input').addEventListener('change', (e) => {
    for (const f of Array.from(e.target.files || [])) {
      const check = validateEvidenceFile(f);
      if (!check.ok) { showToast('File Rejected', check.error, 'error'); continue; }
      if (queuedFiles.length >= 5) { showToast('Limit Reached', 'Maximum 5 evidence files per submission.', 'info'); break; }
      queuedFiles.push({ file: f, description: '' });
    }
    e.target.value = '';
    renderQueued();
  });

  document.getElementById('tv-step3-back').addEventListener('click', () => showStep(2));
  document.getElementById('tv-step3-next').addEventListener('click', () => {
    const stOpt = stationSel.options[stationSel.selectedIndex];
    document.getElementById('rev-type').textContent = complaintType === 'GD_REQUEST' ? 'GD-Related Request' : 'General Complaint';
    document.getElementById('rev-category').textContent = document.getElementById('comp-category').value;
    document.getElementById('rev-subject').textContent = document.getElementById('comp-subject').value.trim();
    document.getElementById('rev-datetime').textContent = `${document.getElementById('comp-date').value} ${document.getElementById('comp-time').value}`;
    document.getElementById('rev-location').textContent = `${document.getElementById('comp-location').value.trim()}, ${document.getElementById('comp-district').value.trim()}`;
    document.getElementById('rev-station').textContent = stationSel.value ? stOpt.textContent : 'Auto-route';
    document.getElementById('rev-desc').textContent = document.getElementById('comp-desc').value.trim();
    document.getElementById('rev-files-count').textContent = String(queuedFiles.length);
    showStep(4);
  });

  const accChk = document.getElementById('tv-acc-confirm');
  const submitBtn = document.getElementById('tv-step4-submit');
  accChk.addEventListener('change', () => { submitBtn.disabled = !accChk.checked; });
  document.getElementById('tv-step4-back').addEventListener('click', () => showStep(3));

  submitBtn.addEventListener('click', async () => {
    if (!accChk.checked) return;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Hashing & Saving...';
    try {
      const res = await createCitizenComplaint({
        user,
        payload: {
          complaintType,
          category: document.getElementById('comp-category').value,
          subject: document.getElementById('comp-subject').value,
          description: document.getElementById('comp-desc').value,
          incidentDate: document.getElementById('comp-date').value,
          incidentTime: document.getElementById('comp-time').value,
          incidentDistrict: document.getElementById('comp-district').value,
          incidentLocation: document.getElementById('comp-location').value,
          stationId: stationSel.value,
          isOngoing: document.getElementById('comp-ongoing').checked,
          witnessInfo: document.getElementById('comp-witness').value
        },
        queuedFiles
      });
      document.getElementById('conf-ref-pill').innerHTML = renderReferencePill(res.complaint.referenceId, true);
      document.getElementById('conf-view-link').href = `complaint-detail.html?id=${encodeURIComponent(res.complaint.id)}`;
      const evList = document.getElementById('conf-ev-list');
      if (res.evidence.length > 0) {
        document.getElementById('conf-ev-wrap').classList.remove('tv-hidden');
        evList.innerHTML = res.evidence
          .map((ev) => `<li style="word-break:break-all;margin-bottom:4px;">${escapeHtml(ev.evidenceReferenceId)} (${escapeHtml(ev.originalFilename)}): ${escapeHtml(ev.sha256Hash)}</li>`)
          .join('');
      }
      wireCopyButtons(document.getElementById('wizard-step-5'));
      showToast('Complaint Recorded', `Reference ${res.complaint.referenceId} generated.`, 'success');
      showStep(5);
    } catch (err) {
      showToast('Submission Failed', err instanceof Error ? err.message : 'Unable to save complaint', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Complaint';
    }
  });
}

function initCitizenMyComplaints(user) {
  let page = 1;
  const pageSize = 8;
  const searchEl = document.getElementById('tv-mc-search');
  const statusEl = document.getElementById('tv-mc-status');
  const tbody = document.getElementById('tv-mc-tbody');
  const emptyEl = document.getElementById('tv-mc-empty');
  const tableWrap = document.getElementById('tv-mc-table-wrap');
  const pgWrap = document.getElementById('tv-mc-pagination');
  const prevBtn = document.getElementById('tv-pg-prev');
  const nextBtn = document.getElementById('tv-pg-next');
  const pgInfo = document.getElementById('tv-pg-info');

  const render = () => {
    const all = listAuthorizedComplaints(user, { search: searchEl.value, status: statusEl.value });
    const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
    if (page > totalPages) page = totalPages;
    const items = all.slice((page - 1) * pageSize, page * pageSize);

    emptyEl.classList.toggle('tv-hidden', items.length > 0);
    tableWrap.classList.toggle('tv-hidden', items.length === 0);
    pgWrap.classList.toggle('tv-hidden', totalPages <= 1);
    pgInfo.textContent = `Page ${page} of ${totalPages}`;
    prevBtn.disabled = page <= 1;
    nextBtn.disabled = page >= totalPages;

    tbody.innerHTML = items
      .map(
        (c) => `
        <tr>
          <td>${renderReferencePill(c.referenceId)}</td>
          <td><div style="font-weight:600;">${escapeHtml(c.subject)}</div><div style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(c.category)}</div></td>
          <td>${escapeHtml(c.station?.name || c.incidentDistrict)}</td>
          <td>${renderStatusStamp(c.status)}</td>
          <td>${c.case ? renderReferencePill(c.case.caseReferenceId) : `<span style="color:var(--secondary-text);font-size:0.8rem;">Pending review</span>`}</td>
          <td class="mono" style="font-size:0.78rem;">${escapeHtml(formatDate(c.createdAt))}</td>
          <td><a href="complaint-detail.html?id=${encodeURIComponent(c.id)}" class="tv-btn tv-btn-secondary tv-btn-sm">Open File</a></td>
        </tr>
      `
      )
      .join('');
  };

  searchEl.addEventListener('input', () => { page = 1; render(); });
  statusEl.addEventListener('change', () => { page = 1; render(); });
  prevBtn.addEventListener('click', () => { page -= 1; render(); });
  nextBtn.addEventListener('click', () => { page += 1; render(); });
  render();
}

function initCitizenComplaintDetail(user) {
  const state = getState();
  let id = getQueryParam('id');
  if (!id) id = state.complaints.find((c) => c.citizenId === user.id)?.id || null;

  const render = () => {
    const { error, complaint } = id ? getAuthorizedComplaintById(user, id) : { error: 'NOT_FOUND', complaint: null };
    const errBox = document.getElementById('cd-error');
    const contentBox = document.getElementById('cd-content');

    if (error === 'FORBIDDEN' || !complaint) {
      errBox.textContent = error === 'FORBIDDEN' ? 'Access Restricted: You cannot view another citizen complaint.' : 'Complaint record could not be loaded.';
      errBox.classList.remove('tv-hidden');
      contentBox.classList.add('tv-hidden');
      return;
    }

    document.getElementById('cd-ref-pill').innerHTML = renderReferencePill(complaint.referenceId, true);
    document.getElementById('cd-status-stamp').innerHTML = renderStatusStamp(complaint.status);
    document.getElementById('cd-subject').textContent = complaint.subject;
    document.getElementById('cd-subtitle').textContent = `${complaint.complaintType === 'GD_REQUEST' ? 'GD-Related Request' : 'General Complaint'} · ${complaint.category} · ${complaint.station?.name || complaint.incidentDistrict}`;
    document.getElementById('cd-description').textContent = complaint.description;
    document.getElementById('cd-date').textContent = `${formatDate(complaint.incidentDate)} ${complaint.incidentTime || ''}`;
    document.getElementById('cd-location').textContent = `${complaint.incidentLocation}, ${complaint.incidentDistrict}`;
    document.getElementById('cd-case-ref').textContent = complaint.case ? complaint.case.caseReferenceId : 'Not yet converted to Case';
    const gdRefEl = document.getElementById('cd-gd-ref');
    if (gdRefEl) gdRefEl.textContent = complaint.gdReference || 'Not yet registered by police';
    document.getElementById('cd-officer').textContent = complaint.case?.assignedOfficer?.fullName || complaint.assignedOfficer?.fullName || 'Pending assignment';

    const reasonEl = document.getElementById('cd-status-reason');
    if (complaint.statusReason) {
      reasonEl.classList.remove('tv-hidden');
      reasonEl.innerHTML = `<strong>Status Explanation:</strong> ${escapeHtml(complaint.statusReason)}`;
    } else {
      reasonEl.classList.add('tv-hidden');
    }

    const pendingInfo = (complaint.infoRequests || []).find((r) => !r.citizenReply);
    const infoForm = document.getElementById('tv-info-reply-form');
    if (pendingInfo) {
      infoForm.classList.remove('tv-hidden');
      document.getElementById('info-prompt-text').textContent = pendingInfo.prompt;
      infoForm.onsubmit = (e) => {
        e.preventDefault();
        const txt = document.getElementById('info-reply').value;
        if (txt.trim().length < 3) return;
        submitCitizenInfoReply({ user, complaintId: complaint.id, infoRequestId: pendingInfo.id, reply: txt });
        showToast('Response Submitted', 'Your response has been added.', 'success');
        render();
      };
    } else {
      infoForm.classList.add('tv-hidden');
    }

    renderEvidenceTableRows(document.getElementById('cd-ev-tbody'), complaint.evidence, {
      user,
      canVerify: true,
      resultBannerEl: document.getElementById('cd-ev-result-banner'),
      onVerified: () => render()
    });

    const curState = getState();
    const visits = complaint.case ? curState.visits.filter((v) => v.caseId === complaint.case.id) : [];
    const visitsCard = document.getElementById('cd-visits-card');
    if (visits.length > 0) {
      visitsCard.classList.remove('tv-hidden');
      renderVisitCards(document.getElementById('cd-visits-list'), visits, { mode: 'CITIZEN', user, onUpdated: render });
    } else {
      visitsCard.classList.add('tv-hidden');
    }

    renderTimelineList(document.getElementById('cd-timeline-list'), complaint.events, { viewerRole: 'CITIZEN' });
    wireCopyButtons(contentBox);
  };

  document.getElementById('tv-cit-add-ev').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateEvidenceFile(file);
    if (!check.ok) return showToast('File Rejected', check.error, 'error');
    const curComp = getAuthorizedComplaintById(user, id).complaint;
    if (!curComp) return;
    try {
      const hash = await computeFileSha256(file);
      saveEvidenceMetadata({ user, file, sha256Hash: hash, description: 'Citizen supporting evidence', complaintId: curComp.id, caseId: curComp.caseId || null });
      showToast('Evidence Hash Saved', `SHA-256 computed for ${file.name}.`, 'success');
      render();
    } catch (err) {
      showToast('Hashing Error', err instanceof Error ? err.message : 'Error', 'error');
    }
  });

  render();
}

function initCitizenConfidentialReports(user) {
  let selectedId = null;
  const form = document.getElementById('tv-conf-form');
  const toggleBtn = document.getElementById('tv-toggle-conf-form');
  document.getElementById('conf-date').value = new Date().toISOString().slice(0, 10);

  toggleBtn.addEventListener('click', () => {
    const hidden = form.classList.toggle('tv-hidden');
    toggleBtn.textContent = hidden ? 'New Confidential Report' : 'Close Form';
  });

  const render = () => {
    const state = getState();
    const items = state.confidentialReports.filter((r) => r.reporterId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    document.getElementById('conf-empty').classList.toggle('tv-hidden', items.length > 0);
    document.getElementById('conf-split').classList.toggle('tv-hidden', items.length === 0);

    document.getElementById('conf-tbody').innerHTML = items
      .map(
        (r) => `
        <tr>
          <td>${renderReferencePill(r.referenceId)}</td>
          <td>${escapeHtml(r.category)}</td>
          <td>${renderStatusStamp(r.status)}</td>
          <td class="mono" style="font-size:0.78rem;">${escapeHtml(formatDate(r.createdAt))}</td>
          <td><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-open-conf="${escapeHtml(r.id)}">Status</button></td>
        </tr>
      `
      )
      .join('');

    document.querySelectorAll('[data-open-conf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.getAttribute('data-open-conf');
        render();
      });
    });

    const detail = selectedId ? items.find((r) => r.id === selectedId) : null;
    const detailCard = document.getElementById('conf-detail-card');
    if (detail) {
      detailCard.classList.remove('tv-hidden');
      document.getElementById('conf-detail-ref').innerHTML = renderReferencePill(detail.referenceId, true);
      document.getElementById('conf-detail-desc').textContent = detail.description;
      const revList = document.getElementById('conf-detail-reviews');
      revList.innerHTML = detail.reviews?.length
        ? detail.reviews.map((rev) => `<li><strong>${escapeHtml(rev.statusAfter)}</strong> — ${escapeHtml(rev.actionType)} (${escapeHtml(formatDate(rev.createdAt))})</li>`).join('')
        : `<li style="list-style:none;color:var(--secondary-text);">Awaiting initial review by authorized oversight personnel.</li>`;
      wireCopyButtons(detailCard);
    } else {
      detailCard.classList.add('tv-hidden');
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = document.getElementById('conf-file').files?.[0];
    let attachment = null;
    if (file) {
      const check = validateEvidenceFile(file);
      if (!check.ok) return showToast('Attachment Rejected', check.error, 'error');
      const hash = await computeFileSha256(file);
      attachment = { id: generateId('catt'), originalFilename: file.name, mimeType: file.type || 'application/octet-stream', fileSizeBytes: file.size, sha256Hash: hash, createdAt: new Date().toISOString() };
    }
    const created = updateState((s) => {
      const referenceId = nextFormattedReference('TRV-CONF', s.confidentialReports.map((r) => r.referenceId));
      const now = new Date().toISOString();
      const report = {
        id: generateId('conf'),
        referenceId,
        reporterId: user.id,
        category: document.getElementById('conf-cat').value,
        relatedCaseReference: document.getElementById('conf-ref').value.trim() || null,
        incidentDate: new Date(document.getElementById('conf-date').value).toISOString(),
        incidentLocation: document.getElementById('conf-loc').value.trim(),
        description: document.getElementById('conf-desc').value.trim(),
        status: 'SUBMITTED',
        assignedReviewerId: null,
        isDemoData: false,
        createdAt: now,
        updatedAt: now,
        attachments: attachment ? [attachment] : [],
        reviews: []
      };
      s.confidentialReports.unshift(report);
      pushNotification(s, { recipientId: user.id, title: `Confidential Report Recorded (${report.referenceId})`, message: `Your confidential submission has been recorded under reference ${report.referenceId}.`, category: 'CONFIDENTIAL_REPORT', relatedType: 'CONFIDENTIAL_REPORT', relatedId: report.id, relatedReference: report.referenceId });
      appendAudit(s, { actor: user, action: 'CONFIDENTIAL_REPORT_SUBMITTED', entityType: 'ConfidentialComplaint', entityId: report.id, entityReference: report.referenceId });
      return report;
    });
    form.reset();
    form.classList.add('tv-hidden');
    toggleBtn.textContent = 'New Confidential Report';
    selectedId = created.id;
    showToast('Confidential Report Submitted', `Reference ${created.referenceId} recorded.`, 'success');
    render();
  });

  render();
}

function initCitizenProfile(user) {
  document.getElementById('prof-email').value = user.email;
  document.getElementById('prof-name').value = user.fullName;
  document.getElementById('prof-mobile').value = user.mobile;
  document.getElementById('prof-addr').value = user.address || '';

  document.getElementById('tv-profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('prof-name').value.trim();
    const mobile = document.getElementById('prof-mobile').value.trim();
    const address = document.getElementById('prof-addr').value.trim();
    updateState((s) => {
      const u = s.users.find((item) => item.id === user.id);
      if (u) {
        u.fullName = fullName;
        u.mobile = mobile;
        u.address = address || null;
        appendAudit(s, { actor: user, action: 'PROFILE_UPDATED', entityType: 'User', entityId: u.id, entityReference: u.email });
      }
    });
    showToast('Profile Updated', 'Your permitted profile fields were saved locally.', 'success');
  });

  document.getElementById('tv-pw-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cur = document.getElementById('pw-cur').value;
    const npw = document.getElementById('pw-new').value;
    const cpw = document.getElementById('pw-conf').value;
    const state = getState();
    const u = state.users.find((item) => item.id === user.id);
    if (!u || u.password !== cur) return showToast('Incorrect Password', 'Current password does not match.', 'error');
    if (npw !== cpw) return showToast('Mismatch', 'New passwords do not match.', 'error');
    updateState((s) => { const target = s.users.find((item) => item.id === user.id); if (target) target.password = npw; });
    e.target.reset();
    showToast('Password Changed', 'Your demo password has been updated.', 'success');
  });
}

/* --------------------------------------------------------------------------
   5. Police & OC Shared Pages
   -------------------------------------------------------------------------- */

function initPoliceOrOcDashboard(user, basePath) {
  const state = getState();
  const complaints = listAuthorizedComplaints(user);
  const cases = listAuthorizedCases(user);
  const caseIds = new Set(cases.map((c) => c.id));
  const compIds = new Set(complaints.map((c) => c.id));
  const scopedEvidence = state.evidence.filter((e) => (e.caseId && caseIds.has(e.caseId)) || (e.complaintId && compIds.has(e.complaintId)));
  document.getElementById('stat-awaiting').textContent = String(complaints.filter((c) => ['SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(c.status)).length);
  document.getElementById('stat-assigned').textContent = String(basePath === 'oc' ? cases.length : cases.filter((c) => c.assignedOfficerId === user.id && c.status !== 'CLOSED').length);
  document.getElementById('stat-active').textContent = String(cases.filter((c) => c.status !== 'CLOSED').length);
  document.getElementById('stat-overdue').textContent = String(cases.filter((c) => c.deadline && ['OVERDUE', 'ESCALATED'].includes(c.deadline.escalationStatus)).length);
  document.getElementById('stat-evidence').textContent = String(scopedEvidence.length);

  const recent = state.events.filter((ev) => caseIds.has(ev.caseId) || compIds.has(ev.complaintId)).sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt)).slice(0, 8);
  const tbody = document.getElementById('police-activity-tbody');

  tbody.innerHTML =
    recent.length === 0
      ? `<tr><td colspan="4" style="text-align:center;color:var(--secondary-text);">No recent activity recorded.</td></tr>`
      : recent
          .map((ev) => {
            const cs = ev.caseId ? state.cases.find((c) => c.id === ev.caseId) : null;
            const comp = ev.complaintId ? state.complaints.find((c) => c.id === ev.complaintId) : null;
            const actor = getUserById(state, ev.actorId);
            const refHtml = cs
              ? `<a href="case-detail.html?id=${encodeURIComponent(cs.id)}">${escapeHtml(cs.caseReferenceId)}</a>`
              : comp
                ? `<a href="complaint-review.html?id=${encodeURIComponent(comp.id)}">${escapeHtml(comp.referenceId)}</a>`
                : '—';
            return `
              <tr>
                <td class="mono" style="font-size:0.78rem;white-space:nowrap;">${escapeHtml(formatDateTime(ev.occurredAt))}</td>
                <td class="mono" style="font-size:0.82rem;">${refHtml}</td>
                <td><strong>${escapeHtml(ev.title)}</strong><div style="font-size:0.8rem;color:var(--secondary-text);">${escapeHtml(ev.description)}</div></td>
                <td style="font-size:0.82rem;">${escapeHtml(actor?.fullName || 'System')}</td>
              </tr>
            `;
          })
          .join('');
}

function initComplaintInbox(user) {
  const state = getState();
  const stnSel = document.getElementById('pi-stn');
  state.stations.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    stnSel.appendChild(opt);
  });

  const render = () => {
    const items = listAuthorizedComplaints(user, {
      search: document.getElementById('pi-search').value,
      status: document.getElementById('pi-status').value,
      category: document.getElementById('pi-cat').value,
      stationId: stnSel.value,
      sortOrder: document.getElementById('pi-sort').value
    });
    document.getElementById('pi-empty').classList.toggle('tv-hidden', items.length > 0);
    document.getElementById('pi-table-wrap').classList.toggle('tv-hidden', items.length === 0);
    document.getElementById('pi-tbody').innerHTML = items
      .map(
        (c) => `
        <tr>
          <td>${renderReferencePill(c.referenceId)}</td>
          <td><div style="font-weight:600;color:var(--ink-navy);">${escapeHtml(c.subject)}</div><div style="font-size:0.75rem;color:var(--secondary-text);">${escapeHtml(c.station?.name || c.incidentDistrict)}</div></td>
          <td style="font-size:0.84rem;">${escapeHtml(c.citizen?.fullName || '—')}</td>
          <td style="font-size:0.82rem;">${escapeHtml(c.category)}</td>
          <td class="mono" style="font-size:0.78rem;">${escapeHtml(formatDate(c.createdAt))}</td>
          <td>${renderStatusStamp(c.status)}</td>
          <td style="font-size:0.82rem;">${escapeHtml(c.assignedOfficer?.fullName || 'Unassigned')}</td>
          <td><a href="complaint-review.html?id=${encodeURIComponent(c.id)}" class="tv-btn tv-btn-secondary tv-btn-sm">Review</a></td>
        </tr>
      `
      )
      .join('');
  };

  ['pi-search', 'pi-status', 'pi-cat', 'pi-stn', 'pi-sort'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === 'pi-search' ? 'input' : 'change', render);
  });
  render();
}

function initComplaintReview(user) {
  let id = getQueryParam('id') || listAuthorizedComplaints(user)[0]?.id || null;
  wireHtmlModalClose('reject-modal');
  wireHtmlModalClose('create-case-modal');
  wireHtmlModalClose('gd-modal');
  wireHtmlModalClose('ev-history-modal');

  const state = getState();
  const mcStn = document.getElementById('mc-station');
  state.stations.filter((s) => s.isActive).forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    mcStn.appendChild(opt);
  });
  const mcOff = document.getElementById('mc-officer');
  state.users.filter((u) => u.isActive && u.roles.includes('POLICE_OFFICER')).forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.id;
    opt.textContent = `${o.fullName} (${o.badgeNumber || 'IO'})`;
    mcOff.appendChild(opt);
  });

  const render = () => {
    const curState = getState();
    const { error, complaint } = id ? getAuthorizedComplaintById(user, id) : { error: 'NOT_FOUND', complaint: null };
    if (error || !complaint) {
      document.getElementById('pr-error').classList.remove('tv-hidden');
      document.getElementById('pr-content').classList.add('tv-hidden');
      return;
    }

    document.getElementById('pr-ref-pill').innerHTML = renderReferencePill(complaint.referenceId, true);
    document.getElementById('pr-status-stamp').innerHTML = renderStatusStamp(complaint.status);
    document.getElementById('pr-subject').textContent = complaint.subject;
    document.getElementById('pr-subtitle').textContent = `${complaint.complaintType.replace(/_/g, ' ')} · ${complaint.category} · ${complaint.station?.name || complaint.incidentDistrict}`;
    document.getElementById('pr-description').textContent = complaint.description;
    document.getElementById('pr-citizen').textContent = complaint.citizen?.fullName || '—';
    document.getElementById('pr-mobile').textContent = complaint.citizen?.mobile || '—';
    document.getElementById('pr-date').textContent = `${formatDate(complaint.incidentDate)} ${complaint.incidentTime || ''}`;
    document.getElementById('pr-location').textContent =
      complaint.incidentDistrict && !complaint.incidentLocation.toLowerCase().includes(complaint.incidentDistrict.toLowerCase())
        ? `${complaint.incidentLocation}, ${complaint.incidentDistrict}`
        : complaint.incidentLocation;
    document.getElementById('pr-witness').textContent = complaint.witnessInfo || 'None listed';
    document.getElementById('pr-ongoing').textContent = complaint.isOngoing ? 'Yes' : 'No';

    document.getElementById('pr-under-review').classList.toggle('tv-hidden', complaint.status !== 'SUBMITTED');
    const canDecide = ['SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(complaint.status);
    document.getElementById('pr-accept').classList.toggle('tv-hidden', !canDecide);
    document.getElementById('pr-reject').classList.toggle('tv-hidden', !canDecide);
    const isTerminal = complaint.status === 'REJECTED' || complaint.status === 'CLOSED';
    const infoFormEl = document.getElementById('pr-info-form');
    if (infoFormEl) infoFormEl.classList.toggle('tv-hidden', isTerminal);

    const gdBtn = document.getElementById('pr-record-gd');
    const gdBadge = document.getElementById('pr-gd-badge');
    if (gdBadge) {
      gdBadge.textContent = complaint.gdReference ? `GD: ${complaint.gdReference}` : 'No GD Registered';
      gdBadge.className = `tv-status-stamp ${complaint.gdReference ? '' : 'tv-hidden'}`;
      if (complaint.gdReference) {
        gdBadge.style.cssText = 'color:#276049;background:#EDF5F1;border:1px solid #B9DACB;';
      }
    }
    if (gdBtn) {
      gdBtn.classList.toggle('tv-hidden', isTerminal || Boolean(complaint.gdReference) || !hasPermission(user, 'gd:manage'));
    }

    const createBtn = document.getElementById('pr-create-case');
    const openCaseLink = document.getElementById('pr-open-case');
    if (complaint.case) {
      createBtn.classList.add('tv-hidden');
      openCaseLink.classList.remove('tv-hidden');
      openCaseLink.href = `case-detail.html?id=${encodeURIComponent(complaint.case.id)}`;
      openCaseLink.textContent = `Open Case ${complaint.case.caseReferenceId}`;
    } else {
      createBtn.classList.toggle('tv-hidden', isTerminal || !hasPermission(user, 'case:create'));
      openCaseLink.classList.add('tv-hidden');
    }

    renderEvidenceTableRows(document.getElementById('pr-ev-tbody'), complaint.evidence, { user, canVerify: true, resultBannerEl: document.getElementById('pr-ev-result-banner'), onVerified: render });

    document.getElementById('pr-prev-requests').innerHTML = (complaint.infoRequests || [])
      .map((ir) => `<div style="border-top:var(--border-hairline);padding-top:6px;margin-top:6px;"><div><strong>Prompt:</strong> ${escapeHtml(ir.prompt)}</div><div><strong>Citizen Reply:</strong> ${escapeHtml(ir.citizenReply || 'Awaiting response')}</div></div>`)
      .join('');

    document.getElementById('pr-notes-list').innerHTML = (complaint.notes || [])
      .map((n) => `<div style="border-top:var(--border-hairline);padding-top:0.55rem;margin-top:0.55rem;font-size:0.84rem;"><div>${escapeHtml(n.content)}</div><div class="mono" style="font-size:0.73rem;color:var(--secondary-text);margin-top:2px;">${escapeHtml(getUserById(curState, n.authorId)?.fullName || 'Officer')} · ${escapeHtml(formatDateTime(n.createdAt))}</div></div>`)
      .join('');

    renderTimelineList(document.getElementById('pr-timeline-list'), complaint.events, { showVisibilityBadge: true, viewerRole: user.primaryRole });
    wireCopyButtons(document.getElementById('pr-content'));
  };

  document.getElementById('pr-under-review').addEventListener('click', () => {
    try {
      reviewComplaint({ user, complaintId: id, status: 'UNDER_REVIEW', reason: 'Opened for initial officer review.' });
      showToast('Review Recorded', 'Status updated to Under Review.', 'success');
      render();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to update status', 'error');
    }
  });

  document.getElementById('pr-accept').addEventListener('click', () => {
    try {
      reviewComplaint({ user, complaintId: id, status: 'ACCEPTED_FOR_PROCESSING', reason: 'Complaint accepted for processing.' });
      showToast('Accepted', 'Complaint accepted for processing.', 'success');
      render();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to accept complaint', 'error');
    }
  });

  document.getElementById('pr-reject').addEventListener('click', () => openHtmlModal('reject-modal'));
  document.getElementById('m-reject-confirm').addEventListener('click', () => {
    const reason = document.getElementById('m-reject-reason').value.trim();
    if (reason.length < 5) return showToast('Reason Required', 'Enter at least 5 characters.', 'error');
    try {
      reviewComplaint({ user, complaintId: id, status: 'REJECTED', reason });
      closeHtmlModal('reject-modal');
      showToast('Complaint Rejected', 'Status updated and citizen notified.', 'info');
      render();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to reject complaint', 'error');
    }
  });

  document.getElementById('pr-record-gd')?.addEventListener('click', () => openHtmlModal('gd-modal'));
  document.getElementById('m-gd-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const gd = recordGdEntry({
        user,
        complaintId: id,
        gdNumber: document.getElementById('mgd-num').value,
        notes: document.getElementById('mgd-notes').value
      });
      closeHtmlModal('gd-modal');
      e.target.reset();
      showToast('GD Entry Recorded', `Logged separate GD reference ${gd.gdNumber}.`, 'success');
      render();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to record GD entry', 'error');
    }
  });

  document.getElementById('pr-create-case').addEventListener('click', () => {
    const c = getAuthorizedComplaintById(user, id).complaint;
    if (!c) return;
    document.getElementById('mc-title').value = c.subject;
    if (c.stationId) mcStn.value = c.stationId;
    document.getElementById('mc-summary').value = `Case opened from complaint ${c.referenceId}`;
    openHtmlModal('create-case-modal');
  });

  document.getElementById('m-create-case-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const c = getAuthorizedComplaintById(user, id).complaint;
    if (!c) return;
    try {
      const newCase = createCaseFromComplaint({
        user,
        complaintId: c.id,
        title: document.getElementById('mc-title').value,
        category: c.category,
        summary: document.getElementById('mc-summary').value,
        stationId: mcStn.value,
        priority: document.getElementById('mc-priority').value,
        assignedOfficerId: mcOff.value
      });
      closeHtmlModal('create-case-modal');
      showToast('Case Created', `Created ${newCase.caseReferenceId}.`, 'success');
      window.location.href = `case-detail.html?id=${encodeURIComponent(newCase.id)}`;
    } catch (err) {
      showToast('Cannot Create Case', err instanceof Error ? err.message : 'Unable to create case', 'error');
    }
  });

  document.getElementById('pr-info-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const promptEl = document.getElementById('pr-info-prompt');
    if (promptEl.value.trim().length < 5) return showToast('Validation', 'Enter at least 5 characters.', 'error');
    requestAdditionalInfo({ user, complaintId: id, prompt: promptEl.value });
    promptEl.value = '';
    showToast('Information Requested', 'Citizen has been notified.', 'success');
    render();
  });

  document.getElementById('pr-note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const noteEl = document.getElementById('pr-note-text');
    if (!noteEl.value.trim()) return;
    addComplaintInternalNote({ user, complaintId: id, content: noteEl.value });
    noteEl.value = '';
    showToast('Internal Note Saved', 'Note is restricted to authorized police views.', 'success');
    render();
  });

  render();
}

function initCasesList(user) {
  const render = () => {
    const items = listAuthorizedCases(user, {
      search: document.getElementById('cl-search').value,
      status: document.getElementById('cl-status').value,
      escalationStatus: document.getElementById('cl-sla').value
    });
    document.getElementById('cl-empty').classList.toggle('tv-hidden', items.length > 0);
    document.getElementById('cl-table-wrap').classList.toggle('tv-hidden', items.length === 0);
    document.getElementById('cl-tbody').innerHTML = items
      .map(
        (c) => `
        <tr>
          <td>${renderReferencePill(c.caseReferenceId)}</td>
          <td><div style="font-weight:600;color:var(--ink-navy);">${escapeHtml(c.title)}</div><div style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(c.category)} · ${escapeHtml(c.station?.name || '')}</div></td>
          <td style="font-size:0.84rem;">${c.assignedOfficer ? `<div>${escapeHtml(c.assignedOfficer.fullName)}</div><div class="mono" style="font-size:0.73rem;color:var(--secondary-text);">${escapeHtml(c.assignedOfficer.badgeNumber || '')}</div>` : `<span style="color:var(--amber);font-weight:600;">Unassigned</span>`}</td>
          <td>${renderStatusStamp(c.status)}</td>
          <td>${c.deadline ? renderSlaBadge(c.deadline.escalationStatus, c.deadline.deadlineDate) : '—'}</td>
          <td class="mono" style="font-size:0.78rem;">${escapeHtml(c.priority)}</td>
          <td><a href="case-detail.html?id=${encodeURIComponent(c.id)}" class="tv-btn tv-btn-secondary tv-btn-sm">Open Case File</a></td>
        </tr>
      `
      )
      .join('');
  };

  document.getElementById('cl-search').addEventListener('input', render);
  document.getElementById('cl-status').addEventListener('change', render);
  document.getElementById('cl-sla').addEventListener('change', render);
  render();
}

function initCaseDetail(user) {
  let id = getQueryParam('id') || listAuthorizedCases(user)[0]?.id || null;
  let activeTab = 'overview';
  let editingFirId = null;

  ['status-modal', 'assign-modal', 'link-modal', 'visit-modal', 'fir-modal', 'edit-fir-modal', 'ev-history-modal'].forEach(wireHtmlModalClose);

  const stateInit = getState();
  const assignSel = document.getElementById('ma-off');
  if (assignSel) {
    stateInit.users.filter((u) => u.isActive && u.roles.includes('POLICE_OFFICER')).forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = `${o.fullName} (${o.badgeNumber || 'IO'})`;
      assignSel.appendChild(opt);
    });
  }

  const switchTab = (tabName) => {
    activeTab = tabName;
    document.querySelectorAll('[data-cd-tab]').forEach((btn) => {
      const isSelected = btn.getAttribute('data-cd-tab') === tabName;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });
    document.querySelectorAll('[data-cd-panel]').forEach((panel) => {
      panel.classList.toggle('tv-hidden', panel.getAttribute('data-cd-panel') !== tabName);
    });
  };

  document.querySelectorAll('[data-cd-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-cd-tab')));
  });

  const render = () => {
    const state = getState();
    const { error, caseRecord } = id ? getAuthorizedCaseById(user, id) : { error: 'NOT_FOUND', caseRecord: null };
    if (error || !caseRecord) {
      document.getElementById('case-error').classList.remove('tv-hidden');
      document.getElementById('case-content').classList.add('tv-hidden');
      return;
    }

    document.getElementById('case-ref-pill').innerHTML = renderReferencePill(caseRecord.caseReferenceId, true);
    document.getElementById('case-status-stamp').innerHTML = renderStatusStamp(caseRecord.status);
    document.getElementById('case-sla-badge').innerHTML = caseRecord.deadline ? renderSlaBadge(caseRecord.deadline.escalationStatus, caseRecord.deadline.deadlineDate) : '';
    document.getElementById('case-title').textContent = caseRecord.title;
    document.getElementById('case-subtitle').textContent = `${caseRecord.category} · ${caseRecord.station?.name || ''} · Priority: ${caseRecord.priority}`;

    const statusBtn = document.getElementById('cd-status-btn');
    const assignBtn = document.getElementById('cd-assign-btn');
    if (statusBtn) statusBtn.classList.toggle('tv-hidden', !hasPermission(user, 'case:update'));
    if (assignBtn) {
      assignBtn.classList.toggle('tv-hidden', !hasRole(user, 'OC', 'SENIOR_AUTHORITY'));
      assignBtn.textContent = caseRecord.assignedOfficer ? 'Reassign Officer' : 'Assign Officer';
    }

    const openAlert = caseRecord.deadline?.alerts?.find((a) => a.status === 'OPEN');
    const escBanner = document.getElementById('case-escalation-banner');
    if (openAlert) {
      escBanner.classList.remove('tv-hidden');
      document.getElementById('esc-level-title').textContent = `Accountability Escalation — Level ${openAlert.level}`;
      document.getElementById('esc-message').textContent = openAlert.message;
      document.getElementById('esc-deadline').textContent = caseRecord.deadline?.deadlineDate ? `Configured Demo SLA Target: ${formatDateTime(caseRecord.deadline.deadlineDate)}` : '';
    } else {
      escBanner.classList.add('tv-hidden');
    }

    // Tab counts
    document.getElementById('tab-lbl-timeline').textContent = `Timeline (${caseRecord.events.length})`;
    document.getElementById('tab-lbl-evidence').textContent = `Evidence (${caseRecord.evidence.length})`;
    document.getElementById('tab-lbl-visits').textContent = `Visits (${caseRecord.visits.length})`;
    document.getElementById('tab-lbl-fir').textContent = `FIR Records (${caseRecord.firRecords.length})`;
    document.getElementById('tab-lbl-notes').textContent = `Internal Notes (${caseRecord.notes.length})`;

    // Overview tab
    document.getElementById('ov-summary').textContent = caseRecord.summary || 'No summary recorded.';
    document.getElementById('ov-io').textContent = caseRecord.assignedOfficer?.fullName || 'Unassigned';
    document.getElementById('ov-super').textContent = caseRecord.supervisingOfficer?.fullName || '—';
    document.getElementById('ov-station').textContent = caseRecord.station?.name || '—';
    document.getElementById('ov-sla-target').textContent = caseRecord.deadline ? formatDate(caseRecord.deadline.deadlineDate) : 'Not configured';
    const linkCompBtn = document.getElementById('cd-link-comp');
    if (linkCompBtn) linkCompBtn.classList.toggle('tv-hidden', !hasPermission(user, 'case:create'));

    document.getElementById('ov-linked-complaints').innerHTML = caseRecord.complaints.length
      ? caseRecord.complaints.map((c) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0;border-bottom:1px solid #ECEFEA;gap:0.5rem;"><div>${renderReferencePill(c.referenceId)} <span style="font-size:0.85rem;margin-left:6px;">${escapeHtml(c.subject)}</span></div>${renderStatusStamp(c.status)}</div>`).join('')
      : `<p style="margin:0;color:var(--secondary-text);font-size:0.84rem;">No linked complaints.</p>`;

    document.getElementById('ov-assignments').innerHTML = caseRecord.assignments?.length
      ? caseRecord.assignments
          .map((a) => `<div style="border-bottom:1px solid #ECEFEA;padding:0.55rem 0;font-size:0.84rem;"><div><strong>${escapeHtml(getUserById(state, a.officerId)?.fullName || 'Officer')}</strong> ${a.isActive ? `<span class="mono" style="color:var(--success);font-size:0.75rem;">(ACTIVE)</span>` : ''}</div><div style="color:var(--secondary-text);font-size:0.78rem;">Assigned by ${escapeHtml(getUserById(state, a.assignedById)?.fullName || 'Supervisor')} on ${escapeHtml(formatDateTime(a.assignedAt))}</div>${a.reason ? `<div style="font-size:0.8rem;margin-top:2px;">${escapeHtml(a.reason)}</div>` : ''}</div>`)
          .join('')
      : `<p style="margin:0;color:var(--secondary-text);">No assignment history yet.</p>`;

    // Timeline tab
    renderTimelineList(document.getElementById('cd-timeline-list'), caseRecord.events, { showVisibilityBadge: true, viewerRole: user.primaryRole });

    // Evidence tab
    renderEvidenceTableRows(document.getElementById('cd-ev-tbody'), caseRecord.evidence, { user, canVerify: true, resultBannerEl: document.getElementById('cd-ev-result-banner'), onVerified: render });

    // Visits tab
    const schedBtn = document.getElementById('cd-sched-visit');
    if (schedBtn) schedBtn.classList.toggle('tv-hidden', !hasRole(user, 'POLICE_OFFICER', 'OC'));
    renderVisitCards(document.getElementById('cd-visits-list'), caseRecord.visits, { mode: 'OFFICER', user, onUpdated: render });

    // FIR tab
    const addFirBtn = document.getElementById('cd-add-fir');
    if (addFirBtn) addFirBtn.classList.toggle('tv-hidden', !hasPermission(user, 'fir:manage'));
    document.getElementById('cd-fir-tbody').innerHTML = caseRecord.firRecords.length
      ? caseRecord.firRecords
          .map((f) => `<tr><td>${renderReferencePill(f.firNumber)}</td><td class="mono" style="font-size:0.8rem;">${escapeHtml(formatDate(f.registrationDate))}</td><td>${escapeHtml(getUserById(state, f.recordingOfficerId)?.fullName || 'Officer')}</td><td>${renderStatusStamp(f.status)}</td><td style="font-size:0.84rem;">${escapeHtml(f.officialReferenceDetails)}</td><td>${hasPermission(user, 'fir:manage') ? `<button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-edit-fir="${escapeHtml(f.id)}">Amend</button>` : ''}</td></tr>`)
          .join('')
      : `<tr><td colspan="6" style="text-align:center;color:var(--secondary-text);">No FIR reference record has been attached to this case.</td></tr>`;

    document.querySelectorAll('[data-edit-fir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingFirId = btn.getAttribute('data-edit-fir');
        const fir = caseRecord.firRecords.find((f) => f.id === editingFirId);
        if (!fir) return;
        document.getElementById('mef-status').value = fir.status;
        document.getElementById('mef-details').value = fir.officialReferenceDetails;
        document.getElementById('mef-notes').value = fir.notes || '';
        openHtmlModal('edit-fir-modal');
      });
    });

    // Notes tab
    document.getElementById('cd-notes-list').innerHTML = caseRecord.notes
      .map((n) => `<div style="border-top:var(--border-hairline);padding-top:0.6rem;margin-top:0.6rem;"><div style="font-size:0.9rem;">${escapeHtml(n.content)}</div><div class="mono" style="font-size:0.75rem;color:var(--secondary-text);margin-top:2px;">${escapeHtml(getUserById(state, n.authorId)?.fullName || 'Officer')} · ${escapeHtml(formatDateTime(n.createdAt))}</div></div>`)
      .join('');

    // Activity & SLA tab
    if (caseRecord.deadline) {
      document.getElementById('sla-policy-name').textContent = caseRecord.deadline.slaConfig?.name || 'Configured Demo SLA';
      document.getElementById('sla-policy-status').innerHTML = renderSlaBadge(caseRecord.deadline.escalationStatus, caseRecord.deadline.deadlineDate);
      document.getElementById('sla-policy-reminder').textContent = formatDateTime(caseRecord.deadline.reminderAt);
      document.getElementById('sla-policy-level').textContent = `Level ${caseRecord.deadline.escalationLevel}`;
    }
    const auditLogs = state.auditLogs.filter((l) => l.entityId === caseRecord.id || l.entityReference === caseRecord.caseReferenceId);
    renderAuditTableRows(document.getElementById('cd-audit-tbody'), auditLogs);

    wireCopyButtons(document.getElementById('case-content'));
    switchTab(activeTab);
  };

  // Wire static buttons & forms
  document.getElementById('cd-status-btn')?.addEventListener('click', () => {
    const c = getAuthorizedCaseById(user, id).caseRecord;
    if (c) document.getElementById('ms-status').value = c.status;
    document.getElementById('ms-close-wrap').classList.toggle('tv-hidden', document.getElementById('ms-status').value !== 'CLOSED');
    openHtmlModal('status-modal');
  });
  document.getElementById('ms-status').addEventListener('change', (e) => {
    document.getElementById('ms-close-wrap').classList.toggle('tv-hidden', e.target.value !== 'CLOSED');
  });
  document.getElementById('m-status-form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      updateCaseStatus({
        user,
        caseId: id,
        status: document.getElementById('ms-status').value,
        visibility: document.getElementById('ms-vis').value,
        description: document.getElementById('ms-desc').value,
        closedReason: document.getElementById('ms-close-reason').value
      });
      closeHtmlModal('status-modal');
      e.target.reset();
      showToast('Case Status Updated', 'Status updated and audited.', 'success');
      render();
    } catch (err) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Error', 'error');
    }
  });

  document.getElementById('cd-assign-btn')?.addEventListener('click', () => openHtmlModal('assign-modal'));
  document.getElementById('m-assign-form').addEventListener('submit', (e) => {
    e.preventDefault();
    assignCaseOfficer({ user, caseId: id, officerId: assignSel.value, reason: document.getElementById('ma-reason').value });
    closeHtmlModal('assign-modal');
    showToast('Case Assigned', 'Investigating officer assignment recorded.', 'success');
    render();
  });

  document.getElementById('cd-link-comp')?.addEventListener('click', () => {
    const mlComp = document.getElementById('ml-comp');
    mlComp.innerHTML = `<option value="">-- Select Complaint --</option>` + listAuthorizedComplaints(user).filter((c) => !c.caseId && c.status !== 'REJECTED' && c.status !== 'CLOSED').map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.referenceId)} — ${escapeHtml(c.subject)}</option>`).join('');
    openHtmlModal('link-modal');
  });
  document.getElementById('m-link-form').addEventListener('submit', (e) => {
    e.preventDefault();
    linkComplaintToCase({ user, caseId: id, complaintId: document.getElementById('ml-comp').value });
    closeHtmlModal('link-modal');
    showToast('Complaint Linked', 'Complaint linked to this case.', 'success');
    render();
  });

  document.getElementById('cd-event-form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      addCaseEvent({
        user,
        caseId: id,
        title: document.getElementById('ce-title').value,
        visibility: document.getElementById('ce-vis').value,
        newCaseStatus: document.getElementById('ce-status').value,
        description: document.getElementById('ce-desc').value
      });
      e.target.reset();
      showToast('Timeline Updated', 'Investigation event recorded.', 'success');
      render();
    } catch (err) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Unable to record timeline event', 'error');
    }
  });

  document.getElementById('cd-upload-ev').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateEvidenceFile(file);
    if (!check.ok) return showToast('File Rejected', check.error, 'error');
    const hash = await computeFileSha256(file);
    saveEvidenceMetadata({ user, file, sha256Hash: hash, description: 'Officer evidence record', caseId: id });
    showToast('Evidence Hash Saved', `SHA-256 computed for ${file.name}.`, 'success');
    render();
  });

  document.getElementById('cd-sched-visit')?.addEventListener('click', () => {
    document.getElementById('mv-dt').value = new Date(Date.now() + 3600000).toISOString().slice(0, 16);
    openHtmlModal('visit-modal');
  });
  document.getElementById('m-visit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    scheduleCaseVisit({ user, caseId: id, purpose: document.getElementById('mv-purpose').value, scheduledAt: document.getElementById('mv-dt').value, notes: document.getElementById('mv-notes').value });
    closeHtmlModal('visit-modal');
    e.target.reset();
    showToast('Visit Scheduled', 'Field verification visit created.', 'success');
    render();
  });

  document.getElementById('cd-add-fir')?.addEventListener('click', () => openHtmlModal('fir-modal'));
  document.getElementById('m-fir-form').addEventListener('submit', (e) => {
    e.preventDefault();
    createFirRecord({ user, caseId: id, firNumber: document.getElementById('mf-num').value, officialReferenceDetails: document.getElementById('mf-details').value, notes: document.getElementById('mf-notes').value });
    closeHtmlModal('fir-modal');
    e.target.reset();
    showToast('FIR Reference Recorded', 'FIR reference entry added to case.', 'success');
    render();
  });

  document.getElementById('m-edit-fir-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editingFirId) return;
    updateFirRecord({ user, firId: editingFirId, status: document.getElementById('mef-status').value, officialReferenceDetails: document.getElementById('mef-details').value, notes: document.getElementById('mef-notes').value });
    closeHtmlModal('edit-fir-modal');
    showToast('FIR Updated', 'FIR record amended and audited.', 'success');
    render();
  });

  document.getElementById('cd-note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const txtEl = document.getElementById('cd-note-txt');
    if (!txtEl.value.trim()) return;
    addCaseInternalNote({ user, caseId: id, content: txtEl.value });
    txtEl.value = '';
    showToast('Internal Note Saved', 'Note recorded inside restricted case ledger.', 'success');
    render();
  });

  render();
}

function initEvidenceVault(user) {
  const searchEl = document.getElementById('ev-search');
  const render = () => {
    const state = getState();
    const authCaseIds = new Set(listAuthorizedCases(user).map((c) => c.id));
    const authCompIds = new Set(listAuthorizedComplaints(user).map((c) => c.id));
    let items = state.evidence.filter((ev) => authCaseIds.has(ev.caseId) || authCompIds.has(ev.complaintId));
    const q = searchEl.value.trim().toLowerCase();
    if (q) {
      items = items.filter((ev) => ev.evidenceReferenceId.toLowerCase().includes(q) || ev.originalFilename.toLowerCase().includes(q) || ev.sha256Hash.toLowerCase().includes(q));
    }
    renderEvidenceTableRows(document.getElementById('ev-tbody'), items, { user, canVerify: true, resultBannerEl: document.getElementById('ev-result-banner'), onVerified: render });
  };
  searchEl.addEventListener('input', render);
  render();
}

function initPoliceVisits(user) {
  const render = () => {
    const state = getState();
    const authCaseIds = new Set(listAuthorizedCases(user).map((c) => c.id));
    const visits = state.visits.filter((v) => v.officerId === user.id || authCaseIds.has(v.caseId)).sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
    renderVisitCards(document.getElementById('pv-list'), visits, { mode: 'OFFICER', user, onUpdated: render });
  };
  render();
}

/* --------------------------------------------------------------------------
   6. OC & Senior Authority Oversight Pages
   -------------------------------------------------------------------------- */

function initOcAssignments(user) {
  wireHtmlModalClose('oc-assign-modal');
  let selectedCaseId = null;

  const render = () => {
    const state = getState();
    const cases = listAuthorizedCases(user);
    const officers = state.users.filter((u) => u.isActive && u.roles.includes('POLICE_OFFICER'));

    document.getElementById('oca-tbody').innerHTML = cases
      .map(
        (c) => `
        <tr>
          <td>${renderReferencePill(c.caseReferenceId)}</td>
          <td><a href="case-detail.html?id=${encodeURIComponent(c.id)}" style="font-weight:600;">${escapeHtml(c.title)}</a></td>
          <td>${renderStatusStamp(c.status)}</td>
          <td>${c.assignedOfficer ? escapeHtml(c.assignedOfficer.fullName) : `<span style="color:var(--amber);font-weight:600;">Unassigned</span>`}</td>
          <td><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-oc-assign="${escapeHtml(c.id)}">${c.assignedOfficer ? 'Reassign' : 'Assign'}</button></td>
        </tr>
      `
      )
      .join('');

    document.querySelectorAll('[data-oc-assign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCaseId = btn.getAttribute('data-oc-assign');
        const c = cases.find((x) => x.id === selectedCaseId);
        if (!c) return;
        document.getElementById('oc-assign-title').textContent = `Assign Case ${c.caseReferenceId}`;
        const sel = document.getElementById('oca-off');
        sel.innerHTML = `<option value="">-- Select Officer --</option>` + officers.map((o) => {
          const count = state.cases.filter((cs) => cs.assignedOfficerId === o.id && cs.status !== 'CLOSED').length;
          return `<option value="${escapeHtml(o.id)}" ${c.assignedOfficerId === o.id ? 'selected' : ''}>${escapeHtml(o.fullName)} (${escapeHtml(o.badgeNumber || 'Staff')}) — ${count} active</option>`;
        }).join('');
        openHtmlModal('oc-assign-modal');
      });
    });
  };

  document.getElementById('m-oc-assign-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedCaseId) return;
    assignCaseOfficer({ user, caseId: selectedCaseId, officerId: document.getElementById('oca-off').value, reason: document.getElementById('oca-reason').value });
    closeHtmlModal('oc-assign-modal');
    document.getElementById('oca-reason').value = '';
    showToast('Case Assigned', 'Officer assignment recorded.', 'success');
    render();
  });

  render();
}

function initEscalationsPage(user) {
  const filterEl = document.getElementById('esc-filter');
  const render = () => {
    const state = getState();
    const authCaseIds = new Set(listAuthorizedCases(user).map((c) => c.id));
    let items = state.escalationAlerts.filter((a) => authCaseIds.has(a.caseId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (filterEl.value) items = items.filter((a) => a.status === filterEl.value);

    document.getElementById('esc-empty').classList.toggle('tv-hidden', items.length > 0);
    document.getElementById('esc-table-wrap').classList.toggle('tv-hidden', items.length === 0);
    document.getElementById('esc-tbody').innerHTML = items
      .map((a) => {
        const cs = state.cases.find((c) => c.id === a.caseId);
        const st = cs ? state.stations.find((s) => s.id === cs.stationId) : null;
        const off = cs?.assignedOfficerId ? getUserById(state, cs.assignedOfficerId) : null;
        return `
          <tr>
            <td><a href="case-detail.html?id=${encodeURIComponent(a.caseId)}">${renderReferencePill(cs?.caseReferenceId || a.caseId)}</a><div style="font-size:0.78rem;color:var(--secondary-text);margin-top:2px;">${escapeHtml(st?.name || '')} · ${escapeHtml(off?.fullName || 'Unassigned')}</div></td>
            <td class="mono" style="font-size:0.78rem;"><strong>${escapeHtml(a.alertType)}</strong> · L${a.level}<div style="color:var(--secondary-text);">${escapeHtml(a.targetRole)}</div></td>
            <td style="font-size:0.84rem;max-width:340px;">${escapeHtml(a.message)}</td>
            <td>${renderStatusStamp(a.status)}</td>
            <td class="mono" style="font-size:0.77rem;">${escapeHtml(formatDateTime(a.createdAt))}</td>
            <td>${a.status === 'OPEN' ? `<button type="button" class="tv-btn tv-btn-primary tv-btn-sm" data-esc-ack="${escapeHtml(a.id)}">Acknowledge</button>` : `<span style="font-size:0.78rem;color:var(--secondary-text);">Reviewed</span>`}</td>
          </tr>
        `;
      })
      .join('');

    document.querySelectorAll('[data-esc-ack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const alertId = btn.getAttribute('data-esc-ack');
        updateState((s) => {
          const item = s.escalationAlerts.find((x) => x.id === alertId);
          if (item) {
            item.status = 'ACKNOWLEDGED';
            item.acknowledgedById = user.id;
            item.acknowledgedAt = new Date().toISOString();
            appendAudit(s, { actor: user, action: 'ESCALATION_ACKNOWLEDGED', entityType: 'Case', entityId: item.caseId, entityReference: s.cases.find((c) => c.id === item.caseId)?.caseReferenceId || null });
          }
        });
        showToast('Escalation Acknowledged', 'Recorded in audit log.', 'success');
        render();
      });
    });
  };

  filterEl.addEventListener('change', render);
  document.getElementById('esc-run-sla').addEventListener('click', () => {
    runSlaMonitoringCycle(user);
    showToast('SLA Cycle Run', 'Refreshed configured demo deadline alerts.', 'info');
    render();
  });
  render();
}

function initAccountabilityDashboard(user, basePath) {
  const stateInit = getState();
  const stSel = document.getElementById('f-station');
  if (stSel) {
    stateInit.stations.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      stSel.appendChild(opt);
    });
  }
  const offSel = document.getElementById('f-officer');
  stateInit.users
    .filter((u) => u.roles.includes('POLICE_OFFICER') && (basePath !== 'oc' || !user.stationId || u.stationId === user.stationId))
    .forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.fullName;
      offSel.appendChild(opt);
    });

  const render = () => {
    const state = getState();
    let cases = listAuthorizedCases(user);
    if (stSel && stSel.value) cases = cases.filter((c) => c.stationId === stSel.value);
    const catVal = document.getElementById('f-category').value;
    if (catVal) cases = cases.filter((c) => c.category === catVal);
    if (offSel.value) cases = cases.filter((c) => c.assignedOfficerId === offSel.value);
    const lvlVal = document.getElementById('f-level').value;
    if (lvlVal) cases = cases.filter((c) => String(c.deadline?.escalationLevel || 0) === lvlVal);

    let complaints = listAuthorizedComplaints(user);
    if (stSel && stSel.value) complaints = complaints.filter((c) => c.stationId === stSel.value);
    if (catVal) complaints = complaints.filter((c) => c.category === catVal);

    const caseIdSet = new Set(cases.map((c) => c.id));
    const compIdSet = new Set(complaints.map((c) => c.id));
    document.getElementById('kpi-complaints').textContent = String(complaints.length);
    document.getElementById('kpi-active').textContent = String(cases.filter((c) => c.status !== 'CLOSED').length);
    document.getElementById('kpi-nearing').textContent = String(cases.filter((c) => c.deadline?.escalationStatus === 'APPROACHING_DEADLINE').length);
    document.getElementById('kpi-overdue').textContent = String(cases.filter((c) => c.deadline?.escalationStatus === 'OVERDUE').length);
    document.getElementById('kpi-escalated').textContent = String(cases.filter((c) => c.deadline?.escalationStatus === 'ESCALATED').length);
    const mismatches = state.evidence.filter((e) => e.lastVerificationResult === 'MISMATCH' && (caseIdSet.has(e.caseId) || compIdSet.has(e.complaintId))).length;
    const misEl = document.getElementById('kpi-mismatch');
    misEl.textContent = String(mismatches);
    misEl.style.color = mismatches > 0 ? 'var(--danger)' : 'var(--success)';

    const overdueList = cases.filter((c) => c.status !== 'CLOSED' && c.deadline && ['APPROACHING_DEADLINE', 'OVERDUE', 'ESCALATED'].includes(c.deadline.escalationStatus));
    document.getElementById('acc-overdue-tbody').innerHTML = overdueList.length
      ? overdueList.map((c) => `<tr><td>${renderReferencePill(c.caseReferenceId)}<div style="font-weight:600;font-size:0.84rem;margin-top:3px;">${escapeHtml(c.title)}</div></td><td style="font-size:0.82rem;">${escapeHtml(c.assignedOfficer?.fullName || 'Unassigned')}</td><td>${renderSlaBadge(c.deadline.escalationStatus, c.deadline.deadlineDate)}</td><td><a href="case-detail.html?id=${encodeURIComponent(c.id)}" class="tv-btn tv-btn-secondary tv-btn-sm">Inspect</a></td></tr>`).join('')
      : `<tr><td colspan="4" style="text-align:center;color:var(--success);">No approaching, overdue, or escalated cases match filters.</td></tr>`;

    const counts = {};
    cases.forEach((c) => { counts[c.status] = (counts[c.status] || 0) + 1; });
    const dist = Object.entries(counts);
    const maxDist = Math.max(...dist.map(([, cnt]) => cnt), 1);
    document.getElementById('acc-dist-list').innerHTML = dist.length
      ? dist.map(([status, cnt]) => `<div><div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:3px;">${renderStatusStamp(status)}<strong class="mono">${cnt}</strong></div><div class="tv-dist-bar-bg"><div class="tv-dist-bar-fill" style="width:${Math.round((cnt / maxDist) * 100)}%;"></div></div></div>`).join('')
      : `<p style="margin:0;color:var(--secondary-text);">No cases match current filters.</p>`;

    const scopedOfficers = state.users.filter((u) => {
      if (!u.roles.includes('POLICE_OFFICER')) return false;
      if (basePath === 'oc' && user.stationId && u.stationId !== user.stationId) return false;
      if (stSel && stSel.value && u.stationId !== stSel.value) return false;
      if (offSel.value && u.id !== offSel.value) return false;
      return true;
    });
    document.getElementById('acc-officer-tbody').innerHTML = scopedOfficers
      .map((o) => `<tr><td><strong>${escapeHtml(o.fullName)}</strong><div class="mono" style="font-size:0.74rem;color:var(--secondary-text);">${escapeHtml(o.badgeNumber || '')}</div></td><td style="font-size:0.82rem;">${escapeHtml(state.stations.find((s) => s.id === o.stationId)?.name || '—')}</td><td class="mono" style="font-weight:700;">${cases.filter((c) => c.assignedOfficerId === o.id && c.status !== 'CLOSED').length}</td></tr>`)
      .join('');

    const scopedStations = state.stations.filter((s) => {
      if (basePath === 'oc' && user.stationId && s.id !== user.stationId) return false;
      if (stSel && stSel.value && s.id !== stSel.value) return false;
      return true;
    });
    document.getElementById('acc-station-tbody').innerHTML = scopedStations
      .map((s) => `<tr><td class="mono">${escapeHtml(s.code)}</td><td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.district)}</td><td class="mono">${complaints.filter((c) => c.stationId === s.id).length}</td><td class="mono">${cases.filter((c) => c.stationId === s.id).length}</td></tr>`)
      .join('');
  };

  document.getElementById('tv-run-sla-btn').addEventListener('click', () => {
    const res = runSlaMonitoringCycle(user);
    showToast('SLA Check Completed', `Checked ${res.checked} active cases (${res.remindersCreated} reminders, ${res.overdueCreated} overdue, ${res.escalationsCreated} escalations).`, 'success');
    render();
  });
  [stSel, document.getElementById('f-category'), offSel, document.getElementById('f-level')].forEach((el) => el?.addEventListener('change', render));
  render();
}

function initSeniorStations() {
  const state = getState();
  document.getElementById('ss-tbody').innerHTML = state.stations
    .map((s) => {
      const contactHtml = s.ocPhone
        ? `<div class="mono" style="font-size:0.76rem;color:var(--secondary-text);">OC: ${escapeHtml(s.ocPhone)} · Inv: ${escapeHtml(s.inspectorInvestigationPhone || '—')} · Duty: ${escapeHtml(s.dutyOfficerPhone || s.phone || '—')}</div>${s.email ? `<div class="mono" style="font-size:0.74rem;color:var(--deep-teal);">${escapeHtml(s.email)}</div>` : ''}`
        : `<div class="mono" style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(s.phone || '—')}</div>`;
      return `<tr><td class="mono">${escapeHtml(s.code)}</td><td><strong>${escapeHtml(s.name)}</strong><div style="font-size:0.77rem;color:var(--secondary-text);">${escapeHtml(s.address || '')}</div></td><td><div>${escapeHtml(s.division || s.district)}</div>${contactHtml}</td><td class="mono">${state.users.filter((u) => u.stationId === s.id).length}</td><td class="mono">${state.complaints.filter((c) => c.stationId === s.id).length}</td><td class="mono">${state.cases.filter((c) => c.stationId === s.id).length}</td></tr>`;
    })
    .join('');
}

function initSeniorOfficers() {
  const state = getState();
  document.getElementById('so-tbody').innerHTML = state.users
    .filter((u) => u.roles.includes('POLICE_OFFICER') || u.roles.includes('OC') || u.roles.includes('SENIOR_AUTHORITY'))
    .map((o) => {
      const stnName = state.stations.find((s) => s.id === o.stationId)?.name || o.division || 'Gulshan Division, DMP';
      const sourceTag = o.profileType === 'VERIFIED_PUBLIC_APPOINTMENT' ? 'Official DMP Order Record' : 'Demo Supporting Staff';
      return `<tr><td><strong>${escapeHtml(o.fullName)}</strong><div style="font-size:0.74rem;color:var(--secondary-text);">${escapeHtml(sourceTag)} · <span class="mono">${escapeHtml(o.mobile || '')}</span></div></td><td class="mono">${escapeHtml(o.badgeNumber || '—')}</td><td>${escapeHtml(o.designation || 'Officer')}</td><td>${escapeHtml(stnName)}</td><td class="mono" style="font-weight:700;">${state.cases.filter((c) => (c.assignedOfficerId === o.id || c.supervisingOfficerId === o.id) && c.status !== 'CLOSED').length}</td></tr>`;
    })
    .join('');
}

function initSeniorConfidentialQueue(user) {
  if (!canReviewConfidential(user)) return;
  let selectedId = null;

  const render = () => {
    const state = getState();
    const items = [...state.confidentialReports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    document.getElementById('sc-empty').classList.toggle('tv-hidden', items.length > 0);
    document.getElementById('sc-split').classList.toggle('tv-hidden', items.length === 0);

    document.getElementById('sc-tbody').innerHTML = items
      .map((r) => `<tr><td>${renderReferencePill(r.referenceId)}</td><td>${escapeHtml(r.category)}</td><td>${renderStatusStamp(r.status)}</td><td class="mono" style="font-size:0.77rem;">${escapeHtml(formatDate(r.createdAt))}</td><td><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-open-sconf="${escapeHtml(r.id)}">Open</button></td></tr>`)
      .join('');

    document.querySelectorAll('[data-open-sconf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.getAttribute('data-open-sconf');
        const rep = state.confidentialReports.find((r) => r.id === selectedId);
        if (rep) {
          updateState((s) => appendAudit(s, { actor: user, action: 'CONFIDENTIAL_REPORT_ACCESSED', entityType: 'ConfidentialComplaint', entityId: rep.id, entityReference: rep.referenceId }));
        }
        render();
      });
    });

    const detail = selectedId ? items.find((r) => r.id === selectedId) : null;
    const detailCard = document.getElementById('sc-detail-card');
    if (detail) {
      detailCard.classList.remove('tv-hidden');
      const reporter = getUserById(state, detail.reporterId);
      document.getElementById('sc-detail-ref').innerHTML = renderReferencePill(detail.referenceId, true);
      document.getElementById('sc-detail-reporter').textContent = `${reporter?.fullName || 'Citizen'} (${reporter?.mobile || '—'})`;
      document.getElementById('sc-detail-desc').textContent = detail.description;
      document.getElementById('sc-status').value = detail.status;
      document.getElementById('sc-history-list').innerHTML = (detail.reviews || [])
        .map((rev) => `<div style="font-size:0.82rem;padding:0.45rem 0;border-bottom:1px solid #ECEFEA;"><div><strong>${escapeHtml(rev.actionType)}</strong> → ${escapeHtml(rev.statusAfter)}</div><div>${escapeHtml(rev.internalNotes)}</div><div class="mono" style="font-size:0.73rem;color:var(--secondary-text);">${escapeHtml(getUserById(state, rev.reviewerId)?.fullName || 'Reviewer')} · ${escapeHtml(formatDateTime(rev.createdAt))}</div></div>`)
        .join('');
      wireCopyButtons(detailCard);
    } else {
      detailCard.classList.add('tv-hidden');
    }
  };

  document.getElementById('sc-review-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedId) return;
    const statusAfter = document.getElementById('sc-status').value;
    const actionType = document.getElementById('sc-action').value.trim();
    const internalNotes = document.getElementById('sc-notes').value.trim();
    updateState((s) => {
      const target = s.confidentialReports.find((r) => r.id === selectedId);
      if (!target) return;
      target.status = statusAfter;
      target.assignedReviewerId = user.id;
      target.updatedAt = new Date().toISOString();
      target.reviews = target.reviews || [];
      target.reviews.unshift({ id: generateId('crev'), reviewerId: user.id, actionType, internalNotes, statusAfter, createdAt: new Date().toISOString() });
      pushNotification(s, { recipientId: target.reporterId, title: `Confidential Report Update (${target.referenceId})`, message: `Status updated to ${statusAfter.replace(/_/g, ' ')}.`, category: 'CONFIDENTIAL_REPORT', relatedType: 'CONFIDENTIAL_REPORT', relatedId: target.id, relatedReference: target.referenceId });
      appendAudit(s, { actor: user, action: 'CONFIDENTIAL_REPORT_REVIEWED', entityType: 'ConfidentialComplaint', entityId: target.id, entityReference: target.referenceId, metadata: { statusAfter, actionType } });
    });
    document.getElementById('sc-notes').value = '';
    showToast('Confidential Review Recorded', 'Access & status change logged.', 'success');
    render();
  });

  render();
}

function initAuditLogs() {
  const searchEl = document.getElementById('aud-search');
  const entityEl = document.getElementById('aud-entity');
  const render = () => {
    const state = getState();
    let logs = [...state.auditLogs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const q = searchEl.value.trim().toLowerCase();
    if (q) logs = logs.filter((l) => l.action.toLowerCase().includes(q) || (l.entityReference || '').toLowerCase().includes(q) || l.actorRole.toLowerCase().includes(q));
    if (entityEl.value) logs = logs.filter((l) => l.entityType === entityEl.value);
    renderAuditTableRows(document.getElementById('aud-tbody'), logs);
  };
  searchEl.addEventListener('input', render);
  entityEl.addEventListener('change', render);
  render();
}

/* --------------------------------------------------------------------------
   7. System Administrator Pages
   -------------------------------------------------------------------------- */

function initAdminDashboard() {
  wireHtmlModalClose('reset-confirm-modal');
  const renderCounts = () => {
    const state = getState();
    document.getElementById('adm-users-cnt').textContent = String(state.users.length);
    document.getElementById('adm-comp-cnt').textContent = String(state.complaints.length);
    document.getElementById('adm-case-cnt').textContent = String(state.cases.length);
    document.getElementById('adm-audit-cnt').textContent = String(state.auditLogs.length);
  };
  document.getElementById('tv-reset-demo-btn').addEventListener('click', () => openHtmlModal('reset-confirm-modal'));
  document.getElementById('confirm-reset-ok').addEventListener('click', () => {
    resetDemoData();
    closeHtmlModal('reset-confirm-modal');
    showToast('Demo Data Reset', 'Restored initial fictional demonstration records.', 'success');
    renderCounts();
  });
  renderCounts();
}

function initAdminUsers(user) {
  ['create-user-modal', 'edit-user-modal', 'toggle-user-modal'].forEach(wireHtmlModalClose);
  let editId = null;
  let toggleId = null;

  const populateStationSelects = () => {
    const state = getState();
    const opts = `<option value="">None</option>` + state.stations.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');
    document.getElementById('cu-stn').innerHTML = opts;
    document.getElementById('eu-stn').innerHTML = opts;
  };
  populateStationSelects();

  const render = () => {
    const state = getState();
    const q = document.getElementById('au-search').value.trim().toLowerCase();
    const roleFilter = document.getElementById('au-role').value;
    let users = [...state.users];
    if (q) users = users.filter((u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.mobile.toLowerCase().includes(q) || (u.badgeNumber || '').toLowerCase().includes(q));
    if (roleFilter) users = users.filter((u) => u.roles.includes(roleFilter));

    document.getElementById('au-tbody').innerHTML = users
      .map((u) => {
        const st = u.stationId ? state.stations.find((s) => s.id === u.stationId) : null;
        const roleNames = u.roles.map((rn) => state.roles.find((r) => r.name === rn)?.displayName || rn).join(', ');
        return `
          <tr>
            <td><div style="font-weight:600;">${escapeHtml(u.fullName)}</div><div class="mono" style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(u.email)} · ${escapeHtml(u.mobile)}</div></td>
            <td style="font-size:0.82rem;">${escapeHtml(roleNames)}</td>
            <td style="font-size:0.82rem;"><div>${escapeHtml(st?.name || '—')}</div>${u.badgeNumber ? `<div class="mono" style="font-size:0.74rem;">${escapeHtml(u.badgeNumber)}</div>` : ''}</td>
            <td>${renderStatusStamp(u.isActive ? 'ACTIVE' : 'CANCELLED')}</td>
            <td><div style="display:flex;gap:0.4rem;"><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-au-edit="${escapeHtml(u.id)}">Role / Station</button><button type="button" class="tv-btn tv-btn-sm ${u.isActive ? 'tv-btn-danger' : 'tv-btn-primary'}" data-au-toggle="${escapeHtml(u.id)}">${u.isActive ? 'Deactivate' : 'Activate'}</button></div></td>
          </tr>
        `;
      })
      .join('');

    document.querySelectorAll('[data-au-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editId = btn.getAttribute('data-au-edit');
        const target = state.users.find((u) => u.id === editId);
        if (!target) return;
        document.getElementById('eu-role').value = target.primaryRole;
        document.getElementById('eu-stn').value = target.stationId || '';
        openHtmlModal('edit-user-modal');
      });
    });

    document.querySelectorAll('[data-au-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleId = btn.getAttribute('data-au-toggle');
        const target = state.users.find((u) => u.id === toggleId);
        if (!target) return;
        if (target.id === user.id) return showToast('Blocked', 'You cannot deactivate your own active admin session.', 'error');
        document.getElementById('toggle-user-msg').textContent = `Are you sure you want to ${target.isActive ? 'deactivate' : 'activate'} ${target.fullName}?`;
        openHtmlModal('toggle-user-modal');
      });
    });
  };

  document.getElementById('au-search').addEventListener('input', render);
  document.getElementById('au-role').addEventListener('change', render);
  document.getElementById('au-create-btn').addEventListener('click', () => openHtmlModal('create-user-modal'));

  document.getElementById('m-create-usr').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('cu-email').value.trim().toLowerCase();
    if (getState().users.some((u) => u.email.toLowerCase() === email)) return showToast('Duplicate Email', 'Account already exists.', 'error');
    const role = document.getElementById('cu-role').value;
    updateState((s) => {
      const newUser = { id: generateId('usr'), fullName: document.getElementById('cu-name').value.trim(), email, mobile: document.getElementById('cu-mobile').value.trim(), password: document.getElementById('cu-pw').value, address: null, badgeNumber: document.getElementById('cu-badge').value.trim() || null, designation: document.getElementById('cu-desig').value.trim() || null, stationId: document.getElementById('cu-stn').value || null, roles: [role], primaryRole: role, isActive: true, createdAt: new Date().toISOString() };
      s.users.push(newUser);
      appendAudit(s, { actor: user, action: 'ADMIN_USER_CREATED', entityType: 'User', entityId: newUser.id, entityReference: newUser.email });
    });
    closeHtmlModal('create-user-modal');
    e.target.reset();
    showToast('User Created', 'Demo account provisioned and audited.', 'success');
    render();
  });

  document.getElementById('m-edit-usr').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editId) return;
    const nextRole = document.getElementById('eu-role').value;
    const nextStn = document.getElementById('eu-stn').value || null;
    updateState((s) => {
      const u = s.users.find((x) => x.id === editId);
      if (u) { u.roles = [nextRole]; u.primaryRole = nextRole; u.stationId = nextStn; appendAudit(s, { actor: user, action: 'ADMIN_USER_UPDATED', entityType: 'User', entityId: u.id, entityReference: u.email, metadata: { nextRole } }); }
    });
    closeHtmlModal('edit-user-modal');
    showToast('Account Updated', 'Role and station assignment saved.', 'success');
    render();
  });

  document.getElementById('toggle-user-ok').addEventListener('click', () => {
    if (!toggleId) return;
    updateState((s) => {
      const u = s.users.find((x) => x.id === toggleId);
      if (u) { u.isActive = !u.isActive; appendAudit(s, { actor: user, action: u.isActive ? 'ADMIN_USER_ACTIVATED' : 'ADMIN_USER_DEACTIVATED', entityType: 'User', entityId: u.id, entityReference: u.email }); }
    });
    closeHtmlModal('toggle-user-modal');
    showToast('Account Status Updated', 'Changes saved.', 'success');
    render();
  });

  render();
}

function initAdminRoles(user) {
  wireHtmlModalClose('roles-confirm-modal');
  let selectedRoleName = null;
  let draftKeys = [];

  const render = () => {
    const state = getState();
    document.getElementById('ar-tbody').innerHTML = state.roles
      .map((r) => `<tr><td><strong>${escapeHtml(r.displayName)}</strong><div style="font-size:0.78rem;color:var(--secondary-text);">${escapeHtml(r.description)}</div></td><td class="mono">${state.users.filter((u) => u.roles.includes(r.name)).length}</td><td class="mono">${r.permissionKeys.length}</td><td><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-sel-role="${escapeHtml(r.name)}">Configure</button></td></tr>`)
      .join('');

    document.querySelectorAll('[data-sel-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRoleName = btn.getAttribute('data-sel-role');
        const r = state.roles.find((x) => x.name === selectedRoleName);
        draftKeys = r ? [...r.permissionKeys] : [];
        render();
      });
    });

    const selectedRole = selectedRoleName ? state.roles.find((r) => r.name === selectedRoleName) : null;
    document.getElementById('ar-empty-hint').classList.toggle('tv-hidden', Boolean(selectedRole));
    document.getElementById('ar-matrix-wrap').classList.toggle('tv-hidden', !selectedRole);

    if (selectedRole) {
      document.getElementById('ar-selected-title').textContent = `${selectedRole.displayName} (${selectedRole.name})`;
      document.getElementById('ar-perm-list').innerHTML = state.permissions
        .map((p) => `<label style="display:flex;align-items:flex-start;gap:0.55rem;padding:0.4rem 0.5rem;border-bottom:1px solid #ECEFEA;font-size:0.84rem;cursor:pointer;"><input type="checkbox" data-perm-key="${escapeHtml(p.key)}" ${draftKeys.includes(p.key) ? 'checked' : ''} style="margin-top:3px;" /><div><span class="mono" style="font-weight:600;">${escapeHtml(p.key)}</span><div style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(p.description)}</div></div></label>`)
        .join('');

      document.querySelectorAll('[data-perm-key]').forEach((chk) => {
        chk.addEventListener('change', () => {
          const key = chk.getAttribute('data-perm-key');
          if (chk.checked && !draftKeys.includes(key)) draftKeys.push(key);
          if (!chk.checked) draftKeys = draftKeys.filter((k) => k !== key);
        });
      });
    }
  };

  document.getElementById('ar-save-btn').addEventListener('click', () => openHtmlModal('roles-confirm-modal'));
  document.getElementById('ar-confirm-ok').addEventListener('click', () => {
    if (!selectedRoleName) return;
    updateState((s) => {
      const r = s.roles.find((x) => x.name === selectedRoleName);
      if (r) { r.permissionKeys = [...draftKeys]; appendAudit(s, { actor: user, action: 'ROLE_PERMISSIONS_UPDATED', entityType: 'Role', entityId: r.id, entityReference: r.name, metadata: { count: draftKeys.length } }); }
    });
    closeHtmlModal('roles-confirm-modal');
    showToast('Permissions Updated', 'RBAC permissions saved.', 'success');
    render();
  });

  render();
}

function initAdminStations(user) {
  ['add-station-modal', 'edit-station-modal'].forEach(wireHtmlModalClose);
  let editId = null;

  const render = () => {
    const state = getState();
    document.getElementById('as-tbody').innerHTML = state.stations
      .map((s) => `<tr><td class="mono">${escapeHtml(s.code)}</td><td><strong>${escapeHtml(s.name)}</strong></td><td style="font-size:0.84rem;"><div>${escapeHtml(s.district)}</div><div style="color:var(--secondary-text);font-size:0.77rem;">${escapeHtml(s.address)}</div></td><td class="mono" style="font-size:0.82rem;">${state.users.filter((u) => u.stationId === s.id).length} officers · ${state.cases.filter((c) => c.stationId === s.id).length} cases</td><td>${renderStatusStamp(s.isActive ? 'ACTIVE' : 'CANCELLED')}</td><td><div style="display:flex;gap:0.4rem;"><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-as-edit="${escapeHtml(s.id)}">Edit</button><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-as-toggle="${escapeHtml(s.id)}">${s.isActive ? 'Deactivate' : 'Activate'}</button></div></td></tr>`)
      .join('');

    document.querySelectorAll('[data-as-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editId = btn.getAttribute('data-as-edit');
        const st = state.stations.find((x) => x.id === editId);
        if (!st) return;
        document.getElementById('es-name').value = st.name;
        document.getElementById('es-dist').value = st.district;
        document.getElementById('es-addr').value = st.address;
        document.getElementById('es-phone').value = st.phone || '';
        openHtmlModal('edit-station-modal');
      });
    });

    document.querySelectorAll('[data-as-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-as-toggle');
        updateState((s) => {
          const target = s.stations.find((x) => x.id === sid);
          if (target) { target.isActive = !target.isActive; appendAudit(s, { actor: user, action: 'STATION_STATUS_TOGGLED', entityType: 'PoliceStation', entityId: target.id, entityReference: target.code }); }
        });
        showToast('Station Updated', 'Station active status updated.', 'info');
        render();
      });
    });
  };

  document.getElementById('as-add-btn').addEventListener('click', () => openHtmlModal('add-station-modal'));
  document.getElementById('m-add-stn').addEventListener('submit', (e) => {
    e.preventDefault();
    updateState((s) => {
      const st = { id: generateId('stn'), code: document.getElementById('cs-code').value.trim().toUpperCase(), name: document.getElementById('cs-name').value.trim(), district: document.getElementById('cs-dist').value.trim(), address: document.getElementById('cs-addr').value.trim(), phone: document.getElementById('cs-phone').value.trim() || null, isActive: true };
      s.stations.push(st);
      appendAudit(s, { actor: user, action: 'STATION_CREATED', entityType: 'PoliceStation', entityId: st.id, entityReference: st.code });
    });
    closeHtmlModal('add-station-modal');
    e.target.reset();
    showToast('Station Created', 'Police station added.', 'success');
    render();
  });

  document.getElementById('m-edit-stn').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editId) return;
    updateState((s) => {
      const t = s.stations.find((x) => x.id === editId);
      if (t) { t.name = document.getElementById('es-name').value.trim(); t.district = document.getElementById('es-dist').value.trim(); t.address = document.getElementById('es-addr').value.trim(); t.phone = document.getElementById('es-phone').value.trim() || null; appendAudit(s, { actor: user, action: 'STATION_UPDATED', entityType: 'PoliceStation', entityId: t.id, entityReference: t.code }); }
    });
    closeHtmlModal('edit-station-modal');
    showToast('Station Updated', 'Station details saved.', 'success');
    render();
  });

  render();
}

function initAdminSla(user) {
  wireHtmlModalClose('sla-modal');
  const render = () => {
    const state = getState();
    document.getElementById('sla-tbody').innerHTML = state.slaConfigs
      .map((c) => `<tr><td><strong>${escapeHtml(c.name)}</strong></td><td>${escapeHtml(c.caseCategory)}</td><td class="mono">${c.targetDurationDays} ${escapeHtml(c.basis.toLowerCase().replace('_', ' '))}</td><td class="mono" style="font-size:0.8rem;">Reminder @ ${c.reminderThresholdPct}% · Escalate +${c.escalationThresholdDays}d</td><td>${renderStatusStamp(c.isActive ? 'ACTIVE' : 'CANCELLED')}</td><td><button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-sla-toggle="${escapeHtml(c.id)}">${c.isActive ? 'Disable' : 'Enable'}</button></td></tr>`)
      .join('');

    document.querySelectorAll('[data-sla-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-sla-toggle');
        updateState((s) => {
          const target = s.slaConfigs.find((x) => x.id === sid);
          if (target) { target.isActive = !target.isActive; appendAudit(s, { actor: user, action: 'SLA_CONFIG_TOGGLED', entityType: 'SLAConfig', entityId: target.id, entityReference: target.caseCategory }); }
        });
        render();
      });
    });
  };

  document.getElementById('sla-run-btn').addEventListener('click', () => {
    const res = runSlaMonitoringCycle(user);
    showToast('SLA Monitoring Cycle Complete', `Checked ${res.checked} active cases (${res.escalationsCreated} new escalations).`, 'info');
    render();
  });

  document.getElementById('sla-new-btn').addEventListener('click', () => openHtmlModal('sla-modal'));
  document.getElementById('m-sla-form').addEventListener('submit', (e) => {
    e.preventDefault();
    updateState((s) => {
      const cfg = { id: generateId('sla'), name: document.getElementById('msla-name').value.trim(), caseCategory: document.getElementById('msla-cat').value.trim(), workflowType: 'INVESTIGATION', targetDurationDays: Number(document.getElementById('msla-days').value) || 7, basis: document.getElementById('msla-basis').value, reminderThresholdPct: Number(document.getElementById('msla-rem').value) || 75, escalationThresholdDays: Number(document.getElementById('msla-esc').value) || 2, escalationLevel1Role: 'POLICE_OFFICER', escalationLevel2Role: 'OC', escalationLevel3Role: 'SENIOR_AUTHORITY', isActive: true };
      s.slaConfigs.push(cfg);
      appendAudit(s, { actor: user, action: 'SLA_CONFIG_CREATED', entityType: 'SLAConfig', entityId: cfg.id, entityReference: cfg.caseCategory });
    });
    closeHtmlModal('sla-modal');
    e.target.reset();
    showToast('SLA Policy Saved', 'Configurable demo deadline policy created.', 'success');
    render();
  });

  render();
}

function initAdminSettings(user) {
  wireHtmlModalClose('reset-confirm-modal');
  const render = () => {
    const state = getState();
    document.getElementById('settings-list').innerHTML = state.systemSettings
      .map((item) => `<div class="tv-sheet-padded"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;flex-wrap:wrap;gap:0.5rem;"><strong class="mono">${escapeHtml(item.key)}</strong><span class="mono" style="font-size:0.74rem;color:var(--secondary-text);">Updated: ${escapeHtml(formatDateTime(item.updatedAt))}</span></div><p style="font-size:0.84rem;color:var(--secondary-text);margin-bottom:0.6rem;">${escapeHtml(item.description)}</p><div style="display:flex;gap:0.6rem;align-items:center;"><input type="text" class="tv-input mono" data-set-input="${escapeHtml(item.key)}" value="${escapeHtml(JSON.stringify(item.value))}" /><button type="button" class="tv-btn tv-btn-primary tv-btn-sm" data-set-save="${escapeHtml(item.key)}">Save</button></div></div>`)
      .join('');

    document.querySelectorAll('[data-set-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-set-save');
        const raw = document.querySelector(`[data-set-input="${key}"]`).value;
        let parsed = raw;
        try { parsed = JSON.parse(raw); } catch {}
        updateState((s) => {
          const item = s.systemSettings.find((x) => x.key === key);
          if (item) { item.value = parsed; item.updatedAt = new Date().toISOString(); appendAudit(s, { actor: user, action: 'SYSTEM_SETTING_UPDATED', entityType: 'SystemSetting', entityId: item.id, entityReference: key }); }
        });
        showToast('Setting Saved', `Updated ${key}`, 'success');
        render();
      });
    });
  };

  document.getElementById('set-reset-btn').addEventListener('click', () => openHtmlModal('reset-confirm-modal'));
  document.getElementById('confirm-reset-ok').addEventListener('click', () => {
    resetDemoData();
    closeHtmlModal('reset-confirm-modal');
    showToast('Demo Data Reset', 'Initial fictional demonstration state restored.', 'success');
    render();
  });
  render();
}

function initNotificationsPage(user) {
  const listEl = document.getElementById('notif-list');
  const countEl = document.getElementById('notif-unread-count');
  const markAllBtn = document.getElementById('tv-mark-all-read');
  renderNotificationsInto(listEl, countEl, markAllBtn, user, () => updateTopbarUnreadBadge(user));
}

/* --------------------------------------------------------------------------
   8. Page Dispatcher (Matches body[data-page] to its initializer)
   -------------------------------------------------------------------------- */

const PAGE_SPECS = {
  'public-landing': { auth: false, init: () => wirePublicHeader() },
  'public-about': { auth: false, init: () => wirePublicHeader() },
  'public-track': { auth: false, init: () => { wirePublicHeader(); initTrackPage(); } },
  'public-login': { auth: false, init: () => { wirePublicHeader(); initLoginPage(); } },
  'public-register': { auth: false, init: () => { wirePublicHeader(); initRegisterPage(); } },
  'public-access-denied': { auth: false, init: () => { wirePublicHeader(); initAccessDeniedPage(); } },

  'shared-notifications': { roles: null, init: (u) => initNotificationsPage(u) },

  'citizen-dashboard': { roles: ['CITIZEN'], init: (u) => initCitizenDashboard(u) },
  'citizen-submit': { roles: ['CITIZEN'], init: (u) => initCitizenSubmit(u) },
  'citizen-complaints': { roles: ['CITIZEN'], init: (u) => initCitizenMyComplaints(u) },
  'citizen-complaint-detail': { roles: ['CITIZEN'], init: (u) => initCitizenComplaintDetail(u) },
  'citizen-confidential': { roles: ['CITIZEN'], init: (u) => initCitizenConfidentialReports(u) },
  'citizen-notifications': { roles: ['CITIZEN'], init: (u) => initNotificationsPage(u) },
  'citizen-profile': { roles: ['CITIZEN'], init: (u) => initCitizenProfile(u) },

  'police-dashboard': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initPoliceOrOcDashboard(u, 'police') },
  'police-complaints': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initComplaintInbox(u) },
  'police-complaint-review': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initComplaintReview(u) },
  'police-cases': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initCasesList(u) },
  'police-case-detail': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initCaseDetail(u) },
  'police-evidence': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initEvidenceVault(u) },
  'police-visits': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initPoliceVisits(u) },
  'police-notifications': { roles: ['POLICE_OFFICER', 'OC'], init: (u) => initNotificationsPage(u) },

  'oc-dashboard': { roles: ['OC'], init: (u) => initPoliceOrOcDashboard(u, 'oc') },
  'oc-complaints': { roles: ['OC'], init: (u) => initComplaintInbox(u) },
  'oc-complaint-review': { roles: ['OC'], init: (u) => initComplaintReview(u) },
  'oc-assignments': { roles: ['OC'], init: (u) => initOcAssignments(u) },
  'oc-cases': { roles: ['OC'], init: (u) => initCasesList(u) },
  'oc-case-detail': { roles: ['OC'], init: (u) => initCaseDetail(u) },
  'oc-escalations': { roles: ['OC'], init: (u) => initEscalationsPage(u) },
  'oc-reports': { roles: ['OC'], init: (u) => initAccountabilityDashboard(u, 'oc') },

  'senior-dashboard': { roles: ['SENIOR_AUTHORITY'], init: (u) => initAccountabilityDashboard(u, 'senior-authority') },
  'senior-escalations': { roles: ['SENIOR_AUTHORITY'], init: (u) => initEscalationsPage(u) },
  'senior-cases': { roles: ['SENIOR_AUTHORITY'], init: (u) => initCasesList(u) },
  'senior-case-detail': { roles: ['SENIOR_AUTHORITY'], init: (u) => initCaseDetail(u) },
  'senior-stations': { roles: ['SENIOR_AUTHORITY'], init: () => initSeniorStations() },
  'senior-officers': { roles: ['SENIOR_AUTHORITY'], init: () => initSeniorOfficers() },
  'senior-confidential': { roles: ['SENIOR_AUTHORITY'], init: (u) => initSeniorConfidentialQueue(u) },
  'senior-audit': { roles: ['SENIOR_AUTHORITY'], init: () => initAuditLogs() },

  'admin-dashboard': { roles: ['SYSTEM_ADMIN'], init: () => initAdminDashboard() },
  'admin-users': { roles: ['SYSTEM_ADMIN'], init: (u) => initAdminUsers(u) },
  'admin-roles': { roles: ['SYSTEM_ADMIN'], init: (u) => initAdminRoles(u) },
  'admin-stations': { roles: ['SYSTEM_ADMIN'], init: (u) => initAdminStations(u) },
  'admin-sla': { roles: ['SYSTEM_ADMIN'], init: (u) => initAdminSla(u) },
  'admin-settings': { roles: ['SYSTEM_ADMIN'], init: (u) => initAdminSettings(u) },
  'admin-audit': { roles: ['SYSTEM_ADMIN'], init: () => initAuditLogs() }
};

function startApp() {
  const pageId = document.body.getAttribute('data-page');
  const spec = PAGE_SPECS[pageId];
  if (!spec) return;

  if (spec.auth === false) {
    spec.init();
    return;
  }

  const user = requireAuthGuard(spec.roles);
  if (!user) return;
  wireWorkspaceShell(user);
  spec.init(user);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
