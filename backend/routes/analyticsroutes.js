const express = require("express");
const protect = require("../middleware/authmiddlerware");
const admin = require("../middleware/adminmiddleware");
const { getadminstats, getuserstats } = require("../controller/analyticscontroller");
const router = express.Router();

router.get("/admin/stats", protect, admin, getadminstats);
router.get("/user/stats", protect, getuserstats);

module.exports = router;
