const mongoose = require("mongoose");
const { DECISIONS, STAGES } = require("../utils/constants");

const timelineSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    detail: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const leaveRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    studentName: {
      type: String,
      required: true
    },
    leaveType: {
      type: String,
      required: true,
      trim: true
    },
    fromDate: {
      type: Date,
      required: true
    },
    toDate: {
      type: Date,
      required: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    onDutyLetter: {
      originalName: String,
      filePath: String
    },
    status: {
      type: String,
      required: true
    },
    currentStage: {
      type: String,
      enum: Object.values(STAGES),
      default: STAGES.FACULTY
    },
    facultyDecision: {
      type: String,
      enum: Object.values(DECISIONS),
      default: DECISIONS.PENDING
    },
    hodDecision: {
      type: String,
      enum: Object.values(DECISIONS),
      default: DECISIONS.PENDING
    },
    principalDecision: {
      type: String,
      enum: Object.values(DECISIONS),
      default: DECISIONS.PENDING
    },
    timeline: [timelineSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("LeaveRequest", leaveRequestSchema);
