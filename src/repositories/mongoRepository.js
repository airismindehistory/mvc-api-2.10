import { isObjectIdOrHexString } from 'mongoose';

export function createMongoRepository(Model, populate, buildFilter = () => ({})) {
  function withReference(query) {
    return populate ? query.populate(populate) : query;
  }

  return {
    async findMany({ criteria, sort, page, limit }) {
      const filter = buildFilter(criteria);
      const order = { [sort.field]: sort.dir, _id: sort.dir };
      const [documents, total] = await Promise.all([
        withReference(Model.find(filter).sort(order).skip((page - 1) * limit).limit(limit)),
        Model.countDocuments(filter),
      ]);
      return { items: documents.map((document) => document.toJSON()), total };
    },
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
      const document = await Model.create(data);
      if (populate) await document.populate(populate);
      return document.toJSON();
    },
    async update(id, changes, scope = {}) {
      if (!isObjectIdOrHexString(id)) return null;
      const document = await withReference(Model.findOneAndUpdate({ ...scope, _id: id }, { $set: changes }, {
        returnDocument: 'after',
        runValidators: true,
      }));
      return document?.toJSON() ?? null;
    },
    async remove(id, scope = {}) {
      if (!isObjectIdOrHexString(id)) return false;
      const result = await Model.deleteOne({ ...scope, _id: id });
      return result.deletedCount === 1;
    },
  };
}
