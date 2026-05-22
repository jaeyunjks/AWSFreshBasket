const statusOptions = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const mockRequests = [
  {
    id: 1001,
    customerName: 'Amelia Hart',
    phone: '0412 884 210',
    suburb: 'Surry Hills',
    boxSize: 'Medium',
    estimatedTotal: 32.5,
    status: 'Pending',
    notes: 'Please include extra vine tomatoes if available.',
    createdBy: 'customer@email.com',
    selectedItems: [
      { name: 'Vine Tomatoes', quantity: '1.5kg', unitPrice: 4.5, lineTotal: 6.75 },
      { name: 'Hass Avocados', quantity: '2x', unitPrice: 2.8, lineTotal: 5.6 },
      { name: 'Butter Lettuce', quantity: '1x', unitPrice: 2.0, lineTotal: 2.0 },
      { name: 'Carrots', quantity: '500g', unitPrice: 3.2, lineTotal: 3.2 },
      { name: 'Strawberries', quantity: '1 box', unitPrice: 6.2, lineTotal: 6.2 }
    ]
  },
  {
    id: 1002,
    customerName: 'Jordan Lee',
    phone: '0420 330 119',
    suburb: 'Paddington',
    boxSize: 'Family',
    estimatedTotal: 58.2,
    status: 'Preparing',
    notes: 'Swap coriander out if unavailable.',
    createdBy: 'customer@email.com',
    selectedItems: [
      { name: 'Hass Avocados', quantity: '4x', unitPrice: 2.8, lineTotal: 11.2 },
      { name: 'Broccoli', quantity: '2 heads', unitPrice: 3.2, lineTotal: 6.4 },
      { name: 'Dutch Potatoes', quantity: '1.2kg', unitPrice: 5.0, lineTotal: 6.0 }
    ]
  },
  {
    id: 1003,
    customerName: 'Mia Chen',
    phone: '0433 221 442',
    suburb: 'Newtown',
    boxSize: 'Small',
    estimatedTotal: 24.8,
    status: 'Completed',
    notes: 'Leave at front porch if not home.',
    createdBy: 'another.customer@email.com',
    selectedItems: [
      { name: 'Strawberries', quantity: '1 box', unitPrice: 6.2, lineTotal: 6.2 },
      { name: 'Butter Lettuce', quantity: '1 head', unitPrice: 2.0, lineTotal: 2.0 },
      { name: 'Carrots', quantity: '1kg', unitPrice: 4.0, lineTotal: 4.0 }
    ]
  }
];

function getMockSelectedItems() {
  return mockRequests[0].selectedItems;
}

function getMockReviewDetails() {
  return {
    boxSize: 'Medium',
    selectedItems: getMockSelectedItems(),
    estimatedTotal: 32.5
  };
}

function getMockRequests() {
  return mockRequests;
}

function getCustomerRequests(email) {
  if (!email) {
    return mockRequests;
  }

  const filtered = mockRequests.filter((request) => request.createdBy === email);
  return filtered.length > 0 ? filtered : mockRequests;
}

function createMockRequest(payload = {}) {
  const nextId = mockRequests.reduce((max, request) => Math.max(max, Number(request.id)), 1000) + 1;
  const baseReview = getMockReviewDetails();

  const newRequest = {
    id: nextId,
    customerName: payload.fullName || 'Guest Customer',
    phone: payload.phone || 'Not provided',
    suburb: payload.deliverySuburb || 'Sydney',
    boxSize: payload.boxSize || baseReview.boxSize,
    estimatedTotal: Number(payload.estimatedTotal) || baseReview.estimatedTotal,
    status: 'Pending',
    notes: payload.notes || 'No additional notes provided.',
    createdBy: payload.createdBy || 'guest',
    selectedItems: baseReview.selectedItems
  };

  mockRequests.unshift(newRequest);
  return newRequest;
}

function updateMockStatus(id, status) {
  const request = mockRequests.find((item) => String(item.id) === String(id));
  if (!request) {
    return null;
  }

  const nextStatus = statusOptions.includes(status) ? status : 'Pending';
  request.status = nextStatus;
  return request;
}

function getStatusOptions() {
  return statusOptions;
}

module.exports = {
  getMockSelectedItems,
  getMockReviewDetails,
  getMockRequests,
  getCustomerRequests,
  createMockRequest,
  updateMockStatus,
  getStatusOptions
};
