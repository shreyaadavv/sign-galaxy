import mongoose, { Schema, type Document } from 'mongoose';

export interface ISignTemplateFrame {
  t: number;
  hands: { x: number; y: number; z: number }[][];
}

export interface ISign extends Document {
  slug: string;
  word: string;
  meaning: string;
  category: string;
  handsCount: 1 | 2;
  durationMs: number;
  isPlaceholder: boolean;
  videoUrl: string | null;
  template: ISignTemplateFrame[];
  createdBy: string | null;
}

const SignSchema = new Schema<ISign>(
  {
    slug: { type: String, required: true, unique: true },
    word: { type: String, required: true },
    meaning: { type: String, required: true },
    category: { type: String, default: 'greetings' },
    handsCount: { type: Number, enum: [1, 2], default: 1 },
    durationMs: { type: Number, default: 1500 },
    isPlaceholder: { type: Boolean, default: true },
    videoUrl: { type: String, default: null },
    template: { type: Schema.Types.Mixed, default: [] },
    createdBy: { type: String, default: null },
  },
  { timestamps: true }
);

export const Sign = mongoose.model<ISign>('Sign', SignSchema);
