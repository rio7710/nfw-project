const Session = require('../models/Session');
const { success, error } = require('../utils/response.helper');

exports.getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return error(res, 'Session not found', 404);
    return success(res, session);
  } catch (err) {
    return error(res, err.message);
  }
};

// optional: list/search sessions
exports.listSessions = async (req, res) => {
  try {
    const q = req.query.q || '';
    const sessions = await Session.find({ $or: [ { title: new RegExp(q, 'i') }, { moduleGroup: new RegExp(q, 'i') }, { externalKey: new RegExp(q, 'i') } ] }).limit(50);
    return success(res, sessions);
  } catch (err) {
    return error(res, err.message);
  }
};
