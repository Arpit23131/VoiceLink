const express = require("express");

const router = express.Router();

const controller = require("./connection.controller");

const authenticate = require("../../middleware/auth.middleware");

router.post(

    "/request",

    authenticate,

    controller.sendRequest

);

router.get(

    "/requests",

    authenticate,

    controller.getPendingRequests
);

router.post(

    "/accept",

    authenticate,

    controller.acceptRequest

);

router.get(

    "/",

    authenticate,

    controller.getConnections

);

router.post(

    "/reject",

    authenticate,

    controller.rejectRequest

);

module.exports = router;