const express = require("express");
const router = express.Router();
const evController = require("../controllers/evController");

router.get("/", evController.getStations);

module.exports = router;
