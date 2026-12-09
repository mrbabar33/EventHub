// Allows only logged-in users whose role is "admin". Use it AFTER protect.
module.exports = function adminOnly(req, res, next) {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ message: 'Admin access only' });
};