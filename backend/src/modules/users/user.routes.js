const express = require("express");

const router = express.Router();

const userController = require("./user.controller");

const authenticate = require("../../middleware/auth.middleware");

router.get(
    "/search",
    authenticate,
    userController.searchUsers
);

module.exports = router;