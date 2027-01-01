const auth = (req, res, next) => {
  req.user = {
    id: req.headers["x-user-id"] || 1,
    role: req.headers["x-user-role"] || "user"
  };
  next();
};
module.exports = auth;

