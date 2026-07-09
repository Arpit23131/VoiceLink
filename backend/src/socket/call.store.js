const activeCalls = new Map();

function createCall(callerId, receiverId) {

    activeCalls.set(receiverId, callerId);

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

    activeCalls.delete(receiverId);

}

module.exports = {

    createCall,
    getCaller,
    getReceiver,
    removeCall

};