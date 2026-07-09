const { z } = require("zod");

const signupSchema = z.object({
    username: z
        .string()
        .min(3)
        .max(20)
        .regex(/^[a-z0-9_.]+$/),

    displayName: z
        .string()
        .min(2)
        .max(40),

    password: z
        .string()
        .min(8),
});

const loginSchema = z.object({
    username: z.string(),
    password: z.string()
});

module.exports = {
    signupSchema,
    loginSchema
};