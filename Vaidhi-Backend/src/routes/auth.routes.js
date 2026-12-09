const router = require("express").Router();
const controller = require("../controllers/auth.controller");
const { requireAuth, optionalAuth } = require("../middleware/auth.middleware");

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/logout", controller.logout);
router.get("/session", optionalAuth, controller.session);
router.get("/profile", requireAuth, controller.getProfile);
router.patch("/profile", requireAuth, controller.updateProfile);

module.exports = router;
