import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 700 },
    caption: { type: String, default: '', trim: true, maxlength: 300 },
    uploadedAt: { type: Date, default: Date.now },
    pinned: { type: Boolean, default: false },
    position: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Photo', photoSchema);
