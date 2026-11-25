import { randomUUID } from 'node:crypto';
import { changeItems, readItems } from './jsonStore.js';

export function createRepository(filename) {
  const file = new URL('../../data/' + filename, import.meta.url);

  return {
    readAll() {
      return readItems(file);
    },
    async findById(id) {
      return (await readItems(file)).find((item) => item.id === id) ?? null;
    },
    create(data) {
      return changeItems(file, (items) => {
        const item = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
        items.push(item);
        return item;
      });
    },
    update(id, changes) {
      return changeItems(file, (items) => {
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return null;
        const item = { ...items[index], ...changes, id, updatedAt: new Date().toISOString() };
        items[index] = item;
        return item;
      });
    },
    remove(id) {
      return changeItems(file, (items) => {
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return false;
        items.splice(index, 1);
        return true;
      });
    },
  };
}
