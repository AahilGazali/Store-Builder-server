const { getRecent } = require('../services/activityService');

function getActivity(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
    const activities = getRecent(limit);
    return res.json({ success: true, data: { activities } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getActivity };
