/**
 * In-memory recent activity log for the dashboard.
 * Each entry: { id, type, label, detail, path, createdAt }
 */

const MAX_ENTRIES = 50;
const activities = [];
let nextId = 1;

// Seed one welcome activity so the dashboard always shows something until real actions occur
function seedWelcome() {
  if (activities.length === 0) {
    activities.push({
      id: nextId++,
      type: 'welcome',
      label: 'Welcome to Store Builder',
      detail: 'Create a store, add products, or change themes to see your activity here.',
      path: '/stores',
      createdAt: new Date().toISOString(),
    });
  }
}

function addActivity({ type, label, detail = null, path = null }) {
  activities.unshift({
    id: nextId++,
    type,
    label,
    detail,
    path,
    createdAt: new Date().toISOString(),
  });
  if (activities.length > MAX_ENTRIES) activities.pop();
}

function getRecent(limit = 20) {
  seedWelcome();
  return activities.slice(0, Math.min(limit, activities.length));
}

module.exports = { addActivity, getRecent };
