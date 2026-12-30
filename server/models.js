import mongoose from 'mongoose';

const options = { timestamps: true };
const userSchema = new mongoose.Schema({ email: { type: String, required: true, unique: true, lowercase: true, trim: true }, name: { type: String, trim: true, maxlength: 100 }, passwordHash: String, googleId: String, photoUrl: String, photoPublicId: String, photoType: String, photoSize: Number }, options);
userSchema.index({ googleId: 1 }, { unique: true, partialFilterExpression: { googleId: { $type: 'string' } } });
export const User = mongoose.model('User', userSchema);
const mediaSchema = new mongoose.Schema({ owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, importSourceId: String, name: String, type: String, size: Number, publicId: { type: String, required: true }, secureUrl: { type: String, required: true } }, options);
mediaSchema.index({ owner: 1, importSourceId: 1 }, { unique: true, partialFilterExpression: { importSourceId: { $type: 'string' } } });
export const MediaAsset = mongoose.model('MediaAsset', mediaSchema);
const postSchema = new mongoose.Schema({ owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, importSourceId: String, text: { type: String, required: true }, platformIds: [String], mediaIds: [String], status: { type: String, enum: ['draft', 'scheduled'], default: 'draft' }, scheduledAtUtc: Date, scheduledTimezone: String }, options);
postSchema.index({ owner: 1, importSourceId: 1 }, { unique: true, partialFilterExpression: { importSourceId: { $type: 'string' } } });
export const Post = mongoose.model('Post', postSchema);
const notificationSchema = new mongoose.Schema({ owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, eventKey: { type: String, required: true }, title: { type: String, required: true }, detail: String, href: { type: String, required: true }, readAt: Date }, options);
notificationSchema.index({ owner: 1, eventKey: 1 }, { unique: true });
notificationSchema.index({ owner: 1, createdAt: -1 });
export const Notification = mongoose.model('Notification', notificationSchema);
