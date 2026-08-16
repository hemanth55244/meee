import mongoose from 'mongoose';

// A sealed letter written now but only readable after unlockDate.
// Server-enforced: the API only returns `body` once Date.now() >= unlockDate.
const letterSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    body: { type: String, required: true, trim: true, maxlength: 10000 },
    unlockDate: { type: Date, required: true },
    position: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Letter', letterSchema);
