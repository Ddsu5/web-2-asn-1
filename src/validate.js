const DIFFICULTIES = ['easy', 'medium', 'hard'];
const FIELDS = ['name', 'cuisine', 'difficulty', 'cookingTime'];

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';

const rules = {
  name: (v) => (isNonEmptyString(v) ? null : 'name must be a non-empty string'),
  cuisine: (v) => (isNonEmptyString(v) ? null : 'cuisine must be a non-empty string'),
  difficulty: (v) =>
    DIFFICULTIES.includes(v) ? null : `difficulty must be one of: ${DIFFICULTIES.join(', ')}`,
  cookingTime: (v) =>
    Number.isInteger(v) && v > 0 ? null : 'cookingTime must be an integer greater than 0',
};

function validate(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const field of FIELDS) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) errors.push(`${field} is required`);
      continue;
    }
    const error = rules[field](body[field]);
    if (error) errors.push(error);
    else data[field] = body[field];
  }

  return { errors, data };
}

module.exports = { validate };