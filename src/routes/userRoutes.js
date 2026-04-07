const express = require("express");
const { updateProfile } = require("../controllers/userController");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

router.put("/profile", authRequired, updateProfile);

module.exports = router;
