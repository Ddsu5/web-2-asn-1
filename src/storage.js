const fs = require('fs/promises');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'recipes.json');

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf-8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(FILE), { recursive: true });
      await writeAll([]);
      return [];
    }
    throw err;
  }
}

async function writeAll(records) {
  await fs.writeFile(FILE, JSON.stringify(records, null, 2));
}

module.exports = { readAll, writeAll };