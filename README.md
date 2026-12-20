# Assignment 1 - Recipes API

- **Full name:** Daniyal Akylbek
- **Group:** SE-2530
- **Last digit of student ID:** 3
- **Variant:** 3 - Recipes (`/api/recipes`), filter by `difficulty`

A small JSON REST API built with the Node.js built-in `http` module only (no frameworks, no runtime dependencies). Data is stored in `data/recipes.json`.

## Requirements

Node.js 22 or newer and npm.

## Install and run

```bash
npm install      # nothing to install, there are no dependencies
npm start        # node src/server.js
npm run dev      # node --watch src/server.js (restarts on changes)
```

The server listens on `process.env.PORT`, or on port 3000 if it is not set.

## Project structure

```
src/
  server.js     creates the server, request logger, top-level error handling
  router.js     matches method + path (including :id) to a handler, 404 / 405
  handlers.js   one function per endpoint
  storage.js    readAll() / writeAll() with fs/promises
  validate.js   validation rules for a recipe
  utils.js      sendJson(), sendError(), parseBody(), HttpError
data/recipes.json   sample records
postman/assignment1.postman_collection.json
```

## Recipe fields

| Field | Rules |
|-------|-------|
| `name` | non-empty string |
| `cuisine` | non-empty string |
| `difficulty` | `"easy"`, `"medium"` or `"hard"` |
| `cookingTime` | integer, minutes, greater than 0 |

The server also sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt` (ISO 8601). Values for these sent by the client are ignored, and unknown fields are not saved.

## Endpoints

| Method | Path | Description | Success | Errors |
|--------|------|-------------|---------|--------|
| GET | `/` | API info | 200 | - |
| GET | `/api/recipes` | List recipes, optional `?difficulty=` filter | 200 | - |
| GET | `/api/recipes/:id` | Get one recipe | 200 | 404 |
| POST | `/api/recipes` | Create a recipe | 201 + `Location` | 400 |
| PUT | `/api/recipes/:id` | Replace a recipe (all fields required) | 200 | 400, 404 |
| PATCH | `/api/recipes/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/recipes/:id` | Delete a recipe | 204 | 404 |

Unknown paths return 404. A known path with an unsupported method returns 405 with an `Allow` header.

### curl examples

```bash
# API info
curl http://localhost:3000/

# List all recipes, then filter by difficulty (case-insensitive)
curl http://localhost:3000/api/recipes
curl "http://localhost:3000/api/recipes?difficulty=easy"

# Get one recipe
curl http://localhost:3000/api/recipes/<id>

# Create a recipe
curl -X POST http://localhost:3000/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"name":"Plov","cuisine":"Uzbek","difficulty":"medium","cookingTime":90}'

# Replace a recipe (all fields required)
curl -X PUT http://localhost:3000/api/recipes/<id> \
  -H "Content-Type: application/json" \
  -d '{"name":"Plov","cuisine":"Uzbek","difficulty":"hard","cookingTime":120}'

# Update one field
curl -X PATCH http://localhost:3000/api/recipes/<id> \
  -H "Content-Type: application/json" \
  -d '{"cookingTime":100}'

# Delete a recipe
curl -X DELETE http://localhost:3000/api/recipes/<id>
```

On Windows PowerShell use `curl.exe` instead of `curl`, and send the JSON body from a file (`--data "@body.json"`) because PowerShell breaks the quotes inside `-d`.

## Response format

```json
{ "data": { "...": "one record" } }
{ "count": 2, "data": [ "..." ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["name is required"] } }
```

`details` appears only for validation errors. Every JSON response has `Content-Type: application/json; charset=utf-8`.

## Testing

Import `postman/assignment1.postman_collection.json` into Postman and run the requests in order. It contains the 7 endpoints, a filter request and 4 error cases: invalid JSON, validation error, record not found (404) and unsupported method (405).

## AI usage statement

I used **Claude** as a learning and coding assistant for this assignment:

- to explain the assignment requirements and plan the work step by step;
- to help diagnose a Windows PowerShell problem (execution policy and quoting in `curl`);
- to generate the Postman collection and a draft of this README.
