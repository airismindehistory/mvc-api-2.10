export const schemaOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform(_doc, result) {
      delete result._id;
      delete result.__v;
      return result;
    },
  },
};
