let peerConnection = null;

let iceCandidateCallback = null;

export function setIceCandidateCallback(callback) {

    iceCandidateCallback = callback;

}

export function createPeerConnection() {

    if (peerConnection) {

        return peerConnection;

    }

    peerConnection = new RTCPeerConnection({

        iceServers: [

            {
                urls: "stun:stun.relay.metered.ca:80",
            },
            {
                urls: "turn:global.relay.metered.ca:80",
                username: "322aa553f7ce503f6ef99691",
                credential: "eiyFP1A7NVFoVD71",
            },
            {
                urls: "turn:global.relay.metered.ca:80?transport=tcp",
                username: "322aa553f7ce503f6ef99691",
                credential: "eiyFP1A7NVFoVD71",
            },
            {
                urls: "turn:global.relay.metered.ca:443",
                username: "322aa553f7ce503f6ef99691",
                credential: "eiyFP1A7NVFoVD71",
            },
            {
                urls: "turns:global.relay.metered.ca:443?transport=tcp",
                username: "322aa553f7ce503f6ef99691",
                credential: "eiyFP1A7NVFoVD71",
            },

        ]

    });

    peerConnection.onconnectionstatechange = () => {

        console.log(
            "Connection State:",
            peerConnection.connectionState
        );

    };

    peerConnection.oniceconnectionstatechange = () => {

        console.log(
            "ICE State:",
            peerConnection.iceConnectionState
        );

    };

    peerConnection.onicecandidate = (event) => {

        if (!event.candidate) return;

        console.log("🧊 ICE Candidate Generated");

        console.log(event.candidate);

        if (iceCandidateCallback) {

            iceCandidateCallback(event.candidate);

        }

    };

    // peerConnection.ontrack = (event) => {

    //     console.log("🔊 Remote Stream Received");

    //     console.log(event.streams[0]);

    // };

    return peerConnection;

}

export function getPeerConnection() {

    return peerConnection;

}

export function closePeerConnection() {

    if (peerConnection) {

        peerConnection.close();

        peerConnection = null;

    }

}