import argon2 from 'argon2';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export const makeAuthService = (db) => {
  const register = async ({ email, password }) => {
    // Перевіряємо чи email вже існує
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    if (existing.length > 0) return null;

    // Хешуємо пароль
    const hash = await argon2.hash(password);

    // Зберігаємо в БД
    const result = await db.insert(users).values({ email, password: hash });
    return { id: result[0].insertId, email };
  };

  const login = async ({ email, password }) => {
    // Знаходимо користувача
    const rows = await db.select().from(users).where(eq(users.email, email));
    if (!rows.length) return null;

    const user = rows[0];

    // Верифікуємо пароль
    const isValid = await argon2.verify(user.password, password);
    if (!isValid) return null;

    // Не повертаємо password у відповіді
    return { id: user.id, email: user.email };
  };

  return { register, login };
};
