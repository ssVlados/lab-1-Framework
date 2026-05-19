import { Student } from '../db/models/student.model.js';

export const findAll = async () => {
  const docs = await Student.find({}).lean();
  return docs.map(({ _id, ...rest }) => ({ id: _id, ...rest }));
};

export const findById = async (id) => {
  const doc = await Student.findById(id).lean();
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
};

export const create = async (data) => {
  const doc = await Student.create(data);
  return { ...doc.toObject(), id: doc._id };
};

export const update = async (id, data) => {
  const doc = await Student.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, overwrite: true, runValidators: true },
  ).lean();
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
};

export const patch = async (id, data) => {
  const doc = await Student.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
};

export const remove = async (id) => {
  const doc = await Student.findByIdAndDelete(id);
  if (!doc) return null;
  return true;
};
