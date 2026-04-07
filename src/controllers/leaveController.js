const LeaveRequest = require("../models/LeaveRequest");
const { DECISIONS, ROLES, STAGES } = require("../utils/constants");

function formatLeave(leave) {
  return {
    id: leave._id,
    studentId: leave.student?._id || leave.student,
    studentName: leave.studentName,
    leaveType: leave.leaveType,
    fromDate: leave.fromDate.toISOString().slice(0, 10),
    toDate: leave.toDate.toISOString().slice(0, 10),
    reason: leave.reason,
    onDutyLetter: leave.onDutyLetter?.originalName || "",
    onDutyLetterUrl: leave.onDutyLetter?.filePath
      ? `${process.env.SERVER_URL || ""}/${leave.onDutyLetter.filePath.replace(/\\/g, "/")}`
      : "",
    status: leave.status,
    currentStage: leave.currentStage,
    facultyDecision: leave.facultyDecision,
    hodDecision: leave.hodDecision,
    principalDecision: leave.principalDecision,
    timeline: leave.timeline
  };
}

function getReviewFilter(role) {
  if (role === ROLES.FACULTY) {
    return {
      $or: [
        { currentStage: STAGES.FACULTY },
        { facultyDecision: DECISIONS.APPROVED },
        { facultyDecision: DECISIONS.REJECTED }
      ]
    };
  }

  if (role === ROLES.HOD) {
    return {
      $or: [
        { currentStage: STAGES.HOD },
        { hodDecision: DECISIONS.APPROVED },
        { hodDecision: DECISIONS.REJECTED }
      ]
    };
  }

  return {
    $or: [
      { currentStage: STAGES.PRINCIPAL },
      { principalDecision: DECISIONS.APPROVED },
      { principalDecision: DECISIONS.REJECTED }
    ]
  };
}

function getStatusForRole(leave, role) {
  if (role === ROLES.FACULTY) {
    if (leave.currentStage === STAGES.FACULTY) {
      return DECISIONS.PENDING;
    }
    return leave.facultyDecision;
  }

  if (role === ROLES.HOD) {
    if (leave.currentStage === STAGES.HOD) {
      return DECISIONS.PENDING;
    }
    return leave.hodDecision;
  }

  if (leave.currentStage === STAGES.PRINCIPAL) {
    return DECISIONS.PENDING;
  }
  return leave.principalDecision;
}

async function createLeave(req, res, next) {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;

    const leave = await LeaveRequest.create({
      student: req.user._id,
      studentName: req.user.name,
      leaveType,
      fromDate,
      toDate,
      reason,
      onDutyLetter: req.file
        ? {
            originalName: req.file.originalname,
            filePath: `uploads/${req.file.filename}`
          }
        : undefined,
      status: "Pending Faculty Review",
      currentStage: STAGES.FACULTY,
      timeline: [
        {
          label: "Leave Submitted",
          detail: "Application created by student and sent to faculty."
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: "Leave submitted successfully.",
      leave: formatLeave(leave)
    });
  } catch (error) {
    next(error);
  }
}

async function getStudentLeaves(req, res, next) {
  try {
    const leaves = await LeaveRequest.find({ student: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      leaves: leaves.map(formatLeave)
    });
  } catch (error) {
    next(error);
  }
}

async function getReviewRequests(req, res, next) {
  try {
    const { status } = req.query;
    const leaves = await LeaveRequest.find(getReviewFilter(req.user.role))
      .sort({ createdAt: -1 })
      .populate("student", "name email role username");

    const filtered = status
      ? leaves.filter((leave) => getStatusForRole(leave, req.user.role) === status)
      : leaves;

    res.json({
      success: true,
      requests: filtered.map((leave) => ({
        ...formatLeave(leave),
        student: leave.student
      }))
    });
  } catch (error) {
    next(error);
  }
}

async function getLeaveById(req, res, next) {
  try {
    const leave = await LeaveRequest.findById(req.params.id).populate(
      "student",
      "name email role username"
    );

    if (!leave) {
      return res.status(404).json({ success: false, message: "Leave request not found." });
    }

    const isOwner = String(leave.student._id) === String(req.user._id);
    const isReviewer = req.user.role !== ROLES.STUDENT;

    if (!isOwner && !isReviewer) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    res.json({
      success: true,
      request: {
        ...formatLeave(leave),
        student: leave.student
      }
    });
  } catch (error) {
    next(error);
  }
}

async function decideLeave(req, res, next) {
  try {
    const { decision } = req.body;
    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ success: false, message: "Leave request not found." });
    }

    if (![DECISIONS.APPROVED, DECISIONS.REJECTED].includes(decision)) {
      return res.status(400).json({ success: false, message: "Invalid decision." });
    }

    if (req.user.role === ROLES.FACULTY && leave.currentStage !== STAGES.FACULTY) {
      return res.status(400).json({ success: false, message: "Request is not in faculty stage." });
    }

    if (req.user.role === ROLES.HOD && leave.currentStage !== STAGES.HOD) {
      return res.status(400).json({ success: false, message: "Request is not in HOD stage." });
    }

    if (req.user.role === ROLES.PRINCIPAL && leave.currentStage !== STAGES.PRINCIPAL) {
      return res.status(400).json({ success: false, message: "Request is not in principal stage." });
    }

    if (req.user.role === ROLES.FACULTY) {
      leave.facultyDecision = decision;
      if (decision === DECISIONS.APPROVED) {
        leave.status = "Pending HOD Review";
        leave.currentStage = STAGES.HOD;
        leave.timeline.push({
          label: "Approved by Faculty",
          detail: "Faculty reviewed the request and forwarded it to HOD."
        });
      } else {
        leave.status = "Rejected by Faculty";
        leave.currentStage = STAGES.COMPLETED;
        leave.timeline.push({
          label: "Rejected by Faculty",
          detail: "Faculty rejected the request and sent it back to the student."
        });
      }
    }

    if (req.user.role === ROLES.HOD) {
      leave.hodDecision = decision;
      if (decision === DECISIONS.APPROVED) {
        leave.status = "Pending Principal Review";
        leave.currentStage = STAGES.PRINCIPAL;
        leave.timeline.push({
          label: "Approved by HOD",
          detail: "HOD verified the request and forwarded it to principal."
        });
      } else {
        leave.status = "Rejected by HOD";
        leave.currentStage = STAGES.COMPLETED;
        leave.timeline.push({
          label: "Rejected by HOD",
          detail: "HOD rejected the request during departmental review."
        });
      }
    }

    if (req.user.role === ROLES.PRINCIPAL) {
      leave.principalDecision = decision;
      leave.currentStage = STAGES.COMPLETED;
      if (decision === DECISIONS.APPROVED) {
        leave.status = "Final Approved";
        leave.timeline.push({
          label: "Final Approval Done",
          detail: "Principal approved the leave request."
        });
      } else {
        leave.status = "Final Rejected";
        leave.timeline.push({
          label: "Final Reject Done",
          detail: "Principal rejected the leave request."
        });
      }
    }

    await leave.save();

    res.json({
      success: true,
      message: "Leave request updated successfully.",
      request: formatLeave(leave)
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createLeave,
  getStudentLeaves,
  getReviewRequests,
  getLeaveById,
  decideLeave
};
