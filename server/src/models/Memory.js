import mongoose from 'mongoose';

const memorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    date: { type: String, required: true, trim: true, maxlength: 80 },
    text: { type: String, required: true, trim: true, maxlength: 5000 },
    position: { type: Number, default: 0 },
    imageUrl: { type: String, default: '', trim: true, maxlength: 500 },
    glow: { type: Boolean, default: false },
    glowText: { type: String, default: '', trim: true, maxlength: 300 },
    // Constellation coordinates (0-100, percentages of the map viewBox).
    // Omitted from older docs -> the API derives them deterministically.
    x: { type: Number, default: null },
    y: { type: Number, default: null }
  },
  { timestamps: true }
);

export default mongoose.model('Memory', memorySchema);
