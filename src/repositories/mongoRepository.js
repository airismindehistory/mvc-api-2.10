import { isObjectIdOrHexString } from 'mongoose';

export function createMongoRepository(Model, populate) {
  function withReference(query) {
    return populate ? query.populate(populate) : query;
  }

  return {
    async readAll() {
      return (await Model.find().sort({ _id: 1 })).map((document) => document.toJSON());
    },
    async readAllPopulated() {
      return (await withReference(Model.find().sort({ _id: 1 }))).map((document) => document.toJSON());
    },
    async findById(id) {
      if (!isObjectIdOrHexString(id)) return null;
      const document = await withReference(Model.findById(id));
      return document?.toJSON() ?? null;
    },
    async create(data) {
      return (await Model.create(data)).toJSON();
    },
    async update(id, changes) {
      if (!isObjectIdOrHexString(id)) return null;
      const document = await Model.findByIdAndUpdate(id, { $set: changes }, {
        returnDocument: 'after',
        runValidators: true,
      });
      return document?.toJSON() ?? null;
    },
    async remove(id) {
      if (!isObjectIdOrHexString(id)) return false;
      const result = await Model.deleteOne({ _id: id });
      return result.deletedCount === 1;
    },
  };
}
