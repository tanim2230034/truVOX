/* ==========================================================================
   truVOX — Demo Authentication, Session & Role-Based Access Control
   Handles login, registration, logout, session storage, and permission checks.
   ========================================================================== */

import { appendAudit, generateId, getState, updateState } from './data.js';

const SESSION_KEY = 'truvox_session_v1';

// Optional alias map if original @truvox.local emails are entered
const EMAIL_ALIASES = {
  'citizen@truvox.local': 'citizen@truvox.demo',
  'officer@truvox.local': 'officer@truvox.demo',
  'oc@truvox.local': 'oc@truvox.demo',
  'senior@truvox.local': 'sp@truvox.demo',
  'dcgulshan@truvox.demo': 'sp@truvox.demo',
  'admin@truvox.local': 'admin@truvox.demo'
};

// Resolve the root URL of the project regardless of subfolder depth
export function getProjectRootUrl() {
  return new URL('../', import.meta.url).href;
}

// Return the home dashboard path for any role
export function getHomeRouteForRole(role) {
  const root = getProjectRootUrl();
  switch (role) {
    case 'POLICE_OFFICER':
      return `${root}pages/police/dashboard.html`;
    case 'OC':
      return `${root}pages/oc/dashboard.html`;
    case 'SENIOR_AUTHORITY':
      return `${root}pages/senior-authority/dashboard.html`;
    case 'SYSTEM_ADMIN':
      return `${root}pages/admin/dashboard.html`;
    case 'CITIZEN':
    default:
      return `${root}pages/citizen/dashboard.html`;
  }
}

// Return the currently logged-in user (with station and permissions attached) or null
export function getSessionUser() {
  let session = null;
  try {
    session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    session = null;
  }
  if (!session || !session.userId) return null;

  const state = getState();
  const user = state.users.find((u) => u.id === session.userId);
  if (!user || !user.isActive) {
    clearSession();
    return null;
  }

  const station = user.stationId ? state.stations.find((s) => s.id === user.stationId) || null : null;
  const permissionSet = new Set();
  for (const rName of user.roles) {
    const roleDef = state.roles.find((r) => r.name === rName);
    if (roleDef) {
      roleDef.permissionKeys.forEach((k) => permissionSet.add(k));
    }
  }

  return {
    ...user,
    station,
    permissions: Array.from(permissionSet)
  };
}

export function setSessionUser(userId) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, signedInAt: new Date().toISOString() }));
  } catch {
    // Ignore storage errors
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

// Validate demo login credentials and start a session
export function loginWithCredentials(email, password) {
  const cleaned = (email || '').trim().toLowerCase();
  const normalized = EMAIL_ALIASES[cleaned] || cleaned;
  const state = getState();
  const user = state.users.find((u) => u.email.toLowerCase() === normalized);

  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.');
  }
  if (!user.isActive) {
    throw new Error('This account has been deactivated by an administrator.');
  }

  setSessionUser(user.id);
  updateState((s) => {
    appendAudit(s, {
      actor: user,
      action: 'USER_LOGIN_DEMO',
      entityType: 'User',
      entityId: user.id,
      entityReference: user.email
    });
  });

  return getSessionUser();
}

// Register a new citizen account in localStorage
export function registerCitizenAccount({ fullName, email, mobile, address, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const state = getState();
  if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }
  if (state.users.some((u) => u.mobile === mobile.trim())) {
    throw new Error('An account with this mobile number already exists.');
  }

  const created = updateState((s) => {
    const newUser = {
      id: generateId('usr'),
      fullName: fullName.trim(),
      email: cleanEmail,
      mobile: mobile.trim(),
      password,
      address: (address || '').trim() || null,
      badgeNumber: null,
      designation: null,
      stationId: null,
      roles: ['CITIZEN'],
      primaryRole: 'CITIZEN',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    s.users.push(newUser);
    appendAudit(s, {
      actor: newUser,
      action: 'CITIZEN_REGISTERED',
      entityType: 'User',
      entityId: newUser.id,
      entityReference: newUser.email
    });
    return newUser;
  });

  setSessionUser(created.id);
  return getSessionUser();
}

export function logoutSession() {
  const user = getSessionUser();
  if (user) {
    updateState((s) => {
      appendAudit(s, {
        actor: user,
        action: 'USER_LOGOUT_DEMO',
        entityType: 'User',
        entityId: user.id,
        entityReference: user.email
      });
    });
  }
  clearSession();
}

export function hasRole(user, ...roles) {
  if (!user || !Array.isArray(user.roles)) return false;
  return user.roles.some((r) => roles.includes(r));
}

export function hasPermission(user, perm) {
  if (!user || !Array.isArray(user.permissions)) return false;
  return user.permissions.includes(perm);
}

// Record-level permission: who can view a given complaint
export function canAccessComplaint(user, complaint, state) {
  if (!user || !complaint) return false;
  // System Admin cannot inspect complaint contents
  if (hasRole(user, 'SYSTEM_ADMIN') && !hasRole(user, 'SENIOR_AUTHORITY', 'OC', 'POLICE_OFFICER', 'CITIZEN')) {
    return false;
  }
  if (hasRole(user, 'SENIOR_AUTHORITY')) return true;
  if (hasRole(user, 'CITIZEN') && complaint.citizenId === user.id) return true;
  if (hasRole(user, 'OC')) {
    if (!user.stationId || !complaint.stationId) return true;
    return complaint.stationId === user.stationId;
  }
  if (hasRole(user, 'POLICE_OFFICER')) {
    if (complaint.assignedOfficerId === user.id) return true;
    const linkedCase = complaint.caseId ? state.cases.find((c) => c.id === complaint.caseId) : null;
    if (linkedCase && (linkedCase.assignedOfficerId === user.id || linkedCase.supervisingOfficerId === user.id)) {
      return true;
    }
    // Intake queue: allow viewing unassigned complaints within the officer's station
    if (!complaint.assignedOfficerId) {
      if (!complaint.stationId || !user.stationId || complaint.stationId === user.stationId) return true;
    }
    return false;
  }
  return false;
}

// Record-level permission: who can view a given case
export function canAccessCase(user, caseRecord, state) {
  if (!user || !caseRecord) return false;
  if (hasRole(user, 'SYSTEM_ADMIN') && !hasRole(user, 'SENIOR_AUTHORITY', 'OC', 'POLICE_OFFICER', 'CITIZEN')) {
    return false;
  }
  if (hasRole(user, 'SENIOR_AUTHORITY')) return true;
  if (hasRole(user, 'OC')) {
    if (!user.stationId) return true;
    return caseRecord.stationId === user.stationId;
  }
  if (hasRole(user, 'POLICE_OFFICER')) {
    // Investigating officers access only cases assigned to or supervised by them
    if (caseRecord.assignedOfficerId === user.id) return true;
    if (caseRecord.supervisingOfficerId === user.id) return true;
    return false;
  }
  if (hasRole(user, 'CITIZEN')) {
    return state.complaints.some((c) => c.caseId === caseRecord.id && c.citizenId === user.id);
  }
  return false;
}

// Confidential reports are restricted to Senior Authority / explicit permission holders
export function canReviewConfidential(user) {
  if (!user) return false;
  if (hasRole(user, 'SYSTEM_ADMIN') && !hasRole(user, 'SENIOR_AUTHORITY')) {
    return false;
  }
  if (hasRole(user, 'SENIOR_AUTHORITY')) return true;
  return hasPermission(user, 'confidential:review');
}

// Protect role-specific pages from unauthorized access
export function requireAuthGuard(allowedRoles = null) {
  const root = getProjectRootUrl();
  const user = getSessionUser();
  if (!user) {
    window.location.replace(`${root}pages/login.html`);
    return null;
  }
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !hasRole(user, ...allowedRoles)) {
    window.location.replace(`${root}pages/access-denied.html`);
    return null;
  }
  return user;
}

export function redirectIfAuthenticated() {
  const user = getSessionUser();
  if (user) {
    window.location.replace(getHomeRouteForRole(user.primaryRole));
    return true;
  }
  return false;
}
