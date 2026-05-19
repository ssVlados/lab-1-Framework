export const makeStudentRepository = (db) => {
  const findAll = async () => {
    const [rows] = await db.execute('SELECT * FROM students');
    return rows.map(({ grades, ...rest }) => ({
      ...rest,
      grades: JSON.parse(grades),
    }));
  };

  const findById = async (id) => {
    const [rows] = await db.execute('SELECT * FROM students WHERE id = ?', [
      id,
    ]);
    if (!rows.length) return null;
    const { grades, ...rest } = rows[0];
    return { ...rest, grades: JSON.parse(grades) };
  };

  const create = async (data) => {
    const { name, grades, course, email = null, image = null } = data;
    const [result] = await db.execute(
      'INSERT INTO students (name, grades, course, email, image) VALUES (?, ?, ?, ?, ?)',
      [name, JSON.stringify(grades), course, email, image],
    );
    return { id: result.insertId, name, grades, course, email, image };
  };

  const update = async (id, data) => {
    const { name, grades, course, email = null, image = null } = data;
    const [result] = await db.execute(
      'UPDATE students SET name=?, grades=?, course=?, email=?, image=? WHERE id=?',
      [name, JSON.stringify(grades), course, email, image, id],
    );
    if (!result.affectedRows) return null;
    return { id: Number(id), name, grades, course, email, image };
  };

  const patch = async (id, data) => {
    const existing = await findById(id);
    if (!existing) return null;
    const patched = { ...existing, ...data };
    const [result] = await db.execute(
      'UPDATE students SET name=?, grades=?, course=?, email=?, image=? WHERE id=?',
      [
        patched.name,
        JSON.stringify(patched.grades),
        patched.course,
        patched.email,
        patched.image,
        id,
      ],
    );
    if (!result.affectedRows) return null;
    return patched;
  };

  const remove = async (id) => {
    const [result] = await db.execute('DELETE FROM students WHERE id=?', [id]);
    if (!result.affectedRows) return null;
    return true;
  };

  return { findAll, findById, create, update, patch, remove };
};
