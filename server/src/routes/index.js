const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const auth = require('../controllers/auth');
const expense = require('../controllers/expense');
const stats = require('../controllers/stats');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');
const limit = rateLimit({
  windowMs: 900000,
  limit: 30,
  message: { success: false, message: 'Too many attempts. Try again later.' },
});
router.get('/health', (req, res) => res.json({ success: true }));
router.post('/auth/register', limit, validate('register'), wrap(auth.register));
router.post('/auth/login', limit, validate('login'), wrap(auth.login));
router.get('/auth/me', protect, auth.me);
router.patch('/auth/budget', protect, validate('budget'), wrap(auth.budget));
router
  .route('/expenses')
  .get(protect, validate('list', 'query'), wrap(expense.list))
  .post(protect, validate('expense'), wrap(expense.create));
router
  .route('/expenses/:id')
  .get(protect, validate(), wrap(expense.get))
  .put(protect, validate('expense'), wrap(expense.update))
  .delete(protect, validate(), wrap(expense.remove));
router.get('/stats/summary', protect, wrap(stats.summary));
router.get(
  '/stats/by-category',
  protect,
  validate('month', 'query'),
  wrap(stats.categories),
);
router.get(
  '/stats/monthly',
  protect,
  validate('months', 'query'),
  wrap(stats.monthly),
);
module.exports = router;
