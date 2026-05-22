const requestModel = require('../models/requestModel');
const dashboardModel = require('../models/dashboardModel');

async function getAdminDashboard(req, res, next) {
  try {
    const metrics = await dashboardModel.getMetrics();

    return res.render('admin-dashboard', {
      pageTitle: 'Admin Dashboard',
      metrics
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminRequests(req, res, next) {
  try {
    const requests = await requestModel.getAllRequests();

    return res.render('admin-requests', {
      pageTitle: 'Manage Box Requests',
      requests,
      statusOptions: requestModel.getStatusOptions()
    });
  } catch (error) {
    return next(error);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    await requestModel.updateStatus(req.params.id, req.body.status || 'Pending');
    return res.redirect('/admin/requests');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminDashboard,
  getAdminRequests,
  updateRequestStatus
};
