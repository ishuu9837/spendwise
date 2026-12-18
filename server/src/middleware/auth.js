const { authenticate } = require('../services/auth');
module.exports = require('../utils/asyncHandler')(async (req, res, next) => {
  req.user = await authenticate(
    req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1],
  );
  next();
});
