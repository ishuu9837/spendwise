export const categories = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Health',
  'Entertainment',
  'Shopping',
  'Other',
];
export const colors = [
  '#ed984d',
  '#537ab7',
  '#12725c',
  '#ac8cde',
  '#de7373',
  '#8abd66',
  '#dcc04d',
  '#707d84',
];
export const money = (value) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export const today = () => new Date().toISOString().slice(0, 10);
export const validMoney = (value) =>
  /^\d+(\.\d{1,2})?$/.test(value) && Number(value) <= 999999999;
export const formatDate = (
  date,
  options = { month: 'short', day: 'numeric', year: 'numeric' },
) =>
  new Date(date).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
