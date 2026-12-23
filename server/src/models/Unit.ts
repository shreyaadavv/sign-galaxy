import mongoose, { Schema, type Document } from 'mongoose';

export interface IUnit extends Document {
  slug: string;
  title: string;
  planetName: string;
  description: string;
  accentColor: string;
  order: number;
}

const UnitSchema = new Schema<IUnit>({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  planetName: { type: String, required: true },
  description: { type: String, required: true },
  accentColor: { type: String, default: '#FFDD76' },
  order: { type: Number, required: true },
});

export const Unit = mongoose.model<IUnit>('Unit', UnitSchema);
