const { z } = require('zod');
const Expense = require('../models/Expense');
const ApiError = require('../utils/ApiError');
const money = z.number().min(0).max(999999999).multipleOf(0.01);
const login = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z
    .string()
    .min(8)
    .refine((p) => Buffer.byteLength(p) <= 72, 'Maximum 72 bytes'),
});
const category = z.enum(Expense.schema.path('category').enumValues);
const date = z.iso.date().regex(/^[1-9]/);
const number = (max, def) =>
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(max))
    .default(def);
const schemas = {
  login,
  register: login.extend({ name: z.string().trim().min(1).max(80) }),
  budget: z.strictObject({ monthlyBudget: money }),
  expense: z.strictObject({
    title: z.string().trim().min(1).max(100),
    amount: money.positive(),
    category,
    date,
    note: z.string().trim().max(500).default(''),
  }),
  list: z
    .strictObject({
      category: category.optional(),
      from: date.optional(),
      to: date.optional(),
      search: z.string().trim().max(100).optional(),
      sort: z
        .enum(['date', '-date', 'amount', '-amount', 'title', '-title'])
        .default('-date'),
      page: number(100000, 1),
      limit: number(100, 10),
    })
    .refine((v) => !v.from || !v.to || v.from <= v.to, 'Invalid date range'),
  month: z.strictObject({
    month: z
      .string()
      .regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/)
      .optional(),
  }),
  months: z.strictObject({ months: number(24, 6) }),
};
module.exports =
  (schema, source = 'body') =>
  (req, res, next) => {
    if (req.params.id !== undefined && !/^[a-f\d]{24}$/i.test(req.params.id))
      throw new ApiError(400, 'Invalid expense ID');
    if (schema) req.input = schemas[schema].parse(req[source]);
    next();
  };
