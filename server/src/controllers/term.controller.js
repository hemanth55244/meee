import Term from '../models/Term.js';
import { expandTerm } from '../services/ai.service.js';

// "Our language" dictionary. Saving a term triggers the AI to expand the rough
// meaning into a proper definition entry.

export async function listTerms(_req, res, next) {
  try {
    const terms = await Term.find().sort({ position: 1, createdAt: 1 }).lean();
    res.json(terms);
  } catch (e) {
    next(e);
  }
}

export async function createTerm(req, res, next) {
  try {
    const { term, roughMeaning, position = 0 } = req.body || {};
    if (!term || !roughMeaning) {
      return res.status(400).json({ error: 'term and roughMeaning are required' });
    }
    // AI expands the rough meaning into a proper definition; graceful fallback
    // if no key is configured.
    const aiDefinition = await expandTerm(term.trim(), roughMeaning.trim());
    const doc = await Term.create({
      term: term.trim(),
      roughMeaning: roughMeaning.trim(),
      aiDefinition,
      position
    });
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
}
