require('dotenv').config({ quiet: true });
const { z } = require('zod');
module.exports = z
  .object({
    MONGO_URI: z.string().regex(/^mongodb(\+srv)?:\/\/.+/),
    JWT_SECRET: z.string().trim().min(32),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CLIENT_ORIGIN: z
      .url({ protocol: /^https?$/ })
      .default(process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173')
      .transform((value) => new URL(value).origin),
    NODE_ENV: z
      .enum(['test', 'development', 'production'])
      .default('development'),
  })
  .parse(process.env);
