import mongoose, { Schema, type Document } from 'mongoose';

export interface IRecording extends Document {
  ownerId: mongoose.Types.ObjectId | null;
  shareToken: string;
  title: string;
  confirmedText: string;
  videoFilename: string;
  mimeType: string;
  expiresAt: Date | null;
  isPublicShare: boolean;
  createdAt: Date;
}

const RecordingSchema = new Schema<IRecording>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    shareToken: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: 'Signed Message', maxlength: 120 },
    confirmedText: { type: String, required: true, maxlength: 2000 },
    videoFilename: { type: String, required: true },
    mimeType: { type: String, default: 'video/webm' },
    expiresAt: { type: Date, default: null },
    isPublicShare: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Recording = mongoose.model<IRecording>('Recording', RecordingSchema);
