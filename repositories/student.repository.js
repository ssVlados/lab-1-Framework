import { eq } from 'drizzle-orm';
import { students } from '../db/schema.js';

const parseStudent = (row) => ({
  ...row,
  grades: Array.isArray(row.grades) ? row.grades : JSON.parse(row.grades),
});

export const makeStudentRepository = (db) => {
  const findAll = async () => {
    const rows = await db.select().from(students);
    return rows.map(parseStudent);
  };

  const findById = async (id) => {
    const rows = await db
      .select()
      .from(students)
      .where(eq(students.id, Number(id)));
    if (!rows.length) return null;
    return parseStudent(rows[0]);
  };

  const create = async (data) => {
    const { name, grades, course, email = null, image = null } = data;
    const result = await db
      .insert(students)
      .values({ name, grades, course, email, image });
    return { id: result[0].insertId, name, grades, course, email, image };
  };

  const update = async (id, data) => {
    const { name, grades, course, email = null, image = null } = data;
    const result = await db
      .update(students)
      .set({ name, grades, course, email, image })
      .where(eq(students.id, Number(id)));
    if (!result[0].affectedRows) return null;
    return { id: Number(id), name, grades, course, email, image };
  };

  const patch = async (id, data) => {
    const existing = await findById(id);
    if (!existing) return null;
    const patched = { ...existing, ...data };
    const result = await db
      .update(students)
      .set(patched)
      .where(eq(students.id, Number(id)));
    if (!result[0].affectedRows) return null;
    return patched;
  };

  const remove = async (id) => {
    const result = await db.delete(students).where(eq(students.id, Number(id)));
    if (!result[0].affectedRows) return null;
    return true;
  };

  return { findAll, findById, create, update, patch, remove };
};
