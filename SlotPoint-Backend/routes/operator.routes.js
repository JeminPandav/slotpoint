const express = require("express");
const router = express.Router();
const operatorController = require("../controllers/operatorController");

router.get("/dashboard", operatorController.getOperatorStats);

module.exports = router;

