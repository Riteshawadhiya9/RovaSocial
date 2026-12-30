import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { MediaAsset, Notification, Post, User } from './models.js';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env'), quiet: true });
const required = ['MONGODB_URI', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) missing.push('JWT_SECRET (at least 32 characters)');
if (missing.length) {
  console.error(`Missing configuration: ${missing.join(', ')}`);
  process.exit(1);
}

cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
const app = express();
app.disable('x-powered-by');
const origins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173').split(',').map((item) => item.trim());
const frontendOrigin = origins[0];
app.use(cors({ origin(origin, callback) { callback(null, !origin || origins.includes(origin)); } }));
app.use(express.json({ limit: '64kb' }));
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });
const uploadLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false });

const emailPassword = z.object({ email: z.email().max(254), password: z.string().min(10).max(128), name: z.string().trim().min(2).max(100).optional() });
const postInput = z.object({ text: z.string().trim().min(1).max(2200), platformIds: z.array(z.enum(['instagram', 'facebook', 'x', 'youtube', 'whatsapp'])).min(1).max(5), mediaIds: z.array(z.string()).max(12).default([]), status: z.enum(['draft', 'scheduled']).default('draft'), scheduledAtUtc: z.string().datetime({ offset: true }).nullable().optional(), scheduledTimezone: z.literal('Asia/Kolkata').nullable().optional() });
const publicUser = (user) => ({ id: String(user._id), email: user.email, name: user.name || '', photoUrl: user.photoUrl || null, photoType: user.photoType || null, photoSize: user.photoSize || null });
const publicPost = (post) => ({ id: String(post._id), text: post.text, platformIds: post.platformIds, mediaIds: post.mediaIds, status: post.status, scheduledAtUtc: post.scheduledAtUtc?.toISOString() || null, scheduledTimezone: post.scheduledTimezone || null, createdAt: post.createdAt.toISOString(), updatedAt: post.updatedAt.toISOString() });
const publicMedia = (asset) => ({ id: String(asset._id), name: asset.name, type: asset.type, size: asset.size, previewUrl: asset.secureUrl, createdAt: asset.createdAt.toISOString(), storage: 'cloudinary' });
const publicNotification = (item) => ({ id: String(item._id), title: item.title, detail: item.detail || '', href: item.href, readAt: item.readAt?.toISOString() || null, createdAt: item.createdAt.toISOString() });
const invalid = (response, message) => response.status(400).json({ error: message });
const objectId = (id) => mongoose.isValidObjectId(id);

async function requireAuth(request, response, next) {
  try {
    const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return response.status(401).json({ error: 'Sign in to continue.' });
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!objectId(payload.sub)) throw new Error('Invalid token');
    const user = await User.findById(payload.sub).select('_id email name photoUrl photoType photoSize photoPublicId');
    if (!user) throw new Error('User missing');
    request.user = user;
    next();
  } catch { response.status(401).json({ error: 'Your session is invalid or expired. Sign in again.' }); }
}
const issueToken = (user) => jwt.sign({}, process.env.JWT_SECRET, { algorithm: 'HS256', subject: String(user._id), expiresIn: '7d' });
async function notifySuccess(owner, eventKey, title, detail, href, session) {
  await Notification.updateOne({ owner, eventKey }, { $setOnInsert: { owner, eventKey, title, detail, href } }, { upsert: true, session });
}
const googleReady = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL);
const oauthStates = new Map();
const oauthTickets = new Map();
const oauthClient = googleReady ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_CALLBACK_URL) : null;
const returnRoute = /^\/(?:overview|accounts|content(?:\/(?:new|[a-f\d]{24}\/edit))?|calendar|inbox|analytics|media|settings)$/;
const safeNext = (value) => {
  if (typeof value !== 'string' || !value.startsWith('/') || value.includes('\\')) return '/overview';
  try {
    const url = new URL(value, 'https://rovasocial.invalid');
    return url.origin === 'https://rovasocial.invalid' && returnRoute.test(url.pathname) ? `${url.pathname}${url.search}` : '/overview';
  } catch { return '/overview'; }
};
const randomToken = () => randomBytes(24).toString('hex');
const cookieValue = (request, name) => request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
const stateCookie = `rovasocial_oauth_state=; HttpOnly; SameSite=Lax; Path=/api/auth/google/callback; Max-Age=0${process.env.GOOGLE_CALLBACK_URL?.startsWith('https:') ? '; Secure' : ''}`;

app.get('/api/health', (_request, response) => {
  const connected = mongoose.connection.readyState === 1;
  response.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});
app.get('/api/auth/providers', (_request, response) => response.json({ google: googleReady, googleStartUrl: googleReady ? `${new URL(process.env.GOOGLE_CALLBACK_URL).origin}/api/auth/google` : null }));
app.get('/api/auth/google', authLimit, (request, response) => {
  if (!googleReady) return response.status(503).json({ error: 'Google sign-in is not configured.' });
  const state = randomToken();
  const requestedOrigin = typeof request.query.origin === 'string' && origins.includes(request.query.origin) ? request.query.origin : frontendOrigin;
  oauthStates.set(state, { next: safeNext(request.query.next), origin: requestedOrigin, expires: Date.now() + 5 * 60_000 });
  response.setHeader('Set-Cookie', `rovasocial_oauth_state=${state}; HttpOnly; SameSite=Lax; Path=/api/auth/google/callback; Max-Age=300${process.env.GOOGLE_CALLBACK_URL.startsWith('https:') ? '; Secure' : ''}`);
  response.redirect(oauthClient.generateAuthUrl({ scope: ['openid', 'email', 'profile'], state, access_type: 'online', prompt: 'select_account' }));
});
app.get('/api/auth/google/callback', authLimit, async (request, response) => {
  const state = String(request.query.state || '');
  const pending = oauthStates.get(state);
  oauthStates.delete(state);
  response.setHeader('Set-Cookie', stateCookie);
  if (!googleReady || !pending || pending.expires < Date.now() || cookieValue(request, 'rovasocial_oauth_state') !== state || typeof request.query.code !== 'string') return response.redirect(`${frontendOrigin}/auth/signin?error=google`);
  try {
    const { tokens } = await oauthClient.getToken(request.query.code);
    const ticket = await oauthClient.verifyIdToken({ idToken: tokens.id_token, audience: process.env.GOOGLE_CLIENT_ID });
    const profile = ticket.getPayload();
    if (!profile?.email_verified || !profile.email || !profile.sub) throw new Error('Unverified Google profile');
    const email = profile.email.toLowerCase();
    let user = await User.findOne({ email });
    if (user?.googleId && user.googleId !== profile.sub) throw new Error('Google account mismatch');
    if (user && !user.googleId) { user.googleId = profile.sub; if (!user.name) user.name = profile.name || ''; await user.save(); }
    if (!user) user = await User.create({ email, name: profile.name || '', googleId: profile.sub });
    const exchangeTicket = randomToken();
    oauthTickets.set(exchangeTicket, { userId: String(user._id), next: pending.next, expires: Date.now() + 60_000 });
    response.redirect(`${pending.origin}/auth/google/complete?ticket=${exchangeTicket}`);
  } catch (error) {
    console.error('Google sign-in failed:', error?.name || 'UnknownError');
    response.redirect(`${pending.origin}/auth/signin?error=google`);
  }
});
app.post('/api/auth/google/exchange', authLimit, async (request, response, next) => {
  try {
    const key = typeof request.body?.ticket === 'string' ? request.body.ticket : '';
    const pending = oauthTickets.get(key);
    oauthTickets.delete(key);
    if (!pending || pending.expires < Date.now()) return response.status(401).json({ error: 'Google sign-in expired. Try again.' });
    const user = await User.findById(pending.userId);
    if (!user) return response.status(401).json({ error: 'Account unavailable.' });
    response.json({ token: issueToken(user), user: publicUser(user), next: pending.next });
  } catch (error) { next(error); }
});
app.post('/api/auth/signup', authLimit, async (request, response, next) => {
  try {
    const result = emailPassword.safeParse(request.body);
    if (!result.success) return invalid(response, 'Enter a valid email and a password of at least 10 characters.');
    const email = result.data.email.toLowerCase();
    if (await User.exists({ email })) return response.status(409).json({ error: 'An account with that email already exists.' });
    const user = await User.create({ email, name: result.data.name || '', passwordHash: await bcrypt.hash(result.data.password, 12) });
    response.status(201).json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
});
app.post('/api/auth/signin', authLimit, async (request, response, next) => {
  try {
    const result = emailPassword.safeParse(request.body);
    if (!result.success) return response.status(401).json({ error: 'Invalid email or password.' });
    const user = await User.findOne({ email: result.data.email.toLowerCase() });
    if (!user?.passwordHash || !(await bcrypt.compare(result.data.password, user.passwordHash))) return response.status(401).json({ error: 'Invalid email or password.' });
    response.json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
});
app.get('/api/auth/me', requireAuth, (request, response) => response.json({ user: publicUser(request.user) }));

app.get('/api/overview', requireAuth, async (request, response, next) => {
  try {
    const owner = request.user._id;
    const [drafts, scheduled, recentPosts, upcoming] = await Promise.all([
      Post.countDocuments({ owner, status: 'draft' }),
      Post.countDocuments({ owner, status: 'scheduled' }),
      Post.find({ owner }).sort({ updatedAt: -1 }).limit(4),
      Post.find({ owner, status: 'scheduled', scheduledAtUtc: { $gte: new Date() } }).sort({ scheduledAtUtc: 1 }).limit(3),
    ]);
    response.json({ overview: { connectedAccounts: 0, drafts, scheduled, recentPosts: recentPosts.map(publicPost), upcoming: upcoming.map(publicPost) } });
  } catch (error) { next(error); }
});

app.get('/api/notifications', requireAuth, async (request, response, next) => {
  try {
    const owner = request.user._id;
    const [items, unreadCount] = await Promise.all([
      Notification.find({ owner }).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ owner, readAt: null }),
    ]);
    response.json({ notifications: items.map(publicNotification), unreadCount });
  } catch (error) { next(error); }
});
app.patch('/api/notifications/:id/read', requireAuth, async (request, response, next) => {
  try {
    if (!objectId(request.params.id)) return response.status(404).json({ error: 'Notification not found.' });
    const item = await Notification.findOneAndUpdate({ _id: request.params.id, owner: request.user._id }, { $set: { readAt: new Date() } }, { returnDocument: 'after' });
    if (!item) return response.status(404).json({ error: 'Notification not found.' });
    response.json({ notification: publicNotification(item) });
  } catch (error) { next(error); }
});
app.post('/api/notifications/read-all', requireAuth, async (request, response, next) => {
  try {
    const result = await Notification.updateMany({ owner: request.user._id, readAt: null }, { $set: { readAt: new Date() } });
    response.json({ updated: result.modifiedCount });
  } catch (error) { next(error); }
});
app.delete('/api/notifications/:id', requireAuth, async (request, response, next) => {
  try {
    if (!objectId(request.params.id)) return response.status(404).json({ error: 'Notification not found.' });
    const result = await Notification.deleteOne({ _id: request.params.id, owner: request.user._id });
    if (!result.deletedCount) return response.status(404).json({ error: 'Notification not found.' });
    response.status(204).end();
  } catch (error) { next(error); }
});

async function validatePostBody(body, owner, allowPast = false) {
  const result = postInput.safeParse(body);
  if (!result.success) return { error: 'Add post text, choose supported platforms, and check the schedule details.' };
  const data = result.data;
  if (data.status === 'scheduled' && (!data.scheduledAtUtc || data.scheduledTimezone !== 'Asia/Kolkata' || (!allowPast && Date.parse(data.scheduledAtUtc) <= Date.now()))) return { error: 'Choose a future date and time in Asia/Kolkata.' };
  if (data.status === 'draft') { data.scheduledAtUtc = null; data.scheduledTimezone = null; }
  const uniqueIds = [...new Set(data.mediaIds)];
  const uploadedIds = uniqueIds.filter((id) => !/^m[1-6]$/.test(id));
  if (uploadedIds.some((id) => !objectId(id))) return { error: 'One media selection is unavailable. Remove it and try again.' };
  const owned = await MediaAsset.countDocuments({ owner, _id: { $in: uploadedIds } });
  if (owned !== uploadedIds.length) return { error: 'One media selection is unavailable or belongs to another user.' };
  return { data: { ...data, platformIds: [...new Set(data.platformIds)], mediaIds: uniqueIds } };
}

app.get('/api/posts', requireAuth, async (request, response, next) => {
  try { response.json({ posts: (await Post.find({ owner: request.user._id }).sort({ updatedAt: -1 })).map(publicPost) }); } catch (error) { next(error); }
});
app.get('/api/posts/:id', requireAuth, async (request, response, next) => {
  try { if (!objectId(request.params.id)) return response.status(404).json({ error: 'Post not found.' }); const post = await Post.findOne({ _id: request.params.id, owner: request.user._id }); if (!post) return response.status(404).json({ error: 'Post not found.' }); response.json({ post: publicPost(post) }); } catch (error) { next(error); }
});
app.post('/api/posts', requireAuth, async (request, response, next) => {
  try {
    const parsed = await validatePostBody(request.body, request.user._id);
    if (parsed.error) return invalid(response, parsed.error);
    const post = await mongoose.connection.transaction(async (session) => {
      const [created] = await Post.create([{ ...parsed.data, owner: request.user._id }], { session });
      await notifySuccess(request.user._id, `post:${created.id}:create`, parsed.data.status === 'scheduled' ? 'Post scheduled in-app' : 'Draft created', 'Saved to your private workspace. Nothing was published externally.', `/content/${created.id}/edit`, session);
      return created;
    });
    response.status(201).json({ post: publicPost(post) });
  } catch (error) { next(error); }
});
app.post('/api/import/posts', requireAuth, async (request, response, next) => {
  try {
    const importSourceId = request.body?.importSourceId;
    if (typeof importSourceId !== 'string' || !/^[a-zA-Z0-9_-]{1,120}$/.test(importSourceId)) return invalid(response, 'Invalid local import ID.');
    const existing = await Post.findOne({ owner: request.user._id, importSourceId });
    if (existing) return response.json({ post: publicPost(existing), alreadyImported: true });
    const parsed = await validatePostBody(request.body, request.user._id, true);
    if (parsed.error) return invalid(response, parsed.error);
    const post = await mongoose.connection.transaction(async (session) => {
      const [created] = await Post.create([{ ...parsed.data, owner: request.user._id, importSourceId }], { session });
      await notifySuccess(request.user._id, `post:${created.id}:import`, 'Local post imported', 'A browser-local post was saved to your account.', `/content/${created.id}/edit`, session);
      return created;
    });
    response.status(201).json({ post: publicPost(post) });
  } catch (error) { next(error); }
});
app.put('/api/posts/:id', requireAuth, async (request, response, next) => {
  try {
    if (!objectId(request.params.id)) return response.status(404).json({ error: 'Post not found.' });
    const parsed = await validatePostBody(request.body, request.user._id);
    if (parsed.error) return invalid(response, parsed.error);
    const post = await mongoose.connection.transaction(async (session) => {
      const previous = await Post.findOne({ _id: request.params.id, owner: request.user._id }).session(session);
      if (!previous) return null;
      const changed = previous.text !== parsed.data.text || previous.status !== parsed.data.status || (previous.scheduledAtUtc?.toISOString() || null) !== (parsed.data.scheduledAtUtc || null) || JSON.stringify(previous.platformIds) !== JSON.stringify(parsed.data.platformIds) || JSON.stringify(previous.mediaIds) !== JSON.stringify(parsed.data.mediaIds);
      if (!changed) return previous;
      const updated = await Post.findOneAndUpdate({ _id: previous._id, owner: request.user._id }, parsed.data, { returnDocument: 'after', runValidators: true, session });
      const action = previous.status === 'scheduled' && updated.status === 'draft' ? 'Schedule canceled' : updated.status === 'scheduled' && previous.scheduledAtUtc?.toISOString() !== updated.scheduledAtUtc?.toISOString() ? previous.status === 'scheduled' ? 'Post rescheduled in-app' : 'Post scheduled in-app' : 'Post edited';
      await notifySuccess(request.user._id, `post:${updated.id}:update:${randomToken()}`, action, 'Your private post was updated. Nothing was published externally.', `/content/${updated.id}/edit`, session);
      return updated;
    });
    if (!post) return response.status(404).json({ error: 'Post not found.' });
    response.json({ post: publicPost(post) });
  } catch (error) { next(error); }
});
app.post('/api/posts/:id/cancel', requireAuth, async (request, response, next) => {
  try {
    if (!objectId(request.params.id)) return response.status(404).json({ error: 'Post not found.' });
    const post = await mongoose.connection.transaction(async (session) => {
      const updated = await Post.findOneAndUpdate({ _id: request.params.id, owner: request.user._id, status: 'scheduled' }, { status: 'draft', scheduledAtUtc: null, scheduledTimezone: null }, { returnDocument: 'after', session });
      if (updated) await notifySuccess(request.user._id, `post:${updated.id}:cancel:${randomToken()}`, 'Schedule canceled', 'The post remains an editable draft.', `/content/${updated.id}/edit`, session);
      return updated;
    });
    if (!post) return response.status(404).json({ error: 'Scheduled post not found.' });
    response.json({ post: publicPost(post) });
  } catch (error) { next(error); }
});
app.delete('/api/posts/:id', requireAuth, async (request, response, next) => {
  try {
    if (!objectId(request.params.id)) return response.status(404).json({ error: 'Post not found.' });
    const deleted = await mongoose.connection.transaction(async (session) => {
      const post = await Post.findOneAndDelete({ _id: request.params.id, owner: request.user._id }, { session });
      if (post) await notifySuccess(request.user._id, `post:${post.id}:delete`, post.status === 'scheduled' ? 'Scheduled post deleted' : 'Draft deleted', 'The post was removed from your private workspace.', '/content', session);
      return Boolean(post);
    });
    if (!deleted) return response.status(404).json({ error: 'Post not found.' });
    response.status(204).end();
  } catch (error) { next(error); }
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024, files: 1 } });
const profileUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
function validFile(file) {
  if (!file || !file.size) return 'Choose a nonempty image or video.';
  const image = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype);
  const video = ['video/mp4', 'video/webm'].includes(file.mimetype);
  if (!image && !video) return 'Choose a JPG, PNG, WebP, GIF, MP4, or WebM file.';
  if (file.size > (image ? 10 : 50) * 1024 * 1024) return `${image ? 'Images' : 'Videos'} must be ${image ? 10 : 50} MB or smaller.`;
  const b = file.buffer;
  const matches = (file.mimetype === 'image/jpeg' && b[0] === 0xff && b[1] === 0xd8) || (file.mimetype === 'image/png' && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) || (file.mimetype === 'image/gif' && b.toString('ascii',0,3) === 'GIF') || (file.mimetype === 'image/webp' && b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP') || (file.mimetype === 'video/mp4' && b.toString('ascii',4,8) === 'ftyp') || (file.mimetype === 'video/webm' && b.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])));
  return matches ? null : 'File content does not match its declared type.';
}
app.get('/api/profile', requireAuth, (request, response) => response.json({ profile: publicUser(request.user) }));
app.post('/api/profile/photo', requireAuth, uploadLimit, profileUpload.single('file'), async (request, response, next) => {
  try {
    if (!request.file || !['image/jpeg', 'image/png', 'image/webp'].includes(request.file.mimetype)) return invalid(response, 'Choose a JPG, PNG, or WebP profile photo.');
    const problem = validFile(request.file);
    if (problem) return invalid(response, problem);
    const result = await new Promise((resolve, reject) => { const stream = cloudinary.uploader.upload_stream({ folder: 'rovasocial/profile', resource_type: 'image' }, (error, uploaded) => error ? reject(error) : resolve(uploaded)); stream.end(request.file.buffer); });
    const previousPublicId = request.user.photoPublicId;
    let user;
    try {
      user = await mongoose.connection.transaction(async (session) => {
        const updated = await User.findOneAndUpdate({ _id: request.user._id }, { photoUrl: result.secure_url, photoPublicId: result.public_id, photoType: request.file.mimetype, photoSize: request.file.size }, { returnDocument: 'after', session });
        await notifySuccess(request.user._id, `profile:photo:${result.public_id}`, previousPublicId ? 'Profile photo replaced' : 'Profile photo added', 'Your account photo was updated.', '/settings', session);
        return updated;
      });
    } catch (error) { await cloudinary.uploader.destroy(result.public_id, { resource_type: 'image' }).catch(() => {}); throw error; }
    if (previousPublicId) await cloudinary.uploader.destroy(previousPublicId, { resource_type: 'image' }).catch((error) => console.error('Previous profile photo cleanup failed:', error?.name || 'UnknownError'));
    response.json({ profile: publicUser(user) });
  } catch (error) { next(error); }
});
app.delete('/api/profile/photo', requireAuth, async (request, response, next) => {
  try {
    const previousPublicId = request.user.photoPublicId;
    if (!previousPublicId) return response.status(404).json({ error: 'No profile photo to remove.' });
    const user = await mongoose.connection.transaction(async (session) => {
      const updated = await User.findOneAndUpdate({ _id: request.user._id }, { $unset: { photoUrl: 1, photoPublicId: 1, photoType: 1, photoSize: 1 } }, { returnDocument: 'after', session });
      await notifySuccess(request.user._id, `profile:photo:remove:${previousPublicId}`, 'Profile photo removed', 'Your initials are shown as the avatar now.', '/settings', session);
      return updated;
    });
    await cloudinary.uploader.destroy(previousPublicId, { resource_type: 'image' }).catch((error) => console.error('Profile photo cleanup failed:', error?.name || 'UnknownError'));
    response.json({ profile: publicUser(user) });
  } catch (error) { next(error); }
});
app.get('/api/media', requireAuth, async (request, response, next) => {
  try { response.json({ media: (await MediaAsset.find({ owner: request.user._id }).sort({ createdAt: -1 })).map(publicMedia) }); } catch (error) { next(error); }
});
app.post('/api/media', requireAuth, uploadLimit, upload.single('file'), async (request, response, next) => {
  try {
    const importSourceId = request.headers['x-local-import-id'];
    if (importSourceId && (typeof importSourceId !== 'string' || !/^[a-zA-Z0-9_-]{1,120}$/.test(importSourceId))) return invalid(response, 'Invalid local import ID.');
    if (importSourceId) { const existing = await MediaAsset.findOne({ owner: request.user._id, importSourceId }); if (existing) return response.json({ media: publicMedia(existing), alreadyImported: true }); }
    const problem = validFile(request.file);
    if (problem) return invalid(response, problem);
    const resourceType = request.file.mimetype.startsWith('video/') ? 'video' : 'image';
    const result = await new Promise((resolve, reject) => { const stream = cloudinary.uploader.upload_stream({ folder: 'rovasocial', resource_type: resourceType }, (error, uploaded) => error ? reject(error) : resolve(uploaded)); stream.end(request.file.buffer); });
    try {
      const asset = await mongoose.connection.transaction(async (session) => {
        const [created] = await MediaAsset.create([{ owner: request.user._id, importSourceId: importSourceId || undefined, name: request.file.originalname.slice(0, 180), type: request.file.mimetype, size: request.file.size, publicId: result.public_id, secureUrl: result.secure_url }], { session });
        await notifySuccess(request.user._id, `media:${created.id}:upload`, 'Media uploaded', 'A file was added to your Media Library.', '/media', session);
        return created;
      });
      response.status(201).json({ media: publicMedia(asset) });
    }
    catch (error) { await cloudinary.uploader.destroy(result.public_id, { resource_type: resourceType }).catch(() => {}); throw error; }
  } catch (error) { next(error); }
});
app.delete('/api/media/:id', requireAuth, async (request, response, next) => {
  try {
    if (!objectId(request.params.id)) return response.status(404).json({ error: 'Media not found.' });
    const asset = await MediaAsset.findOne({ _id: request.params.id, owner: request.user._id });
    if (!asset) return response.status(404).json({ error: 'Media not found.' });
    if (await Post.exists({ owner: request.user._id, mediaIds: String(asset._id) })) return response.status(409).json({ error: 'This media is attached to a saved post. Remove it from the post first.' });
    await cloudinary.uploader.destroy(asset.publicId, { resource_type: asset.type.startsWith('video/') ? 'video' : 'image' });
    await mongoose.connection.transaction(async (session) => {
      await MediaAsset.deleteOne({ _id: asset._id, owner: request.user._id }, { session });
      await notifySuccess(request.user._id, `media:${asset.id}:delete`, 'Media deleted', 'A file was removed from your Media Library.', '/media', session);
    });
    response.status(204).end();
  } catch (error) { next(error); }
});

// A single production web service can serve the Vite build and API on one origin.
if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
  app.use('/api', (_request, response) => response.status(404).json({ error: 'API route not found.' }));
  app.use(express.static(distDir));
  app.get(/.*/, (request, response) => {
    if (path.extname(request.path)) return response.status(404).end();
    response.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) return response.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? `File exceeds the ${_request.path.startsWith('/api/profile/') ? '5 MB profile photo' : '50 MB'} upload limit.` : 'Invalid upload.' });
  if (error?.code === 11000) return response.status(409).json({ error: 'This record already exists.' });
  console.error('Request failed:', error?.name || 'UnknownError');
  response.status(500).json({ error: 'The request could not be completed. Try again.' });
});

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`RovaSocial API listening on port ${port}`));
} catch (error) {
  console.error('Database connection failed:', error?.name || 'UnknownError');
  process.exit(1);
}
