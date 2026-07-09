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

                urls: "stun:stun.l.google.com:19302"

            }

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