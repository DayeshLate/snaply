import express from 'express';
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const AUTH_COOKIE = 'snaply_access_token';
const DIST_DIR = path.join(__dirname, 'frontend', 'dist');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve SPA index.html on direct browser navigations to routes that share prefixes with API routers
app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    req.headers.accept &&
    req.headers.accept.includes('text/html') &&
    !req.path.startsWith('/api/') &&
    !req.path.includes('.')
  ) {
    const indexPath = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
  }
  return next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

// In-memory store replacing PostgreSQL + Redis from snaply-backend
let nextUserId = 1;
let nextGroupId = 1;
let nextMemberId = 1;
let nextFolderId = 1;
let nextMediaId = 1;
let nextMessageId = 1;
let nextNotificationId = 1;
let nextJoinRequestId = 1;

const users = new Map(); // id -> User
const usersByEmail = new Map(); // emailLower -> id
const sessions = new Map(); // token -> userId
const verificationTokens = new Map(); // token -> userId
const groups = new Map(); // id -> Group
const folders = new Map(); // id -> Folder
const mediaItems = new Map(); // id -> Media
const mediaFiles = new Map(); // id -> Buffer
const chatMessages = new Map(); // id -> Message
const joinRequests = new Map(); // id (string) -> JoinRequest
const notifications = new Map(); // id -> Notification

// Helpers
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const actual = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function generateInviteCode() {
  return `SNAP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function sanitizeFilename(name) {
  if (!name) return 'file';
  return String(name).replace(/[\r\n"\\]/g, '_').slice(0, 200) || 'file';
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function isSecureRequest(req) {
  const proto = req.headers['x-forwarded-proto'];
  return req.secure || (typeof proto === 'string' && proto.split(',')[0].trim() === 'https');
}

function setAuthCookie(req, res, token) {
  const parts = [
    `${AUTH_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearAuthCookie(req, res) {
  const parts = [`${AUTH_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function resolveToken(req) {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.trim()) {
    return auth.startsWith('Bearer ') ? auth.slice(7).trim() : auth.trim();
  }
  if (typeof req.query?.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[AUTH_COOKIE] || null;
}

function getSessionUser(req) {
  const token = resolveToken(req);
  if (!token) return null;
  const userId = sessions.get(token);
  if (!userId) return null;
  return users.get(userId) || null;
}

function requireAuth(req, res, next) {
  const user = getSessionUser(req);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized: Please sign in.' });
  }
  req.user = user;
  next();
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    verified: user.isVerified,
    profilePicture: user.profilePicture || null,
    googleEmail: user.googleEmail || null,
    googleId: user.googleId || null,
    driveRootFolderId: user.driveRootFolderId || null,
    googleDriveConnected: Boolean(user.driveConnected),
    createdAt: user.createdAt,
  };
}

function createNotification(userId, title, message) {
  const id = nextNotificationId++;
  const notif = {
    id,
    userId,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  notifications.set(id, notif);
  return notif;
}

function getMembership(group, userId) {
  if (!group) return null;
  return group.members.find((m) => m.userId === userId) || null;
}

function isAdminOrOwner(group, userId) {
  const m = getMembership(group, userId);
  return m && (m.role === 'OWNER' || m.role === 'ADMIN');
}

function serializeMember(m) {
  const u = users.get(m.userId);
  return {
    id: m.id,
    role: m.role,
    userId: m.userId,
    userName: u ? u.name : m.fallbackName || 'Member',
    userEmail: u ? u.email : m.fallbackEmail || '',
    profilePicture: u ? u.profilePicture || null : null,
    joinedAt: m.joinedAt,
    isAccepted: true,
    user: u ? sanitizeUser(u) : { id: m.userId, name: m.fallbackName || 'Member', email: m.fallbackEmail || '' },
  };
}

function serializeMedia(item) {
  const folder = folders.get(item.folderId);
  const group = groups.get(item.groupId);
  const uploader = users.get(item.uploadedById);
  const fileUrl = `/media/stream/${item.id}`;
  return {
    id: item.id,
    fileName: item.fileName,
    mimeType: item.mimeType,
    fileSize: item.fileSize,
    driveFileId: null,
    fileUrl,
    createdAt: item.createdAt,
    uploadedById: item.uploadedById,
    uploadedByName: uploader ? uploader.name : 'Unknown',
    uploadedByEmail: uploader ? uploader.email : '',
    folderId: item.folderId,
    folderName: folder ? folder.name : 'General',
    groupId: item.groupId,
    groupName: group ? group.name : '',
    description: item.description || '',
    tags: item.tags || '',
  };
}

function serializeFolder(folder) {
  const group = groups.get(folder.groupId);
  const owner = users.get(folder.ownerId);
  const folderMedia = [];
  for (const item of mediaItems.values()) {
    if (item.folderId === folder.id) {
      folderMedia.push(serializeMedia(item));
    }
  }
  folderMedia.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return {
    id: folder.id,
    name: folder.name,
    parentFolderId: null,
    driveFolderId: null,
    groupId: folder.groupId,
    groupName: group ? group.name : '',
    ownerId: folder.ownerId,
    ownerName: owner ? owner.name : 'Unknown',
    mediaCount: folderMedia.length,
    createdAt: folder.createdAt,
    media: folderMedia,
  };
}

function serializeGroup(group) {
  const owner = users.get(group.ownerId);
  const memberDTOs = group.members.map(serializeMember);
  const groupFolders = [];
  for (const folder of folders.values()) {
    if (folder.groupId === group.id) {
      groupFolders.push(serializeFolder(folder));
    }
  }
  groupFolders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return {
    id: group.id,
    name: group.name,
    description: group.description || '',
    driveFolderId: null,
    groupDp: group.groupDp || null,
    createdAt: group.createdAt,
    groupMembers: memberDTOs,
    members: memberDTOs,
    folderDTOs: groupFolders,
    folders: groupFolders,
    ownerId: group.ownerId,
    ownerName: owner ? owner.name : '',
    ownerEmail: owner ? owner.email : '',
    inviteCode: group.inviteCode,
  };
}

function serializeMessage(msg) {
  const sender = users.get(msg.senderId);
  const media = msg.mediaId ? mediaItems.get(msg.mediaId) : null;
  return {
    id: msg.id,
    groupId: msg.groupId,
    senderId: msg.senderId,
    senderName: sender ? sender.name : 'Member',
    senderEmail: sender ? sender.email : '',
    senderProfilePicture: sender ? sender.profilePicture || null : null,
    message: msg.message,
    content: msg.message,
    mediaId: msg.mediaId || null,
    mediaUrl: media ? `/media/stream/${media.id}` : null,
    mediaFileName: media ? media.fileName : null,
    mediaMimeType: media ? media.mimeType : null,
    createdAt: msg.createdAt,
  };
}

function serializeJoinRequest(reqObj) {
  return {
    id: reqObj.id,
    groupId: String(reqObj.groupId),
    groupName: reqObj.groupName,
    userId: String(reqObj.userId),
    userName: reqObj.userName,
    userEmail: reqObj.userEmail,
    status: reqObj.status,
    requestAt: reqObj.requestAt,
    requestedAt: reqObj.requestAt,
    respondedAt: reqObj.respondedAt || null,
  };
}

function serializeNotification(n) {
  return {
    id: n.id,
    title: n.title,
    message: n.message,
    isRead: n.isRead,
    read: n.isRead,
    createdAt: n.createdAt,
  };
}

function paginate(items, pageParam, sizeParam, sortBy = 'createdAt', sortDir = 'desc') {
  const page = Math.max(0, Number.parseInt(pageParam, 10) || 0);
  const size = Math.min(100, Math.max(1, Number.parseInt(sizeParam, 10) || 20));
  const dir = String(sortDir).toLowerCase() === 'asc' ? 1 : -1;

  const sorted = [...items].sort((a, b) => {
    const va = a?.[sortBy];
    const vb = b?.[sortBy];
    if (va === vb) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (sortBy === 'createdAt' || sortBy === 'joinedAt') {
      return (new Date(va).getTime() - new Date(vb).getTime()) * dir;
    }
    if (typeof va === 'number' && typeof vb === 'number') {
      return (va - vb) * dir;
    }
    return String(va).localeCompare(String(vb)) * dir;
  });

  const totalElements = sorted.length;
  const totalPages = Math.ceil(totalElements / size);
  const start = page * size;
  const content = sorted.slice(start, start + size);

  return {
    content,
    totalElements,
    totalPages,
    number: page,
    size,
    first: page === 0,
    last: totalPages === 0 || page >= totalPages - 1,
    empty: content.length === 0,
  };
}

function createOrGetUser({ name, email, password, verified = true }) {
  const normalized = String(email).trim().toLowerCase();
  const existingId = usersByEmail.get(normalized);
  if (existingId) {
    return users.get(existingId);
  }
  const id = nextUserId++;
  const { salt, hash } = hashPassword(password || crypto.randomBytes(16).toString('hex'));
  const user = {
    id,
    name: String(name || normalized.split('@')[0]).trim(),
    email: normalized,
    passwordSalt: salt,
    passwordHash: hash,
    role: 'USER',
    isVerified: verified,
    profilePicture: null,
    driveConnected: false,
    googleEmail: null,
    googleId: null,
    driveRootFolderId: null,
    createdAt: new Date().toISOString(),
  };
  users.set(id, user);
  usersByEmail.set(normalized, id);
  return user;
}

function issueSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, user.id);
  return token;
}

// --- Auth Routes ---
const authRouter = express.Router();

authRouter.post('/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }
  const normalized = email.trim().toLowerCase();
  if (usersByEmail.has(normalized)) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }
  const user = createOrGetUser({ name, email: normalized, password, verified: true });
  const vToken = crypto.randomBytes(16).toString('hex');
  verificationTokens.set(vToken, user.id);
  createNotification(user.id, 'Welcome to Snaply', 'Your account is ready. Create a group to start sharing photos.');
  return res.status(200).json({
    token: null,
    user: sanitizeUser(user),
    message: 'Account created! You can now sign in.',
  });
});

authRouter.get('/verify', (req, res) => {
  const { token } = req.query;
  const userId = token ? verificationTokens.get(String(token)) : null;
  if (!userId || !users.has(userId)) {
    return res.status(400).json({ message: 'Invalid or expired verification token.' });
  }
  const user = users.get(userId);
  user.isVerified = true;
  verificationTokens.delete(String(token));
  return res.json({ message: 'Email verified successfully.', email: user.email });
});

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }
  const normalized = email.trim().toLowerCase();
  const userId = usersByEmail.get(normalized);
  const user = userId ? users.get(userId) : null;
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  const token = issueSession(user);
  setAuthCookie(req, res, token);
  return res.json({ token, user: sanitizeUser(user), message: 'Signed in successfully.' });
});

authRouter.post('/dev-login', (req, res) => {
  const email = (req.query?.email || req.body?.email || '').toString().trim().toLowerCase();
  const name = (req.query?.name || req.body?.name || 'Dev User').toString().trim();
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }
  const user = createOrGetUser({ name, email, verified: true });
  const token = issueSession(user);
  setAuthCookie(req, res, token);
  return res.json({ token, user: sanitizeUser(user), message: 'Signed in successfully.' });
});

authRouter.get('/me', requireAuth, (req, res) => {
  return res.json(sanitizeUser(req.user));
});

authRouter.post('/logout', (req, res) => {
  const token = resolveToken(req);
  if (token) sessions.delete(token);
  clearAuthCookie(req, res);
  return res.status(204).send();
});

app.use(['/api/auth', '/auth'], authRouter);

// --- Google Drive Routes (Stubbed — requires Google OAuth credentials) ---
const driveRouter = express.Router();

driveRouter.get('/auth-url', requireAuth, (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(501).json({
      message: 'Google Drive integration is not configured in this environment. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable it.',
    });
  }
  return res.status(501).json({ message: 'Google Drive OAuth callback is unavailable in local stub mode.' });
});

driveRouter.get('/status', requireAuth, (req, res) => {
  return res.json({
    connected: Boolean(req.user.driveConnected),
    googleEmail: req.user.googleEmail || null,
    googleId: req.user.googleId || null,
    driveRootFolderId: req.user.driveRootFolderId || null,
  });
});

driveRouter.post('/disconnect', requireAuth, (req, res) => {
  req.user.driveConnected = false;
  req.user.googleEmail = null;
  req.user.googleId = null;
  req.user.driveRootFolderId = null;
  return res.json({ connected: false });
});

app.use(['/api/drive', '/drive'], driveRouter);

// --- Group Routes ---
const groupRouter = express.Router();
groupRouter.use(requireAuth);

groupRouter.get(['/getAll', '/getAllGroups', '/'], (req, res) => {
  const list = [];
  for (const g of groups.values()) {
    if (getMembership(g, req.user.id)) {
      list.push(serializeGroup(g));
    }
  }
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(list);
});

groupRouter.post('/create', (req, res) => {
  const { name, description } = req.body || {};
  if (!name?.trim()) {
    return res.status(400).json({ message: 'Group name is required.' });
  }
  const id = nextGroupId++;
  const now = new Date().toISOString();
  const group = {
    id,
    name: name.trim(),
    description: (description || '').trim(),
    inviteCode: generateInviteCode(),
    ownerId: req.user.id,
    groupDp: null,
    createdAt: now,
    members: [
      {
        id: nextMemberId++,
        userId: req.user.id,
        role: 'OWNER',
        joinedAt: now,
      },
    ],
  };
  groups.set(id, group);
  createNotification(req.user.id, 'Group Created', `You created "${group.name}".`);
  return res.json(serializeGroup(group));
});

groupRouter.get(['/get/:id', '/:id'], (req, res) => {
  const id = Number(req.params.id);
  const group = groups.get(id);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'You are not a member of this group.' });
  }
  return res.json(serializeGroup(group));
});

groupRouter.delete(['/delete/:id', '/:id'], (req, res) => {
  const id = Number(req.params.id);
  const group = groups.get(id);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (group.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Only the group owner can delete this group.' });
  }
  groups.delete(id);
  for (const [fId, f] of folders.entries()) {
    if (f.groupId === id) folders.delete(fId);
  }
  for (const [mId, m] of mediaItems.entries()) {
    if (m.groupId === id) {
      mediaItems.delete(mId);
      mediaFiles.delete(mId);
    }
  }
  for (const [msgId, msg] of chatMessages.entries()) {
    if (msg.groupId === id) chatMessages.delete(msgId);
  }
  for (const [jrId, jr] of joinRequests.entries()) {
    if (jr.groupId === id) joinRequests.delete(jrId);
  }
  return res.json({ message: 'Group deleted successfully.' });
});

groupRouter.post(['/:groupId/members/add', '/:groupId/add-member'], (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!isAdminOrOwner(group, req.user.id)) {
    return res.status(403).json({ message: 'Only owners or admins can add members.' });
  }
  const { email, role = 'EDITOR' } = req.body || {};
  if (!email?.trim()) {
    return res.status(400).json({ message: 'Member email is required.' });
  }
  const normalized = email.trim().toLowerCase();
  const targetUser = createOrGetUser({ name: normalized.split('@')[0], email: normalized, verified: true });
  if (getMembership(group, targetUser.id)) {
    return res.status(409).json({ message: 'User is already a member of this group.' });
  }
  const allowedRoles = new Set(['ADMIN', 'EDITOR', 'VIEWER']);
  const safeRole = allowedRoles.has(String(role).toUpperCase()) ? String(role).toUpperCase() : 'EDITOR';
  const member = {
    id: nextMemberId++,
    userId: targetUser.id,
    role: safeRole,
    joinedAt: new Date().toISOString(),
  };
  group.members.push(member);
  createNotification(targetUser.id, 'Added to Group', `${req.user.name} added you to "${group.name}".`);
  return res.json(serializeMember(member));
});

groupRouter.post('/delete/:groupId/member/:memberId', (req, res) => {
  const groupId = Number(req.params.groupId);
  const targetId = Number(req.params.memberId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  const target = group.members.find((m) => m.id === targetId || m.userId === targetId);
  if (!target) return res.status(404).json({ message: 'Member not found.' });
  if (target.role === 'OWNER') {
    return res.status(400).json({ message: 'Cannot remove the group owner.' });
  }
  if (!isAdminOrOwner(group, req.user.id) && target.userId !== req.user.id) {
    return res.status(403).json({ message: 'Insufficient permissions to remove this member.' });
  }
  group.members = group.members.filter((m) => m.id !== target.id);
  return res.json({ message: 'Member removed.' });
});

groupRouter.post('/changeRole/:groupId/:memberId', (req, res) => {
  const groupId = Number(req.params.groupId);
  const targetId = Number(req.params.memberId);
  const role = String(req.query?.role || req.body?.role || '').toUpperCase();
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!isAdminOrOwner(group, req.user.id)) {
    return res.status(403).json({ message: 'Only owners or admins can change roles.' });
  }
  const target = group.members.find((m) => m.id === targetId || m.userId === targetId);
  if (!target) return res.status(404).json({ message: 'Member not found.' });
  if (target.role === 'OWNER') {
    return res.status(400).json({ message: 'Cannot change the owner role.' });
  }
  const allowedRoles = new Set(['ADMIN', 'EDITOR', 'VIEWER']);
  if (!allowedRoles.has(role)) {
    return res.status(400).json({ message: 'Invalid role.' });
  }
  target.role = role;
  return res.json(serializeMember(target));
});

groupRouter.post(['/join/:inviteCode', '/request/:inviteCode'], (req, res) => {
  const code = String(req.params.inviteCode || '').trim().toLowerCase();
  const group = Array.from(groups.values()).find((g) => g.inviteCode.toLowerCase() === code);
  if (!group) {
    return res.status(404).json({ message: 'Invalid invite code.' });
  }
  if (getMembership(group, req.user.id)) {
    return res.status(409).json({ message: 'You are already a member of this group.' });
  }
  const duplicate = Array.from(joinRequests.values()).find(
    (r) => r.groupId === group.id && r.userId === req.user.id && r.status === 'PENDING'
  );
  if (duplicate) {
    return res.json(serializeJoinRequest(duplicate));
  }
  const jrId = String(nextJoinRequestId++);
  const jr = {
    id: jrId,
    groupId: group.id,
    groupName: group.name,
    userId: req.user.id,
    userName: req.user.name,
    userEmail: req.user.email,
    status: 'PENDING',
    requestAt: new Date().toISOString(),
    respondedAt: null,
  };
  joinRequests.set(jrId, jr);
  createNotification(group.ownerId, 'New Join Request', `${req.user.name} requested to join "${group.name}".`);
  return res.json(serializeJoinRequest(jr));
});

app.use(['/group', '/groups', '/api/group', '/api/groups'], groupRouter);

// --- Folder Routes ---
const folderRouter = express.Router();
folderRouter.use(requireAuth);

folderRouter.get('/getAllFolders', (req, res) => {
  const result = [];
  for (const f of folders.values()) {
    const g = groups.get(f.groupId);
    if (g && getMembership(g, req.user.id)) {
      result.push(serializeFolder(f));
    }
  }
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(result);
});

folderRouter.get('/paged', (req, res) => {
  const result = [];
  for (const f of folders.values()) {
    const g = groups.get(f.groupId);
    if (g && getMembership(g, req.user.id)) {
      result.push(serializeFolder(f));
    }
  }
  return res.json(paginate(result, req.query.page, req.query.size, req.query.sortBy, req.query.sortDir));
});

folderRouter.get('/group/:groupId/paged', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'You are not a member of this group.' });
  }
  const result = [];
  for (const f of folders.values()) {
    if (f.groupId === groupId) result.push(serializeFolder(f));
  }
  return res.json(paginate(result, req.query.page, req.query.size, req.query.sortBy, req.query.sortDir));
});

folderRouter.post('/addFolder/:groupId', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  const membership = getMembership(group, req.user.id);
  if (!membership || membership.role === 'VIEWER') {
    return res.status(403).json({ message: 'Insufficient permissions to create folders.' });
  }
  const name = req.body?.name?.trim();
  if (!name) return res.status(400).json({ message: 'Folder name is required.' });
  const id = nextFolderId++;
  const folder = {
    id,
    name,
    groupId,
    ownerId: req.user.id,
    createdAt: new Date().toISOString(),
  };
  folders.set(id, folder);
  return res.json(serializeFolder(folder));
});

function handleDeleteFolder(req, res) {
  const groupId = Number(req.params.groupId);
  const folderId = Number(req.params.folderId);
  const group = groups.get(groupId);
  const folder = folders.get(folderId);
  if (!group || !folder || folder.groupId !== groupId) {
    return res.status(404).json({ message: 'Folder not found.' });
  }
  if (!isAdminOrOwner(group, req.user.id) && folder.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Insufficient permissions to delete this folder.' });
  }
  folders.delete(folderId);
  for (const [mId, m] of mediaItems.entries()) {
    if (m.folderId === folderId) {
      mediaItems.delete(mId);
      mediaFiles.delete(mId);
    }
  }
  return res.json({ message: 'Folder deleted.' });
}

folderRouter.delete('/deleteFolderByOwner/:groupId/:folderId', handleDeleteFolder);
folderRouter.delete('/deleteFolderByAdmin/:groupId/:folderId', handleDeleteFolder);
folderRouter.delete('/owner/:groupId/:folderId', handleDeleteFolder);
folderRouter.delete('/admin/:groupId/:folderId', handleDeleteFolder);

app.use(['/folder', '/folders', '/api/folder', '/api/folders'], folderRouter);

// --- Semantic Search & Embedding Routes (must precede /media/:id conflicts) ---
app.post(['/api/media/search', '/media/search'], requireAuth, (req, res) => {
  const { query = '', groupId, folderId, limit = 20, startDate, endDate } = req.body || {};
  const q = String(query).trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const startMs = startDate ? new Date(startDate).getTime() : null;
  const endMs = endDate ? new Date(endDate).getTime() : null;

  const matches = [];
  for (const item of mediaItems.values()) {
    const g = groups.get(item.groupId);
    if (!g || !getMembership(g, req.user.id)) continue;
    if (groupId && Number(item.groupId) !== Number(groupId)) continue;
    if (folderId && Number(item.folderId) !== Number(folderId)) continue;
    const itemMs = new Date(item.createdAt).getTime();
    if (startMs && itemMs < startMs) continue;
    if (endMs && itemMs > endMs) continue;

    const folder = folders.get(item.folderId);
    const haystack = `${item.fileName} ${folder?.name || ''} ${g.name} ${item.description || ''} ${item.tags || ''}`.toLowerCase();
    if (tokens.length > 0 && !tokens.some((t) => haystack.includes(t))) continue;

    const hitCount = tokens.length ? tokens.filter((t) => haystack.includes(t)).length : 1;
    const similarity = tokens.length ? Math.min(0.98, 0.55 + 0.4 * (hitCount / tokens.length)) : 0.85;

    matches.push({
      mediaId: item.id,
      fileName: item.fileName,
      fileUrl: `/media/stream/${item.id}`,
      mimeType: item.mimeType,
      fileSize: item.fileSize,
      createdAt: item.createdAt,
      folderId: item.folderId,
      folderName: folder ? folder.name : 'General',
      groupId: item.groupId,
      groupName: g.name,
      description: item.description || item.fileName,
      tags: item.tags || '',
      similarity,
      matchType: 'KEYWORD',
    });
  }

  matches.sort((a, b) => b.similarity - a.similarity);
  return res.json(matches.slice(0, Math.min(100, Number(limit) || 20)));
});

app.get(['/api/media/embeddings/status', '/media/embeddings/status'], requireAuth, (req, res) => {
  let count = 0;
  for (const item of mediaItems.values()) {
    const g = groups.get(item.groupId);
    if (g && getMembership(g, req.user.id)) count++;
  }
  return res.json({
    totalMedia: count,
    indexedCount: count,
    completedCount: count,
    pendingCount: 0,
    processingCount: 0,
    failedCount: 0,
    isProcessing: false,
    activeProvider: 'Local Keyword Search',
    visionModel: 'disabled',
    embeddingModel: 'keyword-fallback',
  });
});

app.post(['/api/media/embeddings/index-all', '/media/embeddings/index-all'], requireAuth, (req, res) => {
  return res.json({ status: 'success', enqueuedCount: 0 });
});

app.post(['/api/media/embeddings/process-batch', '/media/embeddings/process-batch'], requireAuth, (req, res) => {
  return res.json({ status: 'success', processedCount: 0 });
});

app.post(['/api/media/embeddings/retry-failed', '/media/embeddings/retry-failed'], requireAuth, (req, res) => {
  return res.json({ status: 'success' });
});

app.post(['/api/media/embeddings/index/:mediaId', '/media/embeddings/index/:mediaId'], requireAuth, (req, res) => {
  return res.json({ status: 'success', mediaId: Number(req.params.mediaId) });
});

// --- Media Routes ---
const mediaRouter = express.Router();
mediaRouter.use(requireAuth);

mediaRouter.post('/upload', upload.single('file'), (req, res) => {
  const folderId = Number(req.body?.folderId);
  const folder = folders.get(folderId);
  if (!folder) return res.status(404).json({ message: 'Folder not found.' });
  const group = groups.get(folder.groupId);
  const membership = getMembership(group, req.user.id);
  if (!membership || membership.role === 'VIEWER') {
    return res.status(403).json({ message: 'Insufficient permissions to upload media.' });
  }
  if (!req.file) {
    return res.status(400).json({ message: 'No file provided.' });
  }
  const id = nextMediaId++;
  const item = {
    id,
    fileName: sanitizeFilename(req.file.originalname),
    mimeType: req.file.mimetype || 'application/octet-stream',
    fileSize: req.file.size,
    folderId,
    groupId: folder.groupId,
    uploadedById: req.user.id,
    description: '',
    tags: '',
    createdAt: new Date().toISOString(),
  };
  mediaItems.set(id, item);
  mediaFiles.set(id, req.file.buffer);
  return res.json(serializeMedia(item));
});

mediaRouter.get('/download/:mediaId', (req, res) => {
  const id = Number(req.params.mediaId);
  const item = mediaItems.get(id);
  const buf = mediaFiles.get(id);
  if (!item || !buf) return res.status(404).json({ message: 'Media not found.' });
  const group = groups.get(item.groupId);
  if (!group || !getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  res.setHeader('Content-Type', item.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${sanitizeFilename(item.fileName)}"`);
  return res.send(buf);
});

mediaRouter.get('/stream/:mediaId', (req, res) => {
  const id = Number(req.params.mediaId);
  const item = mediaItems.get(id);
  const buf = mediaFiles.get(id);
  if (!item || !buf) return res.status(404).json({ message: 'Media not found.' });
  const group = groups.get(item.groupId);
  if (!group || !getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }

  const total = buf.length;
  const range = req.headers.range;
  const contentType = item.mimeType || 'application/octet-stream';

  if (range && range.startsWith('bytes=')) {
    const [startStr, endStr] = range.slice(6).split('-');
    const start = startStr ? Number.parseInt(startStr, 10) : 0;
    const end = endStr ? Math.min(Number.parseInt(endStr, 10), total - 1) : total - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
      res.setHeader('Content-Range', `bytes */${total}`);
      return res.status(416).end();
    }
    const chunk = buf.subarray(start, end + 1);
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Length', String(chunk.length));
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${sanitizeFilename(item.fileName)}"`);
    return res.send(chunk);
  }

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', String(total));
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Disposition', `inline; filename="${sanitizeFilename(item.fileName)}"`);
  return res.send(buf);
});

mediaRouter.get('/get/:mediaId', (req, res) => {
  const item = mediaItems.get(Number(req.params.mediaId));
  if (!item) return res.status(404).json({ message: 'Media not found.' });
  const group = groups.get(item.groupId);
  if (!group || !getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  return res.json(serializeMedia(item));
});

mediaRouter.put('/update/:mediaId', (req, res) => {
  const item = mediaItems.get(Number(req.params.mediaId));
  if (!item) return res.status(404).json({ message: 'Media not found.' });
  const group = groups.get(item.groupId);
  const membership = getMembership(group, req.user.id);
  if (!membership || membership.role === 'VIEWER') {
    return res.status(403).json({ message: 'Insufficient permissions.' });
  }
  if (req.body?.fileName?.trim()) {
    item.fileName = sanitizeFilename(req.body.fileName.trim());
  }
  if (req.body?.folderId) {
    const targetFolder = folders.get(Number(req.body.folderId));
    if (!targetFolder || targetFolder.groupId !== item.groupId) {
      return res.status(400).json({ message: 'Target folder not found in this group.' });
    }
    item.folderId = targetFolder.id;
  }
  return res.json(serializeMedia(item));
});

mediaRouter.delete('/delete/:mediaId', (req, res) => {
  const id = Number(req.params.mediaId);
  const item = mediaItems.get(id);
  if (!item) return res.status(404).json({ message: 'Media not found.' });
  const group = groups.get(item.groupId);
  if (!isAdminOrOwner(group, req.user.id) && item.uploadedById !== req.user.id) {
    return res.status(403).json({ message: 'Insufficient permissions to delete this media.' });
  }
  mediaItems.delete(id);
  mediaFiles.delete(id);
  return res.json({ message: 'Media deleted.' });
});

function getFolderMediaHandler(req, res) {
  const folderId = Number(req.params.folderId);
  const folder = folders.get(folderId);
  if (!folder) return res.status(404).json({ message: 'Folder not found.' });
  const group = groups.get(folder.groupId);
  if (!group || !getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const items = [];
  for (const item of mediaItems.values()) {
    if (item.folderId === folderId) items.push(serializeMedia(item));
  }
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(items);
}

mediaRouter.get('/getAllMedia/:folderId', getFolderMediaHandler);
mediaRouter.post('/getAllMedia/:folderId', getFolderMediaHandler);

mediaRouter.get(['/folder/:folderId/paged', '/getAllMedia/:folderId/paged'], (req, res) => {
  const folderId = Number(req.params.folderId);
  const folder = folders.get(folderId);
  if (!folder) return res.status(404).json({ message: 'Folder not found.' });
  const group = groups.get(folder.groupId);
  if (!group || !getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const items = [];
  for (const item of mediaItems.values()) {
    if (item.folderId === folderId) items.push(serializeMedia(item));
  }
  return res.json(paginate(items, req.query.page, req.query.size, req.query.sortBy, req.query.sortDir));
});

mediaRouter.get('/group/:groupId', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const items = [];
  for (const item of mediaItems.values()) {
    if (item.groupId === groupId) items.push(serializeMedia(item));
  }
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(items);
});

mediaRouter.get('/group/:groupId/paged', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const items = [];
  for (const item of mediaItems.values()) {
    if (item.groupId === groupId) items.push(serializeMedia(item));
  }
  return res.json(paginate(items, req.query.page, req.query.size, req.query.sortBy, req.query.sortDir));
});

mediaRouter.get('/user/paged', (req, res) => {
  const items = [];
  for (const item of mediaItems.values()) {
    const group = groups.get(item.groupId);
    if (group && getMembership(group, req.user.id)) {
      items.push(serializeMedia(item));
    }
  }
  return res.json(paginate(items, req.query.page, req.query.size, req.query.sortBy, req.query.sortDir));
});

function getCountHandler(req, res) {
  const folderId = Number(req.params.folderId);
  let count = 0;
  for (const item of mediaItems.values()) {
    if (item.folderId === folderId) count++;
  }
  return res.json(count);
}

mediaRouter.get('/getCount/:folderId', getCountHandler);
mediaRouter.post('/getCount/:folderId', getCountHandler);

app.use(['/media', '/api/media'], mediaRouter);

// --- Chat Routes ---
const chatRouter = express.Router();
chatRouter.use(requireAuth);

chatRouter.get('/:groupId/messages', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const list = [];
  for (const msg of chatMessages.values()) {
    if (msg.groupId === groupId) list.push(serializeMessage(msg));
  }
  list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return res.json(list);
});

chatRouter.get('/:groupId/messages/paged', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const list = [];
  for (const msg of chatMessages.values()) {
    if (msg.groupId === groupId) list.push(serializeMessage(msg));
  }
  return res.json(paginate(list, req.query.page, req.query.size, 'createdAt', 'asc'));
});

chatRouter.post('/:groupId/send', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!getMembership(group, req.user.id)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  const text = (req.body?.message ?? req.body?.content ?? '').toString().trim();
  const mediaId = req.body?.mediaId ? Number(req.body.mediaId) : null;
  if (!text && !mediaId) {
    return res.status(400).json({ message: 'Message or attachment is required.' });
  }
  const id = nextMessageId++;
  const msg = {
    id,
    groupId,
    senderId: req.user.id,
    message: text,
    mediaId,
    createdAt: new Date().toISOString(),
  };
  chatMessages.set(id, msg);
  return res.json(serializeMessage(msg));
});

chatRouter.delete('/messages/:messageId', (req, res) => {
  const id = Number(req.params.messageId);
  const msg = chatMessages.get(id);
  if (!msg) return res.status(404).json({ message: 'Message not found.' });
  const group = groups.get(msg.groupId);
  if (msg.senderId !== req.user.id && !isAdminOrOwner(group, req.user.id)) {
    return res.status(403).json({ message: 'Insufficient permissions.' });
  }
  chatMessages.delete(id);
  return res.json('Message deleted');
});

app.use('/chat', chatRouter);

// --- Join Request Routes ---
const jrRouter = express.Router();
jrRouter.use(requireAuth);

jrRouter.get(['/getAll', '/'], (req, res) => {
  const list = [];
  for (const jr of joinRequests.values()) {
    const group = groups.get(jr.groupId);
    if (jr.userId === req.user.id || (group && isAdminOrOwner(group, req.user.id))) {
      list.push(serializeJoinRequest(jr));
    }
  }
  return res.json(list);
});

jrRouter.get('/getByGroup/:groupId', (req, res) => {
  const groupId = Number(req.params.groupId);
  const group = groups.get(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found.' });
  if (!isAdminOrOwner(group, req.user.id)) {
    return res.status(403).json({ message: 'Insufficient permissions.' });
  }
  const list = [];
  for (const jr of joinRequests.values()) {
    if (jr.groupId === groupId && jr.status === 'PENDING') {
      list.push(serializeJoinRequest(jr));
    }
  }
  return res.json(list);
});

jrRouter.get('/getById/:id', (req, res) => {
  const jr = joinRequests.get(String(req.params.id));
  if (!jr) return res.status(404).json({ message: 'Join request not found.' });
  return res.json(serializeJoinRequest(jr));
});

jrRouter.post('/:requestId/accept', (req, res) => {
  const jr = joinRequests.get(String(req.params.requestId));
  if (!jr) return res.status(404).json({ message: 'Join request not found.' });
  const group = groups.get(jr.groupId);
  if (!group || !isAdminOrOwner(group, req.user.id)) {
    return res.status(403).json({ message: 'Insufficient permissions.' });
  }
  jr.status = 'ACCEPTED';
  jr.respondedAt = new Date().toISOString();
  let member = getMembership(group, jr.userId);
  if (!member) {
    member = {
      id: nextMemberId++,
      userId: jr.userId,
      role: 'VIEWER',
      joinedAt: jr.respondedAt,
    };
    group.members.push(member);
  }
  createNotification(jr.userId, 'Request Accepted', `Your request to join "${group.name}" was accepted.`);
  return res.json(serializeMember(member));
});

jrRouter.post('/:requestId/reject', (req, res) => {
  const jr = joinRequests.get(String(req.params.requestId));
  if (!jr) return res.status(404).json({ message: 'Join request not found.' });
  const group = groups.get(jr.groupId);
  if (!group || !isAdminOrOwner(group, req.user.id)) {
    return res.status(403).json({ message: 'Insufficient permissions.' });
  }
  jr.status = 'REJECTED';
  jr.respondedAt = new Date().toISOString();
  createNotification(jr.userId, 'Request Declined', `Your request to join "${group.name}" was declined.`);
  return res.json(serializeJoinRequest(jr));
});

app.use(['/JoinRequest', '/joinRequest', '/join-request', '/join-requests', '/api/JoinRequest', '/api/join-requests'], jrRouter);

// --- Notification Routes ---
const notifRouter = express.Router();
notifRouter.use(requireAuth);

notifRouter.get('/', (req, res) => {
  const list = [];
  for (const n of notifications.values()) {
    if (n.userId === req.user.id) list.push(serializeNotification(n));
  }
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(list);
});

notifRouter.get('/unread', (req, res) => {
  const list = [];
  for (const n of notifications.values()) {
    if (n.userId === req.user.id && !n.isRead) list.push(serializeNotification(n));
  }
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json(list);
});

notifRouter.get('/unread-count', (req, res) => {
  let count = 0;
  for (const n of notifications.values()) {
    if (n.userId === req.user.id && !n.isRead) count++;
  }
  return res.json({ unreadCount: count });
});

notifRouter.put('/:id/read', (req, res) => {
  const n = notifications.get(Number(req.params.id));
  if (!n || n.userId !== req.user.id) {
    return res.status(404).json({ message: 'Notification not found.' });
  }
  n.isRead = true;
  return res.json(serializeNotification(n));
});

notifRouter.put('/read-all', (req, res) => {
  for (const n of notifications.values()) {
    if (n.userId === req.user.id) n.isRead = true;
  }
  return res.json({ message: 'All notifications marked as read.' });
});

app.use(['/api/notifications', '/notifications'], notifRouter);

// --- Static Frontend & SPA Fallback ---
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

const API_PREFIXES = ['/api/', '/group/', '/groups/', '/folder/', '/folders/', '/media/', '/chat/', '/JoinRequest/', '/joinRequest/'];

app.use((req, res) => {
  if (req.method === 'GET' && !API_PREFIXES.some((prefix) => req.path.startsWith(prefix))) {
    const indexPath = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    return res.status(503).send('Frontend build not found. Run npm run build first.');
  }
  return res.status(404).json({ message: `Not found: ${req.method} ${req.path}` });
});

// Error handler (including multer file size errors)
app.use((err, req, res, _next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File exceeds the 100MB upload limit.' });
  }
  console.error('[Snaply Server Error]', err);
  return res.status(500).json({ message: err?.message || 'Internal server error.' });
});

app.listen(PORT, HOST, () => {
  console.log(`Snaply server listening on http://${HOST}:${PORT}`);
});
