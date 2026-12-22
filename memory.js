// Loopback demo only. Data is discarded on restart.
function model() {
  const rows = new Map();
  const findById = (id) => rows.get(id);
  function create(data) {
    const _id = require("crypto").randomUUID();
    const row = { _id, ids: [], ...data };
    rows.set(_id, row);
    return row;
  }
  return {
    init() {},
    create,
    findById,
    find: () => Array.from(rows.values()),
    countDocuments: () => rows.size,
    findOne: ({ email }) =>
      Array.from(rows.values()).find((x) => x.email === email),
    updateOne: (key, data) => create({ ...key, ...data.$set }),
    insertMany: (list) => list.map(create),
    findByIdAndUpdate(id, data) {
      const row = findById(id);
      if (!row) return;
      if (data.$addToSet)
        row.ids = [...new Set([...row.ids, data.$addToSet.ids])];
      else Object.assign(row, data);
      return row;
    },
    findByIdAndDelete: (id) => rows.delete(id),
    updateMany(_, data) {
      for (const row of rows.values())
        row.ids = row.ids.filter((x) => x !== data.$pull.ids);
    },
  };
}
module.exports = { Course: model(), User: model() };
