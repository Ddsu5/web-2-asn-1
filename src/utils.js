const HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

function sendJson(res, status, body, extraHeaders = {}) {
  res.writeHead(status, { ...HEADERS, ...extraHeaders });
  res.end(JSON.stringify(body));
}

function sendError(res, status, message, details, extraHeaders) {
  const error = { status, message };
  if (details) error.details = details;
  sendJson(res, status, { error }, extraHeaders);
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function parseBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new HttpError(400, 'Body must be a JSON object');
  }
  return parsed;
}

module.exports = { sendJson, sendError, parseBody, HttpError };