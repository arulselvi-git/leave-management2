const express = require("express");
const {
  createLeave,
  getStudentLeaves,
  getReviewRequests,
  getLeaveById,
  decideLeave
} = require("../controllers/leaveController");
const { authRequired, authorizeRoles } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(authRequired);

router.post(
  "/",
  authorizeRoles(ROLES.STUDENT),
  upload.single("onDutyLetter"),
  createLeave
);
router.get("/student", authorizeRoles(ROLES.STUDENT), getStudentLeaves);
router.get(
  "/review",
  authorizeRoles(ROLES.FACULTY, ROLES.HOD, ROLES.PRINCIPAL),
  getReviewRequests
);
router.get("/:id", getLeaveById);
router.patch(
  "/:id/decision",
  authorizeRoles(ROLES.FACULTY, ROLES.HOD, ROLES.PRINCIPAL),
  decideLeave
);

module.exports = router;
