const express = require("express");
const {
  getStudentDashboard,
  getFacultyDashboard,
  getHodDashboard,
  getPrincipalDashboard
} = require("../controllers/dashboardController");
const { authRequired, authorizeRoles } = require("../middleware/auth");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(authRequired);

router.get("/student", authorizeRoles(ROLES.STUDENT), getStudentDashboard);
router.get("/faculty", authorizeRoles(ROLES.FACULTY), getFacultyDashboard);
router.get("/hod", authorizeRoles(ROLES.HOD), getHodDashboard);
router.get("/principal", authorizeRoles(ROLES.PRINCIPAL), getPrincipalDashboard);

module.exports = router;
