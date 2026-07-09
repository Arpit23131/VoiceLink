let localStream = null;

export async function getLocalStream() {

    if (localStream) {

        return localStream;

    }

    localStream = await navigator.mediaDevices.getUserMedia({

        audio: true,
        video: false

    });

    return localStream;

}

export function stopLocalStream() {

    if (!localStream) return;

    localStream.getTracks().forEach(track => track.stop());

    localStream = null;

}