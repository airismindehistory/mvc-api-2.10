import { z } from 'zod';

const origins = z.string().default('').transform(value => value.split(',').map(origin => origin.trim()).filter(Boolean));
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/[^\s]+$/, 'Очікується URI MongoDB'),
  JWT_SECRET: z.string().min(32, 'Щонайменше 32 символи'),
  JWT_EXPIRES_IN: z.string().regex(/^[1-9][0-9]*(?:s|m|h|d)$/, 'Вкажіть тривалість, наприклад 1h').default('1h'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
  CORS_ORIGIN: origins,
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  MAX_RENTAL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  SEED_PASSWORD: z.string().optional(),
}).superRefine((config, ctx) => {
  if (config.NODE_ENV === 'production' && config.BCRYPT_ROUNDS < 10) {
    ctx.addIssue({ code: 'custom', path: ['BCRYPT_ROUNDS'], message: 'Потрібно щонайменше 10 для production' });
  }
  for (const origin of config.CORS_ORIGIN) {
    if (origin === '*' && config.NODE_ENV !== 'production') continue;
    const parsed = URL.parse(origin);
    if (!parsed || !['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin) {
      ctx.addIssue({ code: 'custom', path: ['CORS_ORIGIN'], message: 'Вкажіть дозволені адреси у форматі http(s)://host[:port]' });
    }
  }
});

const result = schema.safeParse(process.env);
if (!result.success) {
  for (const issue of result.error.issues) {
    // Do not print Zod messages that include the received input.
    const message = issue.code === 'custom' ? issue.message : 'Змінну не задано або її значення не відповідає схемі';
    console.error(`✗ ${issue.path.join('.')}: ${message}`);
  }
  process.exit(1);
}

export const env = result.data;
