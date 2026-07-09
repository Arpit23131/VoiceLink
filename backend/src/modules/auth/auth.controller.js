const authService = require("./auth.service");
const userService = require("../users/user.service");
const { signupSchema, loginSchema } = require("./auth.validation");

async function signup(req, res) {

    try {

        const validatedData = signupSchema.parse(req.body);

        await authService.signup(validatedData);

        return res.status(201).json({
            message: "Account created successfully",
        });

    } catch (error) {

        return res.status(400).json({
            message: error.message,
        });

    }

}

async function login(req, res) {

    try {

        const validatedData = loginSchema.parse(req.body);

        const result = await authService.login(validatedData);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error) {

        return res.status(400).json({
            success: false,
            message: error.message
        });

    }

}
async function me(req, res) {

    try {

        const user = await userService.getUserById(req.user.id);

        return res.status(200).json({

            success: true,

            data: user

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

}

module.exports = {
    signup,
    login,
    me
};