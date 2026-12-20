const http = require('http');
const { route } = require('./router');
const { sendError, HttpError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res, Date.now());

  try {
    const url = new URL(req.url, 'http://localhost');
    await route(req, res, url);
  } catch (err) {
    if (res.headersSent) return;

    if (err instanceof HttpError) {
      return sendError(res, err.status, err.message);
    }
    console.error(err);
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});