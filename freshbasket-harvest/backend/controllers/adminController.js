const requestModel = require('../models/requestModel');
const dashboardModel = require('../models/dashboardModel');

async function getAdminDashboard(req, res, next) {
  try {
    const [metrics, recentRequests, topProduceRows] = await Promise.all([
      dashboardModel.getMetrics(),
      dashboardModel.getRecentRequests(6),
      dashboardModel.getTopProduceItems(6)
    ]);

    return res.render('admin-dashboard', {
      pageTitle: 'Admin Dashboard',
      metrics,
      recentRequests,
      topProduceRows
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminRequests(req, res, next) {
  try {
    const statusFilter = req.query.status || '';
    const requests = await requestModel.getAllRequests(statusFilter);

    return res.render('admin-requests', {
      pageTitle: 'Manage Box Requests',
      requests,
      statusOptions: requestModel.getStatusOptions(),
      statusFilter,
      statusMessage: req.query.message ? decodeURIComponent(req.query.message) : ''
    });
  } catch (error) {
    return next(error);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    const ok = await requestModel.updateStatus(req.params.id, req.body.status || 'Pending');
    const message = ok ? `Request #${req.params.id} status updated.` : 'Request not found.';
    return res.redirect('/admin/requests?message=' + encodeURIComponent(message));
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminDashboard,
  getAdminRequests,
  updateRequestStatus
};
