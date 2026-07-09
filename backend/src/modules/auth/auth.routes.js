const express = require("express");
const router = express.Router();

const authController = require("./auth.controller");
const authenticate = require("../../middleware/auth.middleware");

router.post("/signup", authController.signup);
router.post("/login", authController.login);

module.exports = router;

router.get(
    "/me",
    authenticate,
    authController.me
);