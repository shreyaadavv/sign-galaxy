import mongoose, { Schema, type Document } from 'mongoose';

export interface ISignReviewState {
  signSlug: string;
  strength: number; // 0 to 5
  nextReviewAt: Date;
  attempts: number;
  passes: number;
}

export interface IProgress extends Document {
  userId: mongoose.Types.ObjectId;
  completedLessons: string[];
  signReviews: ISignReviewState[];
  dailyQuestProgress: {
    date: string;
    lessonsToday: number;
    signsPractisedToday: number;
  };
}

const ProgressSchema = new Schema<IProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    completedLessons: [{ type: String }],
    signReviews: [
      {
        signSlug: { type: String, required: true },
        strength: { type: Number, default: 1 },
        nextReviewAt: { type: Date, default: () => new Date() },
        attempts: { type: Number, default: 0 },
        passes: { type: Number, default: 0 },
      },
    ],
    dailyQuestProgress: {
      date: { type: String, default: '' },
      lessonsToday: { type: Number, default: 0 },
      signsPractisedToday: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export const Progress = mongoose.model<IProgress>('Progress', ProgressSchema);
