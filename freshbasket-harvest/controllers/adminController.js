const requestModel = require('../models/requestModel');
const dashboardModel = require('../models/dashboardModel');

function getAdminDashboard(req, res) {
  res.render('admin-dashboard', {
    pageTitle: 'Admin Dashboard',
    metrics: dashboardModel.getMockMetrics()
  });
}

function getAdminRequests(req, res) {
  res.render('admin-requests', {
    pageTitle: 'Manage Box Requests',
    requests: requestModel.getMockRequests(),
    statusOptions: requestModel.getStatusOptions()
  });
}

function updateRequestStatus(req, res) {
  requestModel.updateMockStatus(req.params.id, req.body.status || 'Pending');
  res.redirect('/admin/requests');
}

module.exports = {
  getAdminDashboard,
  getAdminRequests,
  updateRequestStatus
};
