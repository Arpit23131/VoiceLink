const connectionService = require("./connection.service");

const {
    sendRequestSchema,
    acceptRequestSchema
} = require("./connection.validation");

async function sendRequest(req, res) {

    try {

        const data = sendRequestSchema.parse(req.body);

        await connectionService.sendRequest(

            req.user.id,

            data.username

        );

        return res.status(201).json({

            success: true,

            message: "Connection request sent"

        });

    }

    catch (error) {

        return res.status(400).json({

            success: false,

            message: error.message

        });

    }

}

async function getPendingRequests(req, res) {

    try {

        const requests = await connectionService.getPendingRequests(

            req.user.id

        );

        return res.json({

            success: true,

            data: requests

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

}

async function acceptRequest(req, res) {

    try {

        const data = acceptRequestSchema.parse(req.body);

        await connectionService.acceptRequest(

            data.requestId,

            req.user.id

        );

        return res.json({

            success: true,

            message: "Connection accepted"

        });

    }

    catch (error) {

        return res.status(400).json({

            success: false,

            message: error.message

        });

    }

}
async function getConnections(req, res) {

    try {

        const users =
            await connectionService.getConnections(req.user.id);

        return res.json({

            success: true,

            data: users

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

}

async function rejectRequest(req, res) {

    try {

        await connectionService.rejectRequest(
            req.body.requestId,
            req.user.id
        );

        return res.json({

            success: true,
            message: "Connection rejected"

        });

    }

    catch (error) {

        return res.status(400).json({

            success: false,
            message: error.message

        });

    }

}

module.exports = {

    sendRequest,
    getPendingRequests,
    acceptRequest,
    getConnections,
    rejectRequest

};