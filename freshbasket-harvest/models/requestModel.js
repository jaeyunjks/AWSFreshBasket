const mockRequests = [
  { id: 1001, customer: 'Avery', status: 'Pending Review', items: ['Vine Tomatoes', 'Broccoli'] },
  { id: 1002, customer: 'Jordan', status: 'Preparing Boxes', items: ['Hass Avocados', 'Carrots'] },
  { id: 1003, customer: 'Taylor', status: 'Completed Boxes', items: ['Strawberries', 'Butter Lettuce'] }
];

function getMockSelectedItems() {
  return ['Vine Tomatoes', 'Hass Avocados', 'Strawberries'];
}

function getMockRequests() {
  return mockRequests;
}

function createMockRequest() {
  const id = Date.now();
  mockRequests.push({
    id,
    customer: 'Guest Customer',
    status: 'Pending Review',
    items: getMockSelectedItems()
  });
  return id;
}

function updateMockStatus(id, status) {
  const request = mockRequests.find((item) => String(item.id) === String(id));
  if (request) {
    request.status = status;
  }
}

module.exports = {
  getMockSelectedItems,
  getMockRequests,
  createMockRequest,
  updateMockStatus
};
