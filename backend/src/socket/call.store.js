const activeCalls = new Map();
const busyUsers = new Set();

function createCall(callerId, receiverId) {

    activeCalls.set(receiverId, callerId);

    busyUsers.add(callerId);
    busyUsers.add(receiverId);

}

function getCaller(receiverId) {

    return activeCalls.get(receiverId);

}

function getReceiver(callerId) {

    for (const [receiverId, storedCaller] of activeCalls.entries()) {

        if (storedCaller === callerId) {

            return receiverId;

        }

    }

    return null;

}

function removeCall(receiverId) {

    const callerId = activeCalls.get(receiverId);

    if (callerId) {

        busyUsers.delete(callerId);

    }

    busyUsers.delete(receiverId);

    activeCalls.delete(receiverId);

}

function isBusy(userId) {

    return busyUsers.has(userId);

}

module.exports = {

    createCall,
    getCaller,
    getReceiver,
    removeCall,
    isBusy

};