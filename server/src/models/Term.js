import mongoose from 'mongoose';

// "Our language": a growing glossary of inside jokes and nicknames.
// The user supplies the term + a rough idea; the AI expands it into a
// proper "definition" entry on save.
const termSchema = new mongoose.Schema(
  {
    term: { type: String, required: true, trim: true, maxlength: 120 },
    roughMeaning: { type: String, required: true, trim: true, maxlength: 800 },
    aiDefinition: { type: String, default: '', trim: true, maxlength: 2000 },
    position: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Term', termSchema);
