const z = require("zod");

const sendRequestSchema = z.object({

    username: z.string().min(3).max(20)

});

const acceptRequestSchema = z.object({

    requestId: z.string().uuid()

});

module.exports = {

    sendRequestSchema,
    acceptRequestSchema

};