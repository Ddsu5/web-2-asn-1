const handlers = require('./handlers');
const { sendError } = require('./utils');

const routes = [
  { path: /^\/$/, methods: { GET: handlers.getInfo } },
  {
    path: /^\/api\/recipes$/,
    methods: { GET: handlers.list, POST: handlers.create },
  },
  {
    path: /^\/api\/recipes\/([^/]+)$/,
    methods: {
      GET: handlers.getOne,
      PUT: handlers.replace,
      PATCH: handlers.update,
      DELETE: handlers.remove,
    },
  },
];

function findRoute(method, pathname) {
  for (const route of routes) {
    const match = pathname.match(route.path);
    if (!match) continue;

    const handler = route.methods[method];
    if (!handler) return { allowed: Object.keys(route.methods) };
    return { handler, id: match[1] };
  }
  return null;
}

async function route(req, res, url) {
  const found = findRoute(req.method, url.pathname);

  if (!found) {
    return sendError(res, 404, 'Route not found');
  }
  if (found.allowed) {
    return sendError(res, 405, 'Method not allowed', undefined, {
      Allow: found.allowed.join(', '),
    });
  }
  await found.handler(req, res, { id: found.id, url });
}

module.exports = { route };