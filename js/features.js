/* ==========================================================================
   truVOX — Core Feature Logic (Complaints, Cases, Evidence, Visits, SLA, Notifications)
   Works with HTML-first pages: updates dynamic table rows, timelines, and storage.
   ========================================================================== */

import { canAccessCase, canAccessComplaint, hasRole } from './auth.js';
import {
  appendAudit,
  generateId,
  getState,
  getStationById,
  getUserById,
  nextFormattedReference,
  pushNotification,
  updateState
} from './data.js';

/* --------------------------------------------------------------------------
   1. General Formatting, Escaping, Toasts, Modals & Badges
   -------------------------------------------------------------------------- */

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? String(iso)
    : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? String(iso)
    : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// Show a small notification toast in the bottom-right corner
export function showToast(title, message = '', variant = 'info') {
  let stack = document.getElementById('tv-toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'tv-toast-stack';
    stack.className = 'tv-toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = `tv-toast ${variant}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <div style="flex:1;font-size:0.86rem;">
      <div style="font-weight:700;color:var(--ink-navy);">${escapeHtml(title)}</div>
      ${message ? `<div style="color:var(--secondary-text);margin-top:2px;">${escapeHtml(message)}</div>` : ''}
    </div>
    <button type="button" aria-label="Dismiss notification" style="background:transparent;border:none;cursor:pointer;color:var(--secondary-text);padding:2px;display:inline-flex;align-items:center;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `;
  const remove = () => el.remove();
  el.querySelector('button').addEventListener('click', remove);
  stack.appendChild(el);
  setTimeout(remove, 4500);
}

// Open/close modal elements that are defined directly in HTML
export function openHtmlModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('tv-hidden');
}

export function closeHtmlModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('tv-hidden');
}

export function wireHtmlModalClose(modalId) {
  const backdrop = document.getElementById(modalId);
  if (!backdrop || backdrop.dataset.modalWired) return;
  backdrop.dataset.modalWired = '1';
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeHtmlModal(modalId);
  });
  backdrop.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeHtmlModal(modalId));
  });
}

const STATUS_STYLES = {
  SUBMITTED: { color: '#142A32', bg: '#E5E9E8', border: '#C7D1CE' },
  RECEIVED: { color: '#142A32', bg: '#E5E9E8', border: '#C7D1CE' },
  UNDER_REVIEW: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' },
  ADDITIONAL_INFORMATION_REQUIRED: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' },
  ACCEPTED_FOR_PROCESSING: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  OPEN: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  ASSIGNED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  IN_PROGRESS: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  INVESTIGATING: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  REPORT_SUBMITTED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACTION_RECORDED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  CLOSED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  VERIFIED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  REGISTERED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACTIVE: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  MATCH: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACKNOWLEDGED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  RESOLVED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  SCHEDULED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  OTP_PENDING: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' },
  REJECTED: { color: '#A94F49', bg: '#F9EFEF', border: '#E3BEBC' },
  FAILED: { color: '#A94F49', bg: '#F9EFEF', border: '#E3BEBC' },
  MISMATCH: { color: '#A94F49', bg: '#F9EFEF', border: '#E3BEBC' },
  CANCELLED: { color: '#69777B', bg: '#F1F3F2', border: '#D8DEDA' }
};

export function renderStatusStamp(status) {
  const st = STATUS_STYLES[status] || { color: 'var(--ink-navy)', bg: 'var(--soft-slate)', border: 'var(--border)' };
  const label = String(status || '').replace(/_/g, ' ');
  return `<span class="tv-status-stamp" style="color:${st.color};background-color:${st.bg};border:1px solid ${st.border};">${escapeHtml(label)}</span>`;
}

export function renderReferencePill(reference, copyable = false) {
  const safeRef = escapeHtml(reference || '—');
  const copyBtn = copyable
    ? `<button type="button" class="tv-copy-btn" data-copy-text="${safeRef}" title="Copy reference" aria-label="Copy reference ${safeRef}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>`
    : '';
  return `<span class="tv-ref-pill">${safeRef}${copyBtn}</span>`;
}

export function renderSlaBadge(status, deadlineDate) {
  const map = {
    ON_TRACK: { color: 'var(--success)', bg: 'var(--success-bg)' },
    RESOLVED: { color: 'var(--success)', bg: 'var(--success-bg)' },
    APPROACHING_DEADLINE: { color: '#946127', bg: 'var(--amber-bg)' },
    OVERDUE: { color: 'var(--danger)', bg: 'var(--danger-bg)' },
    ESCALATED: { color: 'var(--danger)', bg: 'var(--danger-bg)' }
  };
  const cfg = map[status] || map.ON_TRACK;
  const label = String(status || '').replace(/_/g, ' ');
  const datePart = deadlineDate ? `<span class="mono" style="font-weight:500;opacity:0.85;">(${escapeHtml(formatDate(deadlineDate))})</span>` : '';
  return `<span class="tv-sla-badge" style="color:${cfg.color};background-color:${cfg.bg};border:1px solid var(--border);">${escapeHtml(label)} ${datePart}</span>`;
}

export function renderEvidenceIntegrityBadge(status, lastResult) {
  if (lastResult === 'MISMATCH' || status === 'INTEGRITY_MISMATCH') {
    return `<span class="tv-evidence-badge" style="color:var(--danger);background:var(--danger-bg);border:1px solid #E3BEBC;">MISMATCH DETECTED</span>`;
  }
  if (lastResult === 'MATCH' || status === 'VERIFIED') {
    return `<span class="tv-evidence-badge" style="color:var(--success);background:var(--success-bg);border:1px solid #B9DACB;">HASH MATCH</span>`;
  }
  return `<span class="tv-evidence-badge" style="color:var(--secondary-text);background:#F2F4F3;border:1px solid var(--border);">HASH RECORDED</span>`;
}

export function wireCopyButtons(root = document) {
  root.querySelectorAll('[data-copy-text]').forEach((btn) => {
    if (btn.dataset.copyWired) return;
    btn.dataset.copyWired = '1';
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const text = btn.getAttribute('data-copy-text') || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied', `Copied ${text}`, 'success');
      } catch {
        showToast('Reference', text, 'info');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   2. Evidence SHA-256 Hashing & Verification (Browser Web Crypto API)
   -------------------------------------------------------------------------- */

export function getUploadConfig() {
  const state = getState();
  const maxSetting = state.systemSettings.find((s) => s.key === 'max_evidence_size_mb');
  const typesSetting = state.systemSettings.find((s) => s.key === 'allowed_evidence_types');
  const maxMb = Number(maxSetting?.value) || 20;
  const types = Array.isArray(typesSetting?.value) ? typesSetting.value : ['JPEG', 'PNG', 'PDF', 'MP3', 'WAV', 'MP4'];
  const exts = [];
  for (const t of types) {
    const up = String(t).toUpperCase();
    if (up === 'JPEG' || up === 'JPG') exts.push('.jpg', '.jpeg');
    else exts.push(`.${up.toLowerCase()}`);
  }
  return { maxBytes: maxMb * 1024 * 1024, maxMb, allowedExtensions: exts };
}

export function validateEvidenceFile(file) {
  const cfg = getUploadConfig();
  const lower = file.name.toLowerCase();
  const validExt = cfg.allowedExtensions.some((ext) => lower.endsWith(ext));
  if (!validExt) {
    return { ok: false, error: `${file.name} is not an allowed format (${cfg.allowedExtensions.join(', ')}).` };
  }
  if (file.size > cfg.maxBytes) {
    return { ok: false, error: `${file.name} exceeds the configured ${cfg.maxMb} MB limit.` };
  }
  return { ok: true };
}

export async function computeFileSha256(file) {
  if (!window.crypto || !window.crypto.subtle || typeof window.crypto.subtle.digest !== 'function') {
    throw new Error('Web Crypto API (crypto.subtle.digest) is unavailable in this browser context. Open via http://localhost:5500.');
  }
  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function saveEvidenceMetadata({ user, file, sha256Hash, description = '', complaintId = null, caseId = null }) {
  return updateState((state) => {
    const evidenceReferenceId = nextFormattedReference('TRV-EVD', state.evidence.map((e) => e.evidenceReferenceId));
    const idx = file.name.lastIndexOf('.');
    const ext = idx >= 0 ? file.name.slice(idx).toLowerCase() : '.bin';
    const record = {
      id: generateId('evd'),
      evidenceReferenceId,
      complaintId,
      caseId,
      uploaderId: user.id,
      originalFilename: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileExtension: ext,
      fileSizeBytes: file.size,
      sha256Hash,
      description: description.trim() || null,
      status: 'ACTIVE',
      lastVerifiedAt: null,
      lastVerifiedById: null,
      lastVerificationResult: null,
      createdAt: new Date().toISOString(),
      verificationLogs: []
    };
    state.evidence.unshift(record);
    appendAudit(state, {
      actor: user,
      action: 'EVIDENCE_METADATA_RECORDED',
      entityType: 'Evidence',
      entityId: record.id,
      entityReference: record.evidenceReferenceId,
      metadata: { filename: record.originalFilename, sha256Hash }
    });
    return record;
  });
}

export function verifyEvidenceHashAgainstFile({ user, evidenceId, computedHash, comparedFilename }) {
  return updateState((state) => {
    const ev = state.evidence.find((e) => e.id === evidenceId);
    if (!ev) throw new Error('Evidence record not found.');
    const result = computedHash === ev.sha256Hash ? 'MATCH' : 'MISMATCH';
    const now = new Date().toISOString();
    ev.lastVerifiedAt = now;
    ev.lastVerifiedById = user.id;
    ev.lastVerificationResult = result;
    ev.status = result === 'MATCH' ? 'VERIFIED' : 'INTEGRITY_MISMATCH';
    ev.verificationLogs = ev.verificationLogs || [];
    ev.verificationLogs.unshift({
      id: generateId('evlog'),
      verifiedById: user.id,
      recordedHash: ev.sha256Hash,
      computedHash,
      comparedFilename,
      result,
      verifiedAt: now
    });
    appendAudit(state, {
      actor: user,
      action: 'EVIDENCE_INTEGRITY_VERIFIED',
      entityType: 'Evidence',
      entityId: ev.id,
      entityReference: ev.evidenceReferenceId,
      metadata: { result, computedHash, comparedFilename }
    });
    return {
      evidenceReferenceId: ev.evidenceReferenceId,
      originalFilename: ev.originalFilename,
      comparedFilename,
      recordedHash: ev.sha256Hash,
      computedHash,
      result,
      verifiedAt: now
    };
  });
}

export function renderEvidenceTableRows(tbodyEl, items, { user, canVerify = true, resultBannerEl = null, onVerified = null }) {
  const state = getState();
  if (!items || items.length === 0) {
    tbodyEl.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--secondary-text);">No digital evidence files attached yet.</td></tr>`;
    return;
  }

  tbodyEl.innerHTML = items
    .map((ev) => {
      const uploader = getUserById(state, ev.uploaderId);
      return `
        <tr>
          <td>
            <div style="margin-bottom:4px;">${renderReferencePill(ev.evidenceReferenceId)}</div>
            <div style="font-weight:600;color:var(--ink-navy);">${escapeHtml(ev.originalFilename)}</div>
            ${ev.description ? `<div style="font-size:0.78rem;color:var(--secondary-text);">${escapeHtml(ev.description)}</div>` : ''}
            <div style="font-size:0.75rem;color:var(--secondary-text);margin-top:2px;">
              Recorded ${escapeHtml(formatDate(ev.createdAt))}${uploader ? ` by ${escapeHtml(uploader.fullName)}` : ''}
            </div>
          </td>
          <td>
            <div class="mono">${escapeHtml((ev.fileExtension || '').toUpperCase())}</div>
            <div style="font-size:0.78rem;color:var(--secondary-text);">${escapeHtml(formatBytes(ev.fileSizeBytes))}</div>
            <div style="font-size:0.72rem;color:var(--secondary-text);">${escapeHtml(ev.mimeType)}</div>
          </td>
          <td style="max-width:260px;">
            <div class="tv-hash-box">${escapeHtml(ev.sha256Hash)}</div>
            <button type="button" class="tv-btn tv-btn-ghost tv-btn-sm" style="padding:0.2rem 0.4rem;margin-top:3px;" data-copy-text="${escapeHtml(ev.sha256Hash)}">
              Copy SHA-256
            </button>
          </td>
          <td>
            ${renderEvidenceIntegrityBadge(ev.status, ev.lastVerificationResult)}
            ${ev.lastVerifiedAt ? `<div class="mono" style="font-size:0.72rem;color:var(--secondary-text);margin-top:4px;">${escapeHtml(formatDateTime(ev.lastVerifiedAt))}</div>` : ''}
          </td>
          <td>
            <div style="display:flex;flex-direction:column;gap:0.4rem;">
              ${
                canVerify
                  ? `<label class="tv-btn tv-btn-secondary tv-btn-sm" style="cursor:pointer;">
                      Compare Local File
                      <input type="file" data-verify-ev-id="${escapeHtml(ev.id)}" style="display:none;" />
                    </label>`
                  : ''
              }
              <button type="button" class="tv-btn tv-btn-ghost tv-btn-sm" data-history-ev-id="${escapeHtml(ev.id)}">
                History (${(ev.verificationLogs || []).length})
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  wireCopyButtons(tbodyEl);

  tbodyEl.querySelectorAll('input[data-verify-ev-id]').forEach((input) => {
    input.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      const evId = input.getAttribute('data-verify-ev-id');
      e.target.value = '';
      if (!file || !evId) return;
      try {
        const computed = await computeFileSha256(file);
        const res = verifyEvidenceHashAgainstFile({ user, evidenceId: evId, computedHash: computed, comparedFilename: file.name });
        if (resultBannerEl) {
          resultBannerEl.className = `tv-notice ${res.result === 'MATCH' ? 'tv-notice-success' : 'tv-notice-danger'}`;
          resultBannerEl.innerHTML = `
            <div style="font-weight:700;margin-bottom:4px;">Latest Verification Result (${escapeHtml(res.evidenceReferenceId)}): ${escapeHtml(res.result)}</div>
            <div class="mono" style="font-size:0.77rem;word-break:break-all;">
              <div>Selected File: ${escapeHtml(res.comparedFilename)}</div>
              <div>Recorded Hash: ${escapeHtml(res.recordedHash)}</div>
              <div>Computed Hash: ${escapeHtml(res.computedHash)}</div>
              <div>Verified At: ${escapeHtml(formatDateTime(res.verifiedAt))}</div>
            </div>
          `;
        }
        showToast(
          `Integrity Verification: ${res.result}`,
          res.result === 'MATCH' ? 'Selected file SHA-256 matches recorded upload hash.' : 'Selected file bytes differ from stored hash!',
          res.result === 'MATCH' ? 'success' : 'error'
        );
        onVerified?.(res);
      } catch (err) {
        showToast('Verification Failed', err instanceof Error ? err.message : 'Web Crypto error', 'error');
      }
    });
  });

  tbodyEl.querySelectorAll('button[data-history-ev-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const evId = btn.getAttribute('data-history-ev-id');
      const curState = getState();
      const ev = curState.evidence.find((item) => item.id === evId);
      if (!ev) return;
      const modalTitle = document.getElementById('ev-history-title');
      const modalBody = document.getElementById('ev-history-body');
      if (!modalTitle || !modalBody) return;
      modalTitle.textContent = `Verification History (${ev.evidenceReferenceId})`;
      const logs = ev.verificationLogs || [];
      modalBody.innerHTML =
        logs.length > 0
          ? `<div style="display:flex;flex-direction:column;gap:0.65rem;">
              ${logs
                .map((log) => {
                  const actor = getUserById(curState, log.verifiedById);
                  return `
                    <div style="border:var(--border-hairline);border-radius:var(--radius-sm);padding:0.65rem;font-size:0.82rem;">
                      <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                        <strong style="color:${log.result === 'MATCH' ? 'var(--success)' : 'var(--danger)'};">${escapeHtml(log.result)}</strong>
                        <span class="mono" style="font-size:0.74rem;color:var(--secondary-text);">${escapeHtml(formatDateTime(log.verifiedAt))}</span>
                      </div>
                      <div>Actor: ${escapeHtml(actor?.fullName || 'Demo User')}</div>
                      ${log.comparedFilename ? `<div>File Compared: ${escapeHtml(log.comparedFilename)}</div>` : ''}
                      <div class="mono" style="font-size:0.72rem;word-break:break-all;margin-top:3px;">Computed: ${escapeHtml(log.computedHash)}</div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<p style="margin:0;color:var(--secondary-text);">No verification checks have been run on this record yet.</p>`;
      wireHtmlModalClose('ev-history-modal');
      openHtmlModal('ev-history-modal');
    });
  });
}

/* --------------------------------------------------------------------------
   3. Timeline, Audit Ledger, Visits & SLA Monitoring
   -------------------------------------------------------------------------- */

export function filterEventsForViewer(events, viewerRole) {
  if (!Array.isArray(events)) return [];
  const sorted = [...events].sort((a, b) => new Date(a.occurredAt) - new Date(b.occurredAt));
  if (!viewerRole || viewerRole === 'CITIZEN' || viewerRole === 'PUBLIC') {
    return sorted.filter((ev) => ev.visibility === 'CITIZEN_VISIBLE');
  }
  return sorted;
}

export function renderTimelineList(listEl, events, { showVisibilityBadge = false, viewerRole = 'CITIZEN' } = {}) {
  const visible = filterEventsForViewer(events, viewerRole);
  if (visible.length === 0) {
    listEl.innerHTML = `<li class="tv-notice">No timeline events recorded yet.</li>`;
    return;
  }
  const state = getState();
  listEl.innerHTML = visible
    .map((ev) => {
      const isInternal = ev.visibility === 'INTERNAL_ONLY';
      const actor = getUserById(state, ev.actorId);
      const badge = showVisibilityBadge
        ? `<span class="tv-visibility-tag ${isInternal ? 'internal' : 'public'}">${isInternal ? 'INTERNAL ONLY' : 'CITIZEN VISIBLE'}</span>`
        : '';
      return `
        <li class="tv-timeline-item">
          <span class="tv-timeline-dot" aria-hidden="true"></span>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;margin-bottom:0.2rem;">
            <strong style="color:var(--ink-navy);font-size:0.93rem;">${escapeHtml(ev.title)}</strong>
            ${badge}
          </div>
          <p style="margin:0 0 0.35rem 0;font-size:0.88rem;color:var(--body-text);">${escapeHtml(ev.description)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.85rem;font-size:0.77rem;color:var(--secondary-text);">
            <span class="mono">${escapeHtml(formatDateTime(ev.occurredAt))}</span>
            ${actor ? `<span>Recorded by: <strong>${escapeHtml(actor.fullName)}</strong></span>` : ''}
          </div>
        </li>
      `;
    })
    .join('');
}

export function renderAuditTableRows(tbodyEl, logs) {
  const state = getState();
  if (!logs || logs.length === 0) {
    tbodyEl.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--secondary-text);">No audit entries recorded yet.</td></tr>`;
    return;
  }
  tbodyEl.innerHTML = logs
    .map((log) => {
      const actor = getUserById(state, log.actorId);
      return `
        <tr>
          <td class="mono" style="white-space:nowrap;font-size:0.78rem;">${escapeHtml(formatDateTime(log.createdAt))}</td>
          <td><strong style="font-size:0.82rem;color:var(--ink-navy);">${escapeHtml(log.action)}</strong></td>
          <td>
            <div>${escapeHtml(actor?.fullName || 'System Process')}</div>
            <div style="font-size:0.74rem;color:var(--secondary-text);">${escapeHtml(log.actorRole)}</div>
          </td>
          <td class="mono" style="font-size:0.8rem;">${escapeHtml(log.entityType)}</td>
          <td>${log.entityReference ? renderReferencePill(log.entityReference) : `<span class="mono" style="font-size:0.76rem;color:var(--secondary-text);">${escapeHtml(String(log.entityId || '').slice(0, 10))}</span>`}</td>
        </tr>
      `;
    })
    .join('');
}

export function addDuration(startDate, days, basis) {
  const result = new Date(startDate.getTime());
  if (basis === 'CALENDAR_DAYS') {
    result.setDate(result.getDate() + days);
    return result;
  }
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return result;
}

export function computeReminderDate(startDate, deadlineDate, reminderPct) {
  const totalMs = Math.max(deadlineDate.getTime() - startDate.getTime(), 60000);
  return new Date(startDate.getTime() + Math.floor((totalMs * reminderPct) / 100));
}

export function runSlaMonitoringCycle(actor = null) {
  return updateState((state) => {
    const now = new Date();
    let checked = 0;
    let remindersCreated = 0;
    let overdueCreated = 0;
    let escalationsCreated = 0;

    for (const c of state.cases) {
      if (c.status === 'CLOSED' || !c.deadline) continue;
      checked += 1;
      const dl = c.deadline;
      const cfg = state.slaConfigs.find((s) => s.id === dl.slaConfigId) || state.slaConfigs[0];
      if (!cfg) continue;

      const deadlineDate = new Date(dl.deadlineDate);
      const reminderAt = new Date(dl.reminderAt);
      const escDays = Number(cfg.escalationThresholdDays) || 2;
      const escalationTriggerAt = new Date(deadlineDate.getTime() + escDays * 86400000);
      const level3TriggerAt = new Date(deadlineDate.getTime() + Math.max(escDays * 2, escDays + 2) * 86400000);

      const ensureAlert = (uniqueKey, { level, targetRole, alertType, message }) => {
        if (state.escalationAlerts.some((a) => a.uniqueKey === uniqueKey)) return false;
        const recipient =
          targetRole === 'POLICE_OFFICER' && c.assignedOfficerId
            ? state.users.find((u) => u.id === c.assignedOfficerId && u.isActive)
            : targetRole === 'OC'
              ? state.users.find((u) => u.isActive && u.roles.includes('OC') && (!u.stationId || u.stationId === c.stationId))
              : state.users.find((u) => u.isActive && u.roles.includes(targetRole));
        state.escalationAlerts.unshift({
          id: generateId('esc'),
          caseId: c.id,
          caseDeadlineId: dl.id,
          level,
          targetRole,
          targetUserId: recipient?.id || null,
          alertType,
          message,
          status: 'OPEN',
          acknowledgedById: null,
          acknowledgedAt: null,
          uniqueKey,
          createdAt: now.toISOString()
        });
        if (recipient) {
          pushNotification(state, {
            recipientId: recipient.id,
            title: `SLA ${alertType}: ${c.caseReferenceId}`,
            message,
            category: 'SLA_ACCOUNTABILITY',
            relatedType: 'CASE',
            relatedId: c.id,
            relatedReference: c.caseReferenceId
          });
        }
        appendAudit(state, {
          actor,
          action: `SLA_${alertType}_GENERATED`,
          entityType: 'Case',
          entityId: c.id,
          entityReference: c.caseReferenceId,
          metadata: { level, targetRole, uniqueKey }
        });
        return true;
      };

      if (now >= reminderAt && now < deadlineDate && !dl.reminderSentAt) {
        if (ensureAlert(`${dl.id}:REMINDER`, { level: 1, targetRole: cfg.escalationLevel1Role || 'POLICE_OFFICER', alertType: 'REMINDER', message: `Case ${c.caseReferenceId} is approaching its configured demo SLA target (${dl.deadlineDate.slice(0, 10)}).` })) {
          remindersCreated += 1;
        }
        dl.reminderSentAt = now.toISOString();
        if (dl.escalationStatus === 'ON_TRACK') {
          dl.escalationStatus = 'APPROACHING_DEADLINE';
          dl.escalationLevel = Math.max(dl.escalationLevel || 0, 1);
        }
      }
      if (now >= deadlineDate) {
        if (ensureAlert(`${dl.id}:OVERDUE`, { level: 2, targetRole: cfg.escalationLevel2Role || 'OC', alertType: 'OVERDUE', message: `Case ${c.caseReferenceId} has exceeded its configured demo SLA deadline (${dl.deadlineDate.slice(0, 10)}).` })) {
          overdueCreated += 1;
        }
        if (dl.escalationStatus === 'ON_TRACK' || dl.escalationStatus === 'APPROACHING_DEADLINE') {
          dl.escalationStatus = 'OVERDUE';
          dl.escalationLevel = Math.max(dl.escalationLevel || 0, 2);
        }
      }
      if (now >= escalationTriggerAt) {
        if (ensureAlert(`${dl.id}:ESCALATION:L2`, { level: 2, targetRole: cfg.escalationLevel2Role || 'OC', alertType: 'ESCALATION', message: `Case ${c.caseReferenceId} escalated to Level 2 (${cfg.escalationLevel2Role || 'OC'}) after passing demo threshold.` })) {
          escalationsCreated += 1;
        }
        dl.escalationStatus = 'ESCALATED';
        dl.escalationLevel = Math.max(dl.escalationLevel || 0, 2);
      }
      if (now >= level3TriggerAt) {
        if (ensureAlert(`${dl.id}:ESCALATION:L3`, { level: 3, targetRole: cfg.escalationLevel3Role || 'SENIOR_AUTHORITY', alertType: 'ESCALATION', message: `Case ${c.caseReferenceId} escalated to Level 3 (${cfg.escalationLevel3Role || 'SENIOR_AUTHORITY'}) due to prolonged demo SLA overdue status.` })) {
          escalationsCreated += 1;
        }
        dl.escalationStatus = 'ESCALATED';
        dl.escalationLevel = 3;
      }
    }

    return { checked, remindersCreated, overdueCreated, escalationsCreated };
  });
}

export function renderVisitCards(containerEl, visits, { mode = 'OFFICER', user, onUpdated = null }) {
  const state = getState();
  if (!visits || visits.length === 0) {
    containerEl.innerHTML = `<div class="tv-notice">No investigation visits scheduled yet.</div>`;
    return;
  }

  containerEl.innerHTML = visits
    .map((visit) => {
      const linkedCase = state.cases.find((c) => c.id === visit.caseId);
      return `
        <div class="tv-sheet" style="padding:1rem 1.15rem;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.55rem;">
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
              ${renderReferencePill(visit.visitReferenceId)}
              ${linkedCase ? `<span class="mono" style="font-size:0.78rem;color:var(--secondary-text);">${escapeHtml(linkedCase.caseReferenceId)}</span>` : ''}
              <strong style="color:var(--ink-navy);">${escapeHtml(visit.purpose)}</strong>
            </div>
            ${renderStatusStamp(visit.status)}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0.5rem;font-size:0.82rem;color:var(--secondary-text);margin-bottom:0.75rem;">
            <div>Scheduled: <span class="mono">${escapeHtml(formatDateTime(visit.scheduledAt))}</span></div>
            ${visit.checkInAt ? `<div>Check-In: <span class="mono">${escapeHtml(formatDateTime(visit.checkInAt))}</span></div>` : ''}
            ${
              mode === 'OFFICER' && visit.latitude != null && visit.longitude != null
                ? `<div>GPS (${escapeHtml(visit.locationStatus)}): <span class="mono">${visit.latitude.toFixed(5)}, ${visit.longitude.toFixed(5)}${visit.locationAccuracy ? ` (±${Math.round(visit.locationAccuracy)}m)` : ''}</span></div>`
                : `<div>Location Status: <span class="mono">${escapeHtml(visit.locationStatus)}</span></div>`
            }
            <div>Method: <span class="mono">${escapeHtml(visit.verificationMethod)}</span></div>
          </div>
          ${
            visit.status === 'OTP_PENDING' && visit.demoOtp
              ? `<div class="tv-notice tv-notice-amber" style="margin-bottom:0.75rem;">
                  <strong>Simulated Demo OTP:</strong> Citizen confirmation code is <span class="mono" style="font-weight:700;font-size:1rem;">${escapeHtml(visit.demoOtp)}</span> (simulated locally; not real identity verification).
                </div>`
              : ''
          }
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;">
            ${
              mode === 'OFFICER' && (visit.status === 'SCHEDULED' || visit.status === 'FAILED')
                ? `<button type="button" class="tv-btn tv-btn-primary tv-btn-sm" data-visit-checkin="${escapeHtml(visit.id)}">Check In (Request GPS + Generate Simulated OTP)</button>`
                : ''
            }
            ${
              visit.status === 'OTP_PENDING'
                ? `<div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                    <input type="text" maxlength="6" class="tv-input mono" style="width:150px;" placeholder="6-digit OTP" data-visit-otp-input="${escapeHtml(visit.id)}" />
                    <button type="button" class="tv-btn tv-btn-primary tv-btn-sm" data-visit-verify="${escapeHtml(visit.id)}">Verify Simulated OTP</button>
                  </div>`
                : ''
            }
            ${
              visit.status === 'VERIFIED'
                ? `<span style="color:var(--success);font-size:0.84rem;font-weight:600;display:inline-flex;align-items:center;gap:4px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>Visit confirmed (Simulated OTP &amp; timestamp)</span>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');

  containerEl.querySelectorAll('[data-visit-checkin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const visitId = btn.getAttribute('data-visit-checkin');
      btn.disabled = true;
      btn.textContent = 'Requesting location...';

      const saveCheckIn = ({ latitude, longitude, locationAccuracy, locationStatus }) => {
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        updateState((s) => {
          const v = s.visits.find((item) => item.id === visitId);
          if (!v) return;
          v.checkInAt = new Date().toISOString();
          v.latitude = latitude;
          v.longitude = longitude;
          v.locationAccuracy = locationAccuracy;
          v.locationStatus = locationStatus;
          v.status = 'OTP_PENDING';
          v.demoOtp = otp;
          appendAudit(s, { actor: user, action: 'VISIT_CHECKIN_SIMULATED', entityType: 'Visit', entityId: v.id, entityReference: v.visitReferenceId, metadata: { locationStatus } });
        });
        showToast('Check-In Recorded', `Simulated demo OTP generated (${otp}).`, 'success');
        onUpdated?.();
      };

      if (!navigator.geolocation) {
        saveCheckIn({ latitude: null, longitude: null, locationAccuracy: null, locationStatus: 'UNAVAILABLE' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => saveCheckIn({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, locationAccuracy: pos.coords.accuracy, locationStatus: 'CAPTURED' }),
        (err) => saveCheckIn({ latitude: null, longitude: null, locationAccuracy: null, locationStatus: err.code === err.PERMISSION_DENIED ? 'PERMISSION_DENIED' : 'UNAVAILABLE' }),
        { enableHighAccuracy: true, timeout: 7000 }
      );
    });
  });

  containerEl.querySelectorAll('[data-visit-verify]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const visitId = btn.getAttribute('data-visit-verify');
      const code = (containerEl.querySelector(`[data-visit-otp-input="${visitId}"]`)?.value || '').trim();
      if (!/^\d{6}$/.test(code)) {
        showToast('Invalid OTP', 'Enter the 6-digit simulated confirmation OTP.', 'error');
        return;
      }
      const curState = getState();
      const visit = curState.visits.find((v) => v.id === visitId);
      if (!visit || visit.demoOtp !== code) {
        showToast('OTP Mismatch', 'The entered code does not match the simulated visit OTP.', 'error');
        return;
      }
      updateState((s) => {
        const v = s.visits.find((item) => item.id === visitId);
        if (!v) return;
        v.status = 'VERIFIED';
        v.demoOtp = null;
        s.events.push({
          id: generateId('evt'),
          caseId: v.caseId,
          complaintId: null,
          actorId: user.id,
          eventType: 'VISIT_VERIFIED',
          title: `Visit Verified (${v.visitReferenceId})`,
          description: `Field visit confirmed via simulated OTP & timestamp (${v.locationStatus}).`,
          visibility: 'CITIZEN_VISIBLE',
          occurredAt: new Date().toISOString()
        });
        appendAudit(s, { actor: user, action: 'VISIT_OTP_VERIFIED_SIMULATED', entityType: 'Visit', entityId: v.id, entityReference: v.visitReferenceId });
      });
      showToast('Visit Verified', 'Simulated OTP confirmed and timeline updated.', 'success');
      onUpdated?.();
    });
  });
}

/* --------------------------------------------------------------------------
   4. Complaints Business Operations
   -------------------------------------------------------------------------- */

export function enrichComplaint(c, state, viewer = null) {
  const station = getStationById(state, c.stationId);
  const citizen = getUserById(state, c.citizenId);
  const assignedOfficer = getUserById(state, c.assignedOfficerId);
  const linkedCase = c.caseId ? state.cases.find((cs) => cs.id === c.caseId) || null : null;
  const evidence = state.evidence.filter((e) => e.complaintId === c.id || (linkedCase && e.caseId === linkedCase.id));
  const isCitizenViewer = !viewer || (hasRole(viewer, 'CITIZEN') && !hasRole(viewer, 'POLICE_OFFICER', 'OC', 'SENIOR_AUTHORITY'));
  const rawEvents = state.events.filter((ev) => ev.complaintId === c.id || (linkedCase && ev.caseId === linkedCase.id));
  const events = isCitizenViewer ? rawEvents.filter((ev) => ev.visibility === 'CITIZEN_VISIBLE') : rawEvents;
  const notes = isCitizenViewer
    ? []
    : state.internalNotes.filter((n) => n.complaintId === c.id || (linkedCase && n.caseId === linkedCase.id)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    ...c,
    station,
    citizen,
    assignedOfficer,
    case: linkedCase ? { ...linkedCase, assignedOfficer: getUserById(state, linkedCase.assignedOfficerId) } : null,
    evidence,
    events,
    notes
  };
}

export function listAuthorizedComplaints(user, { search = '', status = '', category = '', stationId = '', sortOrder = 'desc' } = {}) {
  const state = getState();
  let items = state.complaints.filter((c) => canAccessComplaint(user, c, state));
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter((c) => c.referenceId.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q) || c.incidentDistrict.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }
  if (status) items = items.filter((c) => c.status === status);
  if (category) items = items.filter((c) => c.category === category);
  if (stationId) items = items.filter((c) => c.stationId === stationId);
  items.sort((a, b) => (sortOrder === 'asc' ? new Date(a.createdAt) - new Date(b.createdAt) : new Date(b.createdAt) - new Date(a.createdAt)));
  return items.map((c) => enrichComplaint(c, state, user));
}

export function getAuthorizedComplaintById(user, complaintId) {
  const state = getState();
  const c = state.complaints.find((item) => item.id === complaintId);
  if (!c) return { error: 'NOT_FOUND', complaint: null };
  if (!canAccessComplaint(user, c, state)) return { error: 'FORBIDDEN', complaint: null };
  return { error: null, complaint: enrichComplaint(c, state, user) };
}

export function trackPublicComplaintByReference(referenceId) {
  const state = getState();
  const clean = (referenceId || '').trim().toUpperCase();
  const c = state.complaints.find((item) => item.referenceId.toUpperCase() === clean);
  if (!c) return null;
  const station = getStationById(state, c.stationId);
  const linkedCase = c.caseId ? state.cases.find((cs) => cs.id === c.caseId) : null;
  const timeline = state.events
    .filter((ev) => (ev.complaintId === c.id || (linkedCase && ev.caseId === linkedCase.id)) && ev.visibility === 'CITIZEN_VISIBLE')
    .sort((a, b) => new Date(a.occurredAt) - new Date(b.occurredAt));
  return {
    referenceId: c.referenceId,
    gdReference: c.gdReference || null,
    complaintType: c.complaintType,
    category: c.category,
    status: c.status,
    statusReason: c.statusReason,
    incidentDistrict: c.incidentDistrict,
    station,
    linkedCaseReference: linkedCase?.caseReferenceId || null,
    updatedAt: c.updatedAt,
    timeline
  };
}

export async function createCitizenComplaint({ user, payload, queuedFiles = [] }) {
  const created = updateState((state) => {
    const referenceId = nextFormattedReference('TRV', state.complaints.map((c) => c.referenceId));
    const now = new Date().toISOString();
    const record = {
      id: generateId('comp'),
      referenceId,
      citizenId: user.id,
      stationId: payload.stationId || null,
      caseId: null,
      complaintType: payload.complaintType,
      category: payload.category,
      subject: payload.subject.trim(),
      description: payload.description.trim(),
      incidentDate: new Date(payload.incidentDate).toISOString(),
      incidentTime: payload.incidentTime?.trim() || null,
      incidentDistrict: payload.incidentDistrict.trim(),
      incidentLocation: payload.incidentLocation.trim(),
      isOngoing: Boolean(payload.isOngoing),
      witnessInfo: payload.witnessInfo?.trim() || null,
      status: 'SUBMITTED',
      statusReason: null,
      reviewedById: null,
      reviewedAt: null,
      assignedOfficerId: null,
      isDemoData: false,
      createdAt: now,
      updatedAt: now,
      infoRequests: []
    };
    state.complaints.unshift(record);
    state.events.push({
      id: generateId('evt'),
      caseId: null,
      complaintId: record.id,
      actorId: user.id,
      eventType: 'COMPLAINT_SUBMITTED',
      title: record.complaintType === 'GD_REQUEST' ? 'GD-Related Request Submitted' : 'Complaint Submitted',
      description: `Reference ${record.referenceId} submitted (${record.category}). Pending authorized officer review.`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: user.id,
      title: `Submission Recorded (${record.referenceId})`,
      message: `Your ${record.complaintType === 'GD_REQUEST' ? 'GD-related request' : 'complaint'} has been recorded for intake review.`,
      category: 'COMPLAINT_INTAKE',
      relatedType: 'COMPLAINT',
      relatedId: record.id,
      relatedReference: record.referenceId
    });
    state.users
      .filter((u) => u.isActive && (u.roles.includes('OC') || u.roles.includes('POLICE_OFFICER')) && (!record.stationId || u.stationId === record.stationId))
      .forEach((staff) => {
        pushNotification(state, {
          recipientId: staff.id,
          title: `New Submission (${record.referenceId})`,
          message: `${record.subject} — awaiting initial station review.`,
          category: 'COMPLAINT_INTAKE',
          relatedType: 'COMPLAINT',
          relatedId: record.id,
          relatedReference: record.referenceId
        });
      });
    appendAudit(state, { actor: user, action: 'COMPLAINT_SUBMITTED', entityType: 'Complaint', entityId: record.id, entityReference: record.referenceId });
    return record;
  });

  const savedEvidence = [];
  for (const q of queuedFiles) {
    const hash = await computeFileSha256(q.file);
    savedEvidence.push(saveEvidenceMetadata({ user, file: q.file, sha256Hash: hash, description: q.description || '', complaintId: created.id }));
  }
  return { complaint: created, evidence: savedEvidence };
}

const ALLOWED_COMPLAINT_TRANSITIONS = {
  SUBMITTED: ['UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  UNDER_REVIEW: ['ADDITIONAL_INFORMATION_REQUIRED', 'ACCEPTED_FOR_PROCESSING', 'ASSIGNED', 'REJECTED'],
  ADDITIONAL_INFORMATION_REQUIRED: ['UNDER_REVIEW', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  ACCEPTED_FOR_PROCESSING: ['ASSIGNED', 'IN_PROGRESS', 'CLOSED'],
  ASSIGNED: ['IN_PROGRESS', 'CLOSED'],
  IN_PROGRESS: ['CLOSED'],
  CLOSED: [],
  REJECTED: []
};

const ALLOWED_CASE_TRANSITIONS = {
  OPEN: ['ASSIGNED', 'INVESTIGATING', 'CLOSED'],
  ASSIGNED: ['INVESTIGATING', 'REPORT_SUBMITTED', 'CLOSED'],
  INVESTIGATING: ['REPORT_SUBMITTED', 'CLOSED'],
  REPORT_SUBMITTED: ['INVESTIGATING', 'CLOSED'],
  CLOSED: []
};

export function reviewComplaint({ user, complaintId, status, reason = '' }) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    const allowed = ALLOWED_COMPLAINT_TRANSITIONS[c.status] || [];
    if (!allowed.includes(status)) {
      throw new Error(`Invalid transition: ${c.status.replace(/_/g, ' ')} cannot move to ${status.replace(/_/g, ' ')}.`);
    }
    if (status === 'REJECTED' && reason.trim().length < 5) throw new Error('Rejection reason of at least 5 characters is required.');
    const now = new Date().toISOString();
    c.status = status;
    c.statusReason = reason.trim() || c.statusReason;
    c.reviewedById = user.id;
    c.reviewedAt = now;
    c.updatedAt = now;
    state.events.push({
      id: generateId('evt'),
      caseId: c.caseId,
      complaintId: c.id,
      actorId: user.id,
      eventType: 'COMPLAINT_REVIEWED',
      title: `Status Updated: ${status.replace(/_/g, ' ')}`,
      description: reason.trim() || `Complaint status updated by ${user.fullName}.`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: c.citizenId,
      title: `Complaint ${c.referenceId}: ${status.replace(/_/g, ' ')}`,
      message: reason.trim() || `Your complaint status was updated to ${status.replace(/_/g, ' ')}.`,
      category: 'COMPLAINT_STATUS',
      relatedType: 'COMPLAINT',
      relatedId: c.id,
      relatedReference: c.referenceId
    });
    appendAudit(state, { actor: user, action: `COMPLAINT_STATUS_${status}`, entityType: 'Complaint', entityId: c.id, entityReference: c.referenceId, metadata: { reason } });
    return c;
  });
}

export function requestAdditionalInfo({ user, complaintId, prompt }) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    if (c.status === 'REJECTED' || c.status === 'CLOSED') {
      throw new Error('Cannot request additional information on a closed or rejected complaint.');
    }
    const now = new Date().toISOString();
    c.status = 'ADDITIONAL_INFORMATION_REQUIRED';
    c.statusReason = 'Officer requested additional clarification from citizen.';
    c.updatedAt = now;
    c.infoRequests = c.infoRequests || [];
    c.infoRequests.unshift({ id: generateId('req'), prompt: prompt.trim(), citizenReply: null, respondedAt: null, createdAt: now, requestedById: user.id });
    state.events.push({ id: generateId('evt'), caseId: c.caseId, complaintId: c.id, actorId: user.id, eventType: 'INFO_REQUESTED', title: 'Additional Information Requested', description: prompt.trim(), visibility: 'CITIZEN_VISIBLE', occurredAt: now });
    pushNotification(state, { recipientId: c.citizenId, title: `Clarification Requested (${c.referenceId})`, message: prompt.trim(), category: 'COMPLAINT_STATUS', relatedType: 'COMPLAINT', relatedId: c.id, relatedReference: c.referenceId });
    appendAudit(state, { actor: user, action: 'COMPLAINT_INFO_REQUESTED', entityType: 'Complaint', entityId: c.id, entityReference: c.referenceId });
  });
}

export function submitCitizenInfoReply({ user, complaintId, infoRequestId, reply }) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId && item.citizenId === user.id);
    if (!c) throw new Error('Complaint not found or unauthorized.');
    const req = (c.infoRequests || []).find((r) => r.id === infoRequestId);
    if (!req) throw new Error('Information request not found.');
    const now = new Date().toISOString();
    req.citizenReply = reply.trim();
    req.respondedAt = now;
    c.status = 'UNDER_REVIEW';
    c.statusReason = 'Citizen submitted requested clarification.';
    c.updatedAt = now;
    state.events.push({ id: generateId('evt'), caseId: c.caseId, complaintId: c.id, actorId: user.id, eventType: 'CITIZEN_INFO_RESPONDED', title: 'Citizen Provided Additional Information', description: reply.trim(), visibility: 'CITIZEN_VISIBLE', occurredAt: now });
    if (c.assignedOfficerId) {
      pushNotification(state, { recipientId: c.assignedOfficerId, title: `Citizen Replied (${c.referenceId})`, message: 'Additional clarification has been submitted.', category: 'COMPLAINT_STATUS', relatedType: 'COMPLAINT', relatedId: c.id, relatedReference: c.referenceId });
    }
  });
}

export function recordGdEntry({ user, complaintId, gdNumber = '', notes = '' }) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    if (c.status === 'REJECTED' || c.status === 'CLOSED') {
      throw new Error('Cannot register a GD entry on a rejected or closed complaint.');
    }
    if (c.gdReference) {
      throw new Error(`GD reference ${c.gdReference} is already recorded for this submission.`);
    }
    const now = new Date().toISOString();
    const resolvedGd = gdNumber.trim() || nextFormattedReference('TRV-GD', (state.gdRecords || []).map((g) => g.gdNumber));
    state.gdRecords = state.gdRecords || [];
    const gd = {
      id: generateId('gd'),
      gdNumber: resolvedGd,
      complaintId: c.id,
      stationId: c.stationId || user.stationId || null,
      recordingOfficerId: user.id,
      registrationDate: now,
      notes: notes.trim() || 'Authorized station General Diary entry recorded after review.',
      status: 'REGISTERED',
      createdAt: now
    };
    state.gdRecords.unshift(gd);
    c.gdReference = resolvedGd;
    if (c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW') {
      c.status = 'ACCEPTED_FOR_PROCESSING';
      c.statusReason = `Official GD entry ${resolvedGd} recorded by authorized personnel.`;
    }
    c.updatedAt = now;
    state.events.push({
      id: generateId('evt'),
      caseId: c.caseId,
      complaintId: c.id,
      actorId: user.id,
      eventType: 'GD_RECORDED',
      title: `GD Reference Recorded (${resolvedGd})`,
      description: 'Separate General Diary entry recorded by authorized station staff.',
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: c.citizenId,
      title: `GD Entry Recorded (${resolvedGd})`,
      message: `Your submission ${c.referenceId} has been logged under separate station GD reference ${resolvedGd}.`,
      category: 'COMPLAINT_STATUS',
      relatedType: 'COMPLAINT',
      relatedId: c.id,
      relatedReference: c.referenceId
    });
    appendAudit(state, {
      actor: user,
      action: 'GD_ENTRY_RECORDED',
      entityType: 'GDRecord',
      entityId: gd.id,
      entityReference: resolvedGd,
      metadata: { complaintReference: c.referenceId }
    });
    return gd;
  });
}

export function addComplaintInternalNote({ user, complaintId, content }) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    state.internalNotes.unshift({ id: generateId('note'), complaintId: c.id, caseId: c.caseId || null, authorId: user.id, content: content.trim(), createdAt: new Date().toISOString() });
    appendAudit(state, { actor: user, action: 'INTERNAL_NOTE_ADDED', entityType: 'Complaint', entityId: c.id, entityReference: c.referenceId });
  });
}

/* --------------------------------------------------------------------------
   5. Cases Business Operations
   -------------------------------------------------------------------------- */

export function enrichCase(c, state, viewer = null) {
  const station = getStationById(state, c.stationId);
  const assignedOfficer = getUserById(state, c.assignedOfficerId);
  const supervisingOfficer = getUserById(state, c.supervisingOfficerId);
  const complaints = state.complaints.filter((comp) => comp.caseId === c.id);
  const firRecords = state.firRecords.filter((f) => f.caseId === c.id);
  const evidence = state.evidence.filter((e) => e.caseId === c.id || complaints.some((comp) => comp.id === e.complaintId));
  const visits = state.visits.filter((v) => v.caseId === c.id);
  const alerts = state.escalationAlerts.filter((a) => a.caseId === c.id);
  const slaConfig = c.deadline ? state.slaConfigs.find((s) => s.id === c.deadline.slaConfigId) : null;
  const isCitizenViewer = !viewer || (hasRole(viewer, 'CITIZEN') && !hasRole(viewer, 'POLICE_OFFICER', 'OC', 'SENIOR_AUTHORITY'));
  const rawEvents = state.events.filter((ev) => ev.caseId === c.id || complaints.some((comp) => comp.id === ev.complaintId));
  const events = isCitizenViewer ? rawEvents.filter((ev) => ev.visibility === 'CITIZEN_VISIBLE') : rawEvents;
  const notes = isCitizenViewer ? [] : state.internalNotes.filter((n) => n.caseId === c.id || complaints.some((comp) => comp.id === n.complaintId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    ...c,
    station,
    assignedOfficer,
    supervisingOfficer,
    complaints,
    firRecords,
    evidence,
    visits,
    events,
    notes,
    deadline: c.deadline ? { ...c.deadline, slaConfig, alerts } : null
  };
}

export function listAuthorizedCases(user, { search = '', status = '', escalationStatus = '' } = {}) {
  const state = getState();
  let items = state.cases.filter((c) => canAccessCase(user, c, state));
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter((c) => c.caseReferenceId.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }
  if (status) items = items.filter((c) => c.status === status);
  if (escalationStatus) items = items.filter((c) => c.deadline?.escalationStatus === escalationStatus);
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return items.map((c) => enrichCase(c, state, user));
}

export function getAuthorizedCaseById(user, caseId) {
  const state = getState();
  const c = state.cases.find((item) => item.id === caseId);
  if (!c) return { error: 'NOT_FOUND', caseRecord: null };
  if (!canAccessCase(user, c, state)) return { error: 'FORBIDDEN', caseRecord: null };
  return { error: null, caseRecord: enrichCase(c, state, user) };
}

export function createCaseFromComplaint({ user, complaintId, title, category, summary, stationId, priority, assignedOfficerId }) {
  return updateState((state) => {
    const comp = state.complaints.find((c) => c.id === complaintId);
    if (!comp) throw new Error('Source complaint not found.');
    if (comp.status === 'REJECTED' || comp.status === 'CLOSED') {
      throw new Error('Cannot open an investigation case from a rejected or closed complaint.');
    }
    if (comp.caseId) throw new Error('Complaint is already linked to a case.');
    const now = new Date();
    const caseReferenceId = nextFormattedReference('TRV-CASE', state.cases.map((c) => c.caseReferenceId));
    const slaCfg =
      state.slaConfigs.find((s) => s.isActive && s.caseCategory.toLowerCase() === category.toLowerCase()) ||
      state.slaConfigs.find((s) => s.isActive && s.caseCategory === 'DEFAULT') ||
      state.slaConfigs[0];

    let deadline = null;
    if (slaCfg) {
      const deadlineDate = addDuration(now, slaCfg.targetDurationDays, slaCfg.basis);
      const reminderAt = computeReminderDate(now, deadlineDate, slaCfg.reminderThresholdPct);
      deadline = { id: generateId('dl'), slaConfigId: slaCfg.id, startDate: now.toISOString(), deadlineDate: deadlineDate.toISOString(), reminderAt: reminderAt.toISOString(), reminderSentAt: null, escalationLevel: 0, escalationStatus: 'ON_TRACK' };
    }

    const newCase = {
      id: generateId('case'),
      caseReferenceId,
      title: title.trim(),
      category,
      summary: summary.trim() || null,
      stationId,
      status: assignedOfficerId ? 'ASSIGNED' : 'OPEN',
      priority: priority || 'MEDIUM',
      assignedOfficerId: assignedOfficerId || null,
      supervisingOfficerId: user.roles.includes('OC') ? user.id : null,
      createdById: user.id,
      closedReason: null,
      closedAt: null,
      isDemoData: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      assignments: assignedOfficerId ? [{ id: generateId('assign'), officerId: assignedOfficerId, assignedById: user.id, reason: 'Initial case assignment', isActive: true, assignedAt: now.toISOString() }] : [],
      deadline
    };
    state.cases.unshift(newCase);
    comp.caseId = newCase.id;
    comp.stationId = stationId;
    comp.status = assignedOfficerId ? 'ASSIGNED' : 'ACCEPTED_FOR_PROCESSING';
    comp.assignedOfficerId = assignedOfficerId || comp.assignedOfficerId;
    comp.updatedAt = now.toISOString();

    state.events.push({ id: generateId('evt'), caseId: newCase.id, complaintId: comp.id, actorId: user.id, eventType: 'CASE_CREATED', title: `Investigation Case Opened (${newCase.caseReferenceId})`, description: `Formal case opened from complaint ${comp.referenceId}.`, visibility: 'CITIZEN_VISIBLE', occurredAt: now.toISOString() });
    pushNotification(state, { recipientId: comp.citizenId, title: `Case Opened (${newCase.caseReferenceId})`, message: `Your complaint ${comp.referenceId} has been linked to investigation case ${newCase.caseReferenceId}.`, category: 'CASE_UPDATE', relatedType: 'CASE', relatedId: newCase.id, relatedReference: newCase.caseReferenceId });
    if (assignedOfficerId) {
      pushNotification(state, { recipientId: assignedOfficerId, title: `Case Assigned (${newCase.caseReferenceId})`, message: `You have been assigned to investigate ${newCase.title}.`, category: 'CASE_ASSIGNMENT', relatedType: 'CASE', relatedId: newCase.id, relatedReference: newCase.caseReferenceId });
    }
    appendAudit(state, { actor: user, action: 'CASE_CREATED', entityType: 'Case', entityId: newCase.id, entityReference: newCase.caseReferenceId, metadata: { sourceComplaint: comp.referenceId } });
    return newCase;
  });
}

export function assignCaseOfficer({ user, caseId, officerId, reason = '' }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const officer = getUserById(state, officerId);
    if (!officer) throw new Error('Selected officer not found.');
    const now = new Date().toISOString();
    c.assignments = c.assignments || [];
    c.assignments.forEach((a) => { if (a.isActive) { a.isActive = false; a.unassignedAt = now; } });
    c.assignments.unshift({ id: generateId('assign'), officerId, assignedById: user.id, reason: reason.trim() || null, isActive: true, assignedAt: now });
    c.assignedOfficerId = officerId;
    if (c.status === 'OPEN') c.status = 'ASSIGNED';
    c.updatedAt = now;

    state.complaints.filter((comp) => comp.caseId === c.id).forEach((comp) => {
      comp.assignedOfficerId = officerId;
      if (comp.status === 'ACCEPTED_FOR_PROCESSING' || comp.status === 'SUBMITTED') comp.status = 'ASSIGNED';
      pushNotification(state, { recipientId: comp.citizenId, title: `Officer Assigned (${c.caseReferenceId})`, message: `Case ${c.caseReferenceId} is now assigned to ${officer.fullName}.`, category: 'CASE_ASSIGNMENT', relatedType: 'CASE', relatedId: c.id, relatedReference: c.caseReferenceId });
    });
    state.events.push({ id: generateId('evt'), caseId: c.id, complaintId: null, actorId: user.id, eventType: 'OFFICER_ASSIGNED', title: 'Investigating Officer Assigned', description: `Assigned to ${officer.fullName}${officer.badgeNumber ? ` (${officer.badgeNumber})` : ''}.${reason.trim() ? ` Directive: ${reason.trim()}` : ''}`, visibility: 'CITIZEN_VISIBLE', occurredAt: now });
    pushNotification(state, { recipientId: officerId, title: `Case Assigned (${c.caseReferenceId})`, message: `${c.title}${reason.trim() ? ` — ${reason.trim()}` : ''}`, category: 'CASE_ASSIGNMENT', relatedType: 'CASE', relatedId: c.id, relatedReference: c.caseReferenceId });
    appendAudit(state, { actor: user, action: 'CASE_OFFICER_ASSIGNED', entityType: 'Case', entityId: c.id, entityReference: c.caseReferenceId, metadata: { officerId, reason } });
  });
}

export function addCaseEvent({ user, caseId, title, description, visibility = 'CITIZEN_VISIBLE', newCaseStatus = '' }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const now = new Date().toISOString();
    state.events.push({ id: generateId('evt'), caseId: c.id, complaintId: null, actorId: user.id, eventType: 'INVESTIGATION_UPDATE', title: title.trim(), description: description.trim(), visibility, occurredAt: now });
    if (newCaseStatus && newCaseStatus !== c.status) {
      const allowed = ALLOWED_CASE_TRANSITIONS[c.status] || [];
      if (!allowed.includes(newCaseStatus)) {
        throw new Error(`Invalid case status transition from ${c.status.replace(/_/g, ' ')} to ${newCaseStatus.replace(/_/g, ' ')}.`);
      }
      c.status = newCaseStatus;
      if (newCaseStatus === 'CLOSED') {
        if (c.deadline) c.deadline.escalationStatus = 'RESOLVED';
        c.closedAt = now;
        state.escalationAlerts.forEach((a) => { if (a.caseId === c.id) a.status = 'RESOLVED'; });
      }
      state.complaints.filter((comp) => comp.caseId === c.id).forEach((comp) => {
        comp.status = newCaseStatus === 'INVESTIGATING' ? 'IN_PROGRESS' : newCaseStatus;
        comp.updatedAt = now;
      });
    }
    c.updatedAt = now;
    if (visibility === 'CITIZEN_VISIBLE') {
      state.complaints.filter((comp) => comp.caseId === c.id).forEach((comp) => {
        pushNotification(state, { recipientId: comp.citizenId, title: `Investigation Update (${c.caseReferenceId})`, message: title.trim(), category: 'CASE_UPDATE', relatedType: 'CASE', relatedId: c.id, relatedReference: c.caseReferenceId });
      });
    }
    appendAudit(state, { actor: user, action: 'CASE_TIMELINE_EVENT_ADDED', entityType: 'Case', entityId: c.id, entityReference: c.caseReferenceId, metadata: { visibility, newCaseStatus } });
  });
}

export function updateCaseStatus({ user, caseId, status, description, visibility = 'CITIZEN_VISIBLE', closedReason = '' }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const allowed = ALLOWED_CASE_TRANSITIONS[c.status] || [];
    if (status !== c.status && !allowed.includes(status)) {
      throw new Error(`Invalid case status transition from ${c.status.replace(/_/g, ' ')} to ${status.replace(/_/g, ' ')}.`);
    }
    if (status === 'CLOSED' && closedReason.trim().length < 5) throw new Error('Official closure reason (min 5 characters) is required when closing a case.');
    const now = new Date().toISOString();
    c.status = status;
    c.updatedAt = now;
    if (status === 'CLOSED') {
      c.closedReason = closedReason.trim();
      c.closedAt = now;
      if (c.deadline) c.deadline.escalationStatus = 'RESOLVED';
      state.escalationAlerts.forEach((a) => { if (a.caseId === c.id) a.status = 'RESOLVED'; });
    }
    state.complaints.filter((comp) => comp.caseId === c.id).forEach((comp) => {
      comp.status = status === 'INVESTIGATING' ? 'IN_PROGRESS' : status;
      comp.updatedAt = now;
      if (visibility === 'CITIZEN_VISIBLE') {
        pushNotification(state, { recipientId: comp.citizenId, title: `Case ${c.caseReferenceId}: ${status.replace(/_/g, ' ')}`, message: description.trim(), category: 'CASE_UPDATE', relatedType: 'CASE', relatedId: c.id, relatedReference: c.caseReferenceId });
      }
    });
    state.events.push({ id: generateId('evt'), caseId: c.id, complaintId: null, actorId: user.id, eventType: 'CASE_STATUS_UPDATED', title: `Case Status: ${status.replace(/_/g, ' ')}`, description: `${description.trim()}${status === 'CLOSED' ? ` (Closure reason: ${closedReason.trim()})` : ''}`, visibility, occurredAt: now });
    appendAudit(state, { actor: user, action: `CASE_STATUS_${status}`, entityType: 'Case', entityId: c.id, entityReference: c.caseReferenceId, metadata: { visibility } });
  });
}

export function addCaseInternalNote({ user, caseId, content }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    state.internalNotes.unshift({ id: generateId('note'), caseId: c.id, complaintId: null, authorId: user.id, content: content.trim(), createdAt: new Date().toISOString() });
    appendAudit(state, { actor: user, action: 'CASE_INTERNAL_NOTE_ADDED', entityType: 'Case', entityId: c.id, entityReference: c.caseReferenceId });
  });
}

export function createFirRecord({ user, caseId, firNumber = '', officialReferenceDetails, notes = '' }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const resolvedNumber = firNumber.trim() || nextFormattedReference('TRV-FIR', state.firRecords.map((f) => f.firNumber));
    const now = new Date().toISOString();
    const fir = { id: generateId('fir'), firNumber: resolvedNumber, caseId: c.id, stationId: c.stationId, recordingOfficerId: user.id, registrationDate: now, officialReferenceDetails: officialReferenceDetails.trim(), status: 'REGISTERED', notes: notes.trim() || null, createdAt: now };
    state.firRecords.unshift(fir);
    state.events.push({ id: generateId('evt'), caseId: c.id, complaintId: null, actorId: user.id, eventType: 'FIR_RECORDED', title: `Authorized FIR Reference Recorded (${fir.firNumber})`, description: 'Official FIR reference entry recorded separately by authorized police personnel.', visibility: 'CITIZEN_VISIBLE', occurredAt: now });
    appendAudit(state, { actor: user, action: 'FIR_RECORD_CREATED', entityType: 'FIRRecord', entityId: fir.id, entityReference: fir.firNumber, metadata: { caseReference: c.caseReferenceId } });
    return fir;
  });
}

export function updateFirRecord({ user, firId, status, officialReferenceDetails, notes = '' }) {
  return updateState((state) => {
    const fir = state.firRecords.find((f) => f.id === firId);
    if (!fir) throw new Error('FIR record not found.');
    fir.status = status;
    fir.officialReferenceDetails = officialReferenceDetails.trim();
    fir.notes = notes.trim() || null;
    appendAudit(state, { actor: user, action: 'FIR_RECORD_AMENDED', entityType: 'FIRRecord', entityId: fir.id, entityReference: fir.firNumber, metadata: { status } });
  });
}

export function scheduleCaseVisit({ user, caseId, purpose, scheduledAt, notes = '' }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const linkedComp = state.complaints.find((comp) => comp.caseId === c.id);
    const visitReferenceId = nextFormattedReference('TRV-VST', state.visits.map((v) => v.visitReferenceId));
    const visit = { id: generateId('vst'), visitReferenceId, caseId: c.id, officerId: user.id, citizenId: linkedComp?.citizenId || null, purpose: purpose.trim(), scheduledAt: new Date(scheduledAt).toISOString(), checkInAt: null, latitude: null, longitude: null, locationAccuracy: null, locationStatus: 'NOT_ATTEMPTED', verificationMethod: 'GPS_TIMESTAMP_OTP', status: 'SCHEDULED', notes: notes.trim() || null, demoOtp: null };
    state.visits.unshift(visit);
    state.events.push({ id: generateId('evt'), caseId: c.id, complaintId: linkedComp?.id || null, actorId: user.id, eventType: 'VISIT_SCHEDULED', title: `Investigation Visit Scheduled (${visit.visitReferenceId})`, description: `Scheduled for ${new Date(scheduledAt).toLocaleString()} — ${purpose.trim()}`, visibility: 'CITIZEN_VISIBLE', occurredAt: new Date().toISOString() });
    if (linkedComp?.citizenId) {
      pushNotification(state, { recipientId: linkedComp.citizenId, title: `Investigation Visit Scheduled (${visit.visitReferenceId})`, message: `An officer scheduled a verification visit for case ${c.caseReferenceId}.`, category: 'VISIT', relatedType: 'CASE', relatedId: c.id, relatedReference: c.caseReferenceId });
    }
    appendAudit(state, { actor: user, action: 'VISIT_SCHEDULED', entityType: 'Visit', entityId: visit.id, entityReference: visit.visitReferenceId });
    return visit;
  });
}

export function linkComplaintToCase({ user, caseId, complaintId }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    const comp = state.complaints.find((item) => item.id === complaintId);
    if (!c || !comp) throw new Error('Case or complaint not found.');
    comp.caseId = c.id;
    comp.stationId = c.stationId;
    comp.assignedOfficerId = c.assignedOfficerId || comp.assignedOfficerId;
    comp.status = c.assignedOfficerId ? 'ASSIGNED' : 'ACCEPTED_FOR_PROCESSING';
    comp.updatedAt = new Date().toISOString();
    state.events.push({ id: generateId('evt'), caseId: c.id, complaintId: comp.id, actorId: user.id, eventType: 'COMPLAINT_LINKED', title: `Complaint ${comp.referenceId} Linked`, description: `Linked complaint ${comp.referenceId} to investigation case ${c.caseReferenceId}.`, visibility: 'CITIZEN_VISIBLE', occurredAt: new Date().toISOString() });
    appendAudit(state, { actor: user, action: 'COMPLAINT_LINKED_TO_CASE', entityType: 'Case', entityId: c.id, entityReference: c.caseReferenceId, metadata: { complaintReference: comp.referenceId } });
  });
}

/* --------------------------------------------------------------------------
   6. Notifications
   -------------------------------------------------------------------------- */

export function renderNotificationsInto(listEl, countEl, markAllBtn, user, onUpdated) {
  const state = getState();
  const items = state.notifications.filter((n) => n.recipientId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const unreadCount = items.filter((n) => !n.isRead).length;

  if (countEl) countEl.textContent = String(unreadCount);
  if (markAllBtn) markAllBtn.classList.toggle('tv-hidden', unreadCount === 0);

  if (items.length === 0) {
    listEl.innerHTML = `<div class="tv-sheet tv-empty-state"><h4 style="color:var(--ink-navy);">No notifications yet.</h4><p style="margin:0;font-size:0.9rem;">Updates on complaints, evidence verifications, visits, and SLA alerts will appear here.</p></div>`;
    return;
  }

  listEl.innerHTML = items
    .map(
      (n, idx) => `
      <div style="padding:0.95rem 1.15rem;border-bottom:${idx < items.length - 1 ? 'var(--border-hairline)' : 'none'};background:${n.isRead ? 'var(--white)' : '#F2F7F7'};display:flex;justify-content:space-between;align-items:flex-start;gap:0.85rem;flex-wrap:wrap;">
        <div style="flex:1;min-width:240px;">
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <strong style="color:var(--ink-navy);font-size:0.92rem;">${escapeHtml(n.title)}</strong>
            ${n.relatedReference ? renderReferencePill(n.relatedReference) : ''}
          </div>
          <p style="margin:0.25rem 0;font-size:0.87rem;color:var(--body-text);">${escapeHtml(n.message)}</p>
          <span class="mono" style="font-size:0.75rem;color:var(--secondary-text);">${escapeHtml(formatDateTime(n.createdAt))}</span>
        </div>
        ${
          !n.isRead
            ? `<button type="button" class="tv-btn tv-btn-secondary tv-btn-sm" data-mark-read="${escapeHtml(n.id)}">Mark read</button>`
            : `<span class="mono" style="font-size:0.74rem;color:var(--secondary-text);">Read</span>`
        }
      </div>
    `
    )
    .join('');

  listEl.querySelectorAll('[data-mark-read]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nid = btn.getAttribute('data-mark-read');
      updateState((s) => {
        const item = s.notifications.find((n) => n.id === nid && n.recipientId === user.id);
        if (item) { item.isRead = true; item.readAt = new Date().toISOString(); }
      });
      renderNotificationsInto(listEl, countEl, markAllBtn, user, onUpdated);
      onUpdated?.();
    });
  });

  if (markAllBtn && !markAllBtn.dataset.wired) {
    markAllBtn.dataset.wired = '1';
    markAllBtn.addEventListener('click', () => {
      updateState((s) => {
        const now = new Date().toISOString();
        s.notifications.forEach((n) => {
          if (n.recipientId === user.id && !n.isRead) { n.isRead = true; n.readAt = now; }
        });
      });
      renderNotificationsInto(listEl, countEl, markAllBtn, user, onUpdated);
      onUpdated?.();
    });
  }
}
