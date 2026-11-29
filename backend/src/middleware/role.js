function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Not allowed for your role.' });
    }
    next();
  };
}

module.exports = { allowRoles };