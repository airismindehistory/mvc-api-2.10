import { env } from '../config/env.js';

const ranks = { debug: 0, info: 1, warn: 2, error: 3 };

function write(level, message, fields) {
  if (ranks[level] < ranks[env.LOG_LEVEL]) return;
  const entry = { time: new Date().toISOString(), level, message, ...fields };
  const line = env.NODE_ENV === 'production'
    ? JSON.stringify(entry)
    : '[' + level + '] ' + message + (fields ? ' ' + JSON.stringify(fields) : '');
  const output = level === 'error' ? process.stderr : process.stdout;
  output.write(line + '\n');
}

export const logger = Object.fromEntries(
  Object.keys(ranks).map(level => [level, (message, fields) => write(level, message, fields)]),
);

export function errorFields(error) {
  return {
    name: error?.constructor?.name ?? 'Error',
    stack: typeof error?.stack === 'string'
      ? error.stack.split('\n').slice(1).filter(line => /^\s+at\s/.test(line)).slice(0, 10)
      : undefined,
  };
}
