const userRepository = require("./user.repository");

async function searchUsers(query, currentUserId) {

    return await userRepository.searchUsers(
        query,
        currentUserId
    );

}

async function updateOnlineStatus(userId, status) {

    return await userRepository.updateOnlineStatus(
        userId,
        status
    );

}

async function getUserById(id) {

    return await userRepository.findById(id);

}

module.exports = {
    searchUsers,
    updateOnlineStatus,
    getUserById
};