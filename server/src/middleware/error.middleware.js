export function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  // Malformed input from a client shouldn't surface as a 500.
  if (err?.name === 'ValidationError' || err?.name === 'CastError') {
    const first = err?.errors ? Object.values(err.errors)[0]?.message : err.message;
    return res.status(400).json({ error: first || 'Invalid input' });
  }
  console.error('[server]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
}
