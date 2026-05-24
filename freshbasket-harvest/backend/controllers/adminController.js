const requestModel = require('../models/requestModel');
const dashboardModel = require('../models/dashboardModel');

async function getAdminDashboard(req, res, next) {
  try {
    const [metrics, recentRequests, topProduceRows] = await Promise.all([
      dashboardModel.getMetrics(),
      dashboardModel.getRecentRequests(9),
      dashboardModel.getTopProduceItems(6)
    ]);

    const distribution = [
      { key: 'Pending', count: metrics.pendingRequests, pct: metrics.totalRequests ? Math.round((metrics.pendingRequests / metrics.totalRequests) * 100) : 0 },
      { key: 'Confirmed', count: metrics.confirmedRequests, pct: metrics.totalRequests ? Math.round((metrics.confirmedRequests / metrics.totalRequests) * 100) : 0 },
      { key: 'Preparing', count: metrics.preparingRequests, pct: metrics.totalRequests ? Math.round((metrics.preparingRequests / metrics.totalRequests) * 100) : 0 },
      { key: 'Ready', count: metrics.readyRequests, pct: metrics.totalRequests ? Math.round((metrics.readyRequests / metrics.totalRequests) * 100) : 0 },
      { key: 'Completed', count: metrics.completedRequests, pct: metrics.totalRequests ? Math.round((metrics.completedRequests / metrics.totalRequests) * 100) : 0 },
      { key: 'Cancelled', count: metrics.cancelledRequests, pct: metrics.totalRequests ? Math.round((metrics.cancelledRequests / metrics.totalRequests) * 100) : 0 }
    ];

    return res.render('admin-dashboard', {
      pageTitle: 'Admin Dashboard',
      metrics,
      recentRequests,
      topProduceRows,
      distribution
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminRequests(req, res, next) {
  try {
    const statusFilter = requestModel.getStatusOptions().includes(req.query.status) ? req.query.status : '';
    const requests = await requestModel.getAllRequests(statusFilter);
    const selectedRequestId = Number(req.query.requestId || requests?.[0]?.id || 0);
    const selectedRequest = requests.find((request) => Number(request.id) === selectedRequestId) || requests[0] || null;

    return res.render('admin-requests', {
      pageTitle: 'Manage Box Requests',
      requests,
      statusOptions: requestModel.getStatusOptions(),
      statusFilter,
      statusMessage: req.query.message ? decodeURIComponent(req.query.message) : '',
      selectedRequest,
      selectedRequestId
    });
  } catch (error) {
    return next(error);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    const result = await requestModel.updateStatus(req.params.id, req.body.status || '');
    let message = `Request #${req.params.id} status updated.`;
    if (!result.ok && result.reason === 'invalid_status') {
      message = 'Invalid status value submitted.';
    } else if (!result.ok && result.reason === 'invalid_id') {
      message = 'Invalid request ID.';
    } else if (!result.ok) {
      message = 'Request not found.';
    }

    const status = req.query.status ? `&status=${encodeURIComponent(req.query.status)}` : '';
    return res.redirect(`/admin/requests?message=${encodeURIComponent(message)}${status}&requestId=${encodeURIComponent(req.params.id)}`);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminDashboard,
  getAdminRequests,
  updateRequestStatus
};
