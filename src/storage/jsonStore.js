import { readFile, rename, rm, writeFile } from 'node:fs/promises';

const pending = new Map();

export async function readItems(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

export function changeItems(file, change) {
  const key = file.href;
  const operation = (pending.get(key) ?? Promise.resolve()).then(async () => {
    const items = await readItems(file);
    const result = change(items);
    const temporary = new URL(file.href + '.tmp');

    try {
      await writeFile(temporary, JSON.stringify(items, null, 2) + '\n');
      await rename(temporary, file);
    } finally {
      await rm(temporary, { force: true });
    }

    return result;
  });

  const tail = operation.then(() => {}, () => {});
  pending.set(key, tail);
  void tail.then(() => {
    if (pending.get(key) === tail) pending.delete(key);
  });
  return operation;
}
