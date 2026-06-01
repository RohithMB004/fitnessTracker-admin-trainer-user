const jwt = require("jsonwebtoken");

const secret = process.env.JWT_SECRET || "mysecretsdontmess";
const expiration = "6h";

module.exports = {
  authMiddleware: function (req, res, next) {
    let token = req.body.token || req.query.token || req.headers.authorization;

    if (req.headers.authorization) {
      token = token.split(' ').pop().trim();
    }

    if (!token) {
      return res.status(401).json({ message: 'You have no token!' });
    }

    try {
      const { data } = jwt.verify(token, secret, { maxAge: expiration });
      req.user = data;
    } catch {
      console.log('Invalid token');
      return res.status(401).json({ message: 'invalid token!' });
    }

    next();
  },
  signToken: function ({ username, email, _id, role, status }) {
    const payload = { username, email, _id, role, status };
    return jwt.sign({ data: payload }, secret, { expiresIn: expiration });
  },
  requireRole: function (roles) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Forbidden: You do not have the required role." });
      }
      next();
    };
  }
};
