 
 const { auth } = require('../config/firebase');
const User = require('../modules/auth/user.model');

async function requireLogin(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please sign in.' });

    const decoded = await auth.verifyIdToken(token);
    const user = await User.findOne({ firebaseUid: decoded.uid });
    if (!user) return res.status(403).json({ message: 'No school account found.' });

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

module.exports = { requireLogin };