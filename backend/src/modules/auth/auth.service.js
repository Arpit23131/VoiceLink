const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userRepository = require("../users/user.repository");

async function signup(userData) {

    const existingUser = await userRepository.findByUsername(
        userData.username
    );

    if (existingUser) {
        throw new Error("Username already exists");
    }

    const hashedPassword = await bcrypt.hash(
        userData.password,
        10
    );

    const user = await userRepository.createUser({
        username: userData.username,
        displayName: userData.displayName,
        passwordHash: hashedPassword,
    });

    return user;
}

async function login(userData) {

    const user = await userRepository.findByUsername(userData.username);

    if (!user) {
        throw new Error("Invalid username or password");
    }

    const passwordMatched = await bcrypt.compare(
        userData.password,
        user.passwordHash
    );

    if (!passwordMatched) {
        throw new Error("Invalid username or password");
    }

    const token = jwt.sign(
        {
            id: user.id,
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            displayName: user.displayName
        }
    };
}

module.exports = {
    signup,
    login
};