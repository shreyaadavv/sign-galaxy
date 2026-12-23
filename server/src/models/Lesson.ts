import mongoose, { Schema, type Document } from 'mongoose';

export interface ILesson extends Document {
  slug: string;
  unitSlug: string;
  title: string;
  order: number;
  signSlugs: string[];
  sentenceChallenge?: {
    englishMeaning: string;
    islOrderWords: string[];
    signSlugs: string[];
  };
}

const LessonSchema = new Schema<ILesson>({
  slug: { type: String, required: true, unique: true },
  unitSlug: { type: String, required: true, index: true },
  title: { type: String, required: true },
  order: { type: Number, required: true },
  signSlugs: [{ type: String }],
  sentenceChallenge: {
    englishMeaning: { type: String },
    islOrderWords: [{ type: String }],
    signSlugs: [{ type: String }],
  },
});

export const Lesson = mongoose.model<ILesson>('Lesson', LessonSchema);
