const authorizeRoles = (...roles) => (req, res, next) => {
  const role = (req.user && req.user.role) || req.headers["x-user-role"] || "user";
  if (roles.length && !roles.includes(role)) {
    return res.status(403).json({ success: false, message: "Forbidden: Insufficient permissions" });
  }
  next();
};
module.exports = authorizeRoles;

