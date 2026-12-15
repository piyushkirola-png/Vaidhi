const router = require("express").Router();
const controller = require("../controllers/bulk.controller");

router.post("/", controller.createEnquiry);

module.exports = router;