import { z } from "zod";

// Повідомлення для відсутнього значення або неправильного типу
const typeError = (expected) => (issue) =>
  issue.input === undefined
    ? "Поле є обов'язковим"
    : `Очікується ${expected}`;

export const text = () => z.string({ error: typeError("рядок") });

export const objectId = z
  .string({ error: typeError("рядок") })
  .regex(/^[0-9a-fA-F]{24}$/, "Некоректний формат id");

export const idParams = z.object({ id: objectId });

// У рядку запиту все приходить рядком, тому coerce
export const pagination = {
  page: z.coerce
    .number({ error: "Параметр page має бути числом" })
    .int("Параметр page має бути цілим")
    .min(1, "Параметр page починається з 1")
    .default(1),
  limit: z.coerce
    .number({ error: "Параметр limit має бути числом" })
    .int("Параметр limit має бути цілим")
    .min(1, "Параметр limit починається з 1")
    .max(50, "Параметр limit не більший за 50")
    .default(10),
};

// "-createdAt" → { field: "createdAt", dir: -1 }
export function sortParam(fields, fallback) {
  const values = fields.flatMap((name) => [name, `-${name}`]);
  return z
    .enum(values, { error: `Допустимі: ${values.join(", ")}` })
    .optional()
    .transform((value = fallback) => ({
      field: value.replace(/^-/, ""),
      dir: value.startsWith("-") ? -1 : 1,
    }));
}

const hasFields = (object) => Object.keys(object).length > 0;

// PATCH: усі поля необов'язкові, але хоча б одне має бути.
// when не дає додати цю помилку, якщо вже є помилки полів
export const partialBody = (schema) =>
  schema.partial().refine(hasFields, {
    error: "Передайте хоча б одне поле",
    when: (payload) => payload.issues.length === 0,
  });
