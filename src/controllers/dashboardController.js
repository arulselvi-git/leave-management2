const LeaveRequest = require("../models/LeaveRequest");
const { DECISIONS, ROLES, STAGES } = require("../utils/constants");

function calculateLeaveDays(leave) {
  const from = new Date(leave.fromDate);
  const to = new Date(leave.toDate);
  return Math.max(Math.round((to - from) / (1000 * 60 * 60 * 24)) + 1, 1);
}

async function getStudentDashboard(req, res, next) {
  try {
    const leaves = await LeaveRequest.find({ student: req.user._id });
    const totalLeaves = 30;
    const approvedLeaves = leaves.filter((leave) => leave.status.includes("Approved"));
    const usedLeaves = approvedLeaves.reduce((sum, leave) => sum + calculateLeaveDays(leave), 0);

    res.json({
      success: true,
      stats: {
        totalLeaves,
        usedLeaves,
        remainingLeaves: Math.max(totalLeaves - usedLeaves, 0),
        pendingCount: leaves.filter((leave) => leave.status.includes("Pending")).length,
        approvedCount: approvedLeaves.length,
        rejectedCount: leaves.filter((leave) => leave.status.includes("Rejected")).length
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getFacultyDashboard(req, res, next) {
  try {
    const requests = await LeaveRequest.find({
      $or: [
        { currentStage: STAGES.FACULTY },
        { facultyDecision: DECISIONS.APPROVED },
        { facultyDecision: DECISIONS.REJECTED }
      ]
    });

    res.json({
      success: true,
      stats: {
        totalRequests: requests.length,
        pendingRequests: requests.filter((item) => item.currentStage === STAGES.FACULTY).length,
        approvedCount: requests.filter((item) => item.facultyDecision === DECISIONS.APPROVED).length,
        rejectedCount: requests.filter((item) => item.facultyDecision === DECISIONS.REJECTED).length
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getHodDashboard(req, res, next) {
  try {
    const requests = await LeaveRequest.find({
      $or: [
        { currentStage: STAGES.HOD },
        { hodDecision: DECISIONS.APPROVED },
        { hodDecision: DECISIONS.REJECTED }
      ]
    });

    res.json({
      success: true,
      stats: {
        totalRequests: requests.length,
        pendingRequests: requests.filter((item) => item.currentStage === STAGES.HOD).length,
        approvedCount: requests.filter((item) => item.hodDecision === DECISIONS.APPROVED).length,
        rejectedCount: requests.filter((item) => item.hodDecision === DECISIONS.REJECTED).length
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getPrincipalDashboard(req, res, next) {
  try {
    const requests = await LeaveRequest.find({
      $or: [
        { currentStage: STAGES.PRINCIPAL },
        { principalDecision: DECISIONS.APPROVED },
        { principalDecision: DECISIONS.REJECTED }
      ]
    });

    res.json({
      success: true,
      stats: {
        totalRequests: requests.length,
        pendingFinalApprovals: requests.filter((item) => item.currentStage === STAGES.PRINCIPAL)
          .length,
        approvedCount: requests.filter((item) => item.principalDecision === DECISIONS.APPROVED)
          .length,
        rejectedCount: requests.filter((item) => item.principalDecision === DECISIONS.REJECTED)
          .length
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStudentDashboard,
  getFacultyDashboard,
  getHodDashboard,
  getPrincipalDashboard
};
