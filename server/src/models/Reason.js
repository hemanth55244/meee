import mongoose from 'mongoose';

const reasonSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 300 },
    position: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Reason', reasonSchema);
