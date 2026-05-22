function getMockMetrics() {
  return {
    totalRequests: 128,
    pendingReview: 23,
    preparingBoxes: 14,
    completedBoxes: 91
  };
}

module.exports = {
  getMockMetrics
};
