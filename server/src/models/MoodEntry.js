import mongoose from 'mongoose';

const moodEntrySchema = new mongoose.Schema(
  {
    mood: { type: String, enum: ['happy', 'missing', 'tired', 'sad', 'grateful'], required: true },
    note: { type: String, default: '', trim: true, maxlength: 1000 }
  },
  { timestamps: true }
);

export default mongoose.model('MoodEntry', moodEntrySchema);
