import mongoose from 'mongoose';

// Server-side ritual tracker. A single doc holds the current streak and the
// compliment-jar counter. Date comparison happens here (server time), so the
// streak can't be reset by clearing browser storage.
const trackerSchema = new mongoose.Schema(
  {
    kind: { type: String, default: 'main' },
    lastVisit: { type: String, default: '' }, // 'YYYY-MM-DD'
    streak: { type: Number, default: 0 },
    // Compliment jar: increments on each visit; a fresh AI compliment is
    // minted once the counter crosses the threshold, then it resets.
    jarCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Tracker', trackerSchema);
