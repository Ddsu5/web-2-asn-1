const crypto = require('crypto');
const { readAll, writeAll } = require('./storage');
const { validate } = require('./validate');
const { sendJson, sendError, parseBody, HttpError } = require('./utils');

const findIndex = (recipes, id) => recipes.findIndex((r) => r.id === id);

async function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Daniyal Akylbek',
      group: 'SE-2530',
      variant: 3,
      resource: 'recipes',
      endpoints: [
        'GET /',
        'GET /api/recipes',
        'GET /api/recipes/:id',
        'POST /api/recipes',
        'PUT /api/recipes/:id',
        'PATCH /api/recipes/:id',
        'DELETE /api/recipes/:id',
      ],
    },
  });
}

async function list(req, res, { url }) {
  let recipes = await readAll();
  const difficulty = url.searchParams.get('difficulty');
  if (difficulty !== null) {
    recipes = recipes.filter((r) => r.difficulty.toLowerCase() === difficulty.toLowerCase());
  }
  sendJson(res, 200, { count: recipes.length, data: recipes });
}

async function getOne(req, res, { id }) {
  const recipes = await readAll();
  const recipe = recipes.find((r) => r.id === id);
  if (!recipe) throw new HttpError(404, 'Recipe not found');
  sendJson(res, 200, { data: recipe });
}

async function create(req, res) {
  const body = await parseBody(req);
  const { errors, data } = validate(body);
  if (errors.length) return sendError(res, 400, 'Validation failed', errors);

  const now = new Date().toISOString();
  const recipe = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };

  const recipes = await readAll();
  recipes.push(recipe);
  await writeAll(recipes);

  sendJson(res, 201, { data: recipe }, { Location: `/api/recipes/${recipe.id}` });
}

async function replace(req, res, { id }) {
  const recipes = await readAll();
  const index = findIndex(recipes, id);
  if (index === -1) throw new HttpError(404, 'Recipe not found');

  const body = await parseBody(req);
  const { errors, data } = validate(body);
  if (errors.length) return sendError(res, 400, 'Validation failed', errors);

  recipes[index] = {
    id,
    ...data,
    createdAt: recipes[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(recipes);
  sendJson(res, 200, { data: recipes[index] });
}

async function update(req, res, { id }) {
  const recipes = await readAll();
  const index = findIndex(recipes, id);
  if (index === -1) throw new HttpError(404, 'Recipe not found');

  const body = await parseBody(req);
  const { errors, data } = validate(body, { partial: true });
  if (errors.length) return sendError(res, 400, 'Validation failed', errors);

  recipes[index] = { ...recipes[index], ...data, updatedAt: new Date().toISOString() };
  await writeAll(recipes);
  sendJson(res, 200, { data: recipes[index] });
}

async function remove(req, res, { id }) {
  const recipes = await readAll();
  const index = findIndex(recipes, id);
  if (index === -1) throw new HttpError(404, 'Recipe not found');

  recipes.splice(index, 1);
  await writeAll(recipes);
  res.writeHead(204);
  res.end();
}

module.exports = { getInfo, list, getOne, create, replace, update, remove };