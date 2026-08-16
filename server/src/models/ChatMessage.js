import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true, trim: true, maxlength: 4000 }
  },
  { timestamps: true }
);

export default mongoose.model('ChatMessage', chatMessageSchema);
