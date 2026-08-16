import mongoose from 'mongoose';

// Reciprocal mailbox: notes Mehuu leaves back for you (and yours for her).
// A separate collection from ChatMessage so it's genuinely two-way.
const mailboxNoteSchema = new mongoose.Schema(
  {
    from: { type: String, enum: ['mehuu', 'you'], required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 }
  },
  { timestamps: true }
);

export default mongoose.model('MailboxNote', mailboxNoteSchema);
