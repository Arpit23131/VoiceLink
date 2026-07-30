import { useEffect, useState, useRef } from "react";
import { getToken } from "../services/auth";
import { connectSocket } from "../socket/socket";
import { getSocket } from "../socket/socket";
import { getMe } from "../services/authService";
import { searchUsers } from "../services/userService";
import {
    getLocalStream,
    stopLocalStream
} from "../webrtc/media";
import {
    createPeerConnection,
    getPeerConnection,
    closePeerConnection,
    setIceCandidateCallback
} from "../webrtc/peer";

import {
    sendConnectionRequest,
    getRequests,
    acceptRequest,
    rejectRequest,
    getConnections
} from "../services/connectionService";

export default function Home() {

    const [me, setMe] = useState(null);

    const [query, setQuery] = useState("");

    const [users, setUsers] = useState([]);

    const [requests, setRequests] = useState([]);

    const [connections, setConnections] = useState([]);

    const [incomingCall, setIncomingCall] = useState(null);

    const [isRinging, setIsRinging] = useState(false);

    const handleCallRejected = (data) => {

        clearTimeout(timeoutRef.current);

        console.log("❌ Call Rejected");
        console.log(data);

        alert(`${data.receiver.displayName} rejected your call`);

        closePeerConnection();

        stopLocalStream();

        setIsInCall(false);

        setCallStatus("");

        setCallUserName("");

        currentCallUser.current = null;

    };
    
    const currentCallUser = useRef(null);

    const remoteAudioRef = useRef(null);

    const [isInCall, setIsInCall] = useState(false);

    const [isMuted, setIsMuted] = useState(false);

    const [callStatus, setCallStatus] = useState("");

    const [callDuration, setCallDuration] = useState(0);

    const [callUserName, setCallUserName] = useState("");

    const timeoutRef = useRef(null);

    async function handleAcceptCall() {

        try {

            const stream = await getLocalStream();

            const peer = createPeerConnection();

            stream.getTracks().forEach((track) => {

                peer.addTrack(track, stream);

            });

            console.log("✅ Tracks Added");

            console.log(peer);

            const socket = getSocket();

            console.log("📤 Sending accept-call");

            setIncomingCall(null);

            socket.emit("accept-call");

            setIsRinging(false);

        }

        catch (error) {

            console.log(error);

        }

    }

    function handleRejectCall() {

        const socket = getSocket();

        socket.emit("reject-call");

        setIncomingCall(null);

        setIsRinging(false);

    }

    async function loadRequests() {

        try {

            const data = await getRequests();

            setRequests(data);

        }

        catch (error) {

            console.log(error);

        }

    }

    async function loadConnections() {

        try {

            const data = await getConnections();

            setConnections(data);

        }

        catch (error) {

            console.log(error);

        }

    }

    async function handleConnect(username) {

        try {

            await sendConnectionRequest(username);

            alert("Connection request sent!");

        }

        catch (error) {

            alert(

                error.response?.data?.message ||

                "Failed to send request"

            );

        }

    }

    async function handleAccept(requestId) {

        try {

            await acceptRequest(requestId);

            alert("Connection Accepted");

            await loadRequests();

            await loadConnections();

        }

        catch (error) {

            console.log(error);

        }

    }

    async function handleReject(requestId) {

        try {

            await rejectRequest(requestId);

            alert("Connection Rejected");

            await loadRequests();

        }

        catch (error) {

            console.log(error);

        }

    }

    function handleCall(receiverId) {

        const socket = getSocket();

        if (!socket) return;

        currentCallUser.current = receiverId;

        const user = connections.find(u => u.id === receiverId);

        if (user) {

            setCallUserName(user.displayName);

        }

        console.log("Stored receiver:", currentCallUser.current);

        setCallStatus("Calling...");

        socket.emit("call-user", {

            receiverId

        });
        timeoutRef.current = setTimeout(() => {

            socket.emit("call-timeout", {
                receiverId
            });

            closePeerConnection();

            stopLocalStream();

            setIncomingCall(null);

            setIsRinging(false);

            setIsInCall(false);

            setCallUserName("");

            currentCallUser.current = null;

            setCallStatus("No Answer");

            // Any other cleanup you already do when a call ends

        }, 30000);

    }

    function handleEndCall() {

        clearTimeout(timeoutRef.current);

        const socket = getSocket();

        if (!socket || !currentCallUser.current) return;

        socket.emit("end-call", {

            receiverId: currentCallUser.current

        });

        closePeerConnection();

        stopLocalStream();

        setIncomingCall(null);

        setIsRinging(false);

        setCallStatus("");

        setIsInCall(false);

        setCallUserName("");

        currentCallUser.current = null;

    }

    function handleToggleMute() {

        const peer = getPeerConnection();

        if (!peer) return;

        const sender = peer
            .getSenders()
            .find(sender => sender.track?.kind === "audio");

        if (!sender) return;

        sender.track.enabled = !sender.track.enabled;

        setIsMuted(!sender.track.enabled);

        console.log(
            sender.track.enabled
                ? "🎤 Mic Unmuted"
                : "🔇 Mic Muted"
        );

    }

    useEffect(() => {

        const token = getToken();

        if (!token) return;

        const socket = connectSocket(token);

        setIceCandidateCallback((candidate) => {

            const socket = getSocket();

            if (!socket) return;

            if (!currentCallUser.current) return;

            console.log("📤 Sending ICE Candidate");

            socket.emit("ice-candidate", {

                receiverId: currentCallUser.current,

                candidate

            });

        });

        const handleIceCandidate = async (data) => {

            try {

                console.log("📥 ICE Candidate Received");

                const peer = getPeerConnection();

                if (!peer) return;

                await peer.addIceCandidate(

                    new RTCIceCandidate(data.candidate)

                );

                console.log("✅ ICE Candidate Added");

            }

            catch (error) {

                console.log(error);

            }

        };

        const handleOnline = (data) => {

            console.log("User Online", data);

            setConnections((previous) =>

                previous.map((user) =>

                    user.id === data.userId

                        ? {

                            ...user,

                            isOnline: true

                        }

                        : user

                )

            );

        };

        const handleOffer = async (data) => {

            try {

                console.log("📥 Offer Received");

                const peer = createPeerConnection();

                peer.ontrack = (event) => {

                    console.log("🔊 Playing Remote Audio");

                    if (remoteAudioRef.current) {

                        remoteAudioRef.current.srcObject = event.streams[0];

                    }

                };

                await peer.setRemoteDescription(

                    new RTCSessionDescription(data.offer)

                );

                console.log("✅ Remote Description Set");

                const answer = await peer.createAnswer();

                await peer.setLocalDescription(answer);

                setIsInCall(true);

                setCallStatus("Connected");

                console.log("📤 Answer Created");

                const socket = getSocket();

                socket.emit("answer", {

                    receiverId: data.caller.id,

                    answer

                });

            }

            catch (error) {

                console.log(error);

            }

        };

        const handleCallAccepted = async (data) => {

            clearTimeout(timeoutRef.current);

                try {

                    console.log("✅ Call Accepted");
                    console.log(data);

                    console.log("Current Call User:", currentCallUser.current);

                    const peer = createPeerConnection();

                    peer.ontrack = (event) => {

                        console.log("🔊 Playing Remote Audio");

                        if (remoteAudioRef.current) {

                            remoteAudioRef.current.srcObject = event.streams[0];

                        }

                    };

                    const stream = await getLocalStream();

                    stream.getTracks().forEach(track => {

                        peer.addTrack(track, stream);

                    });

                    const offer = await peer.createOffer();

                    await peer.setLocalDescription(offer);

                    console.log("📤 Offer Created");

                    const socket = getSocket();

                    socket.emit("offer", {

                        receiverId: currentCallUser.current,

                        offer

                    });

                }

                catch (error) {

                    console.error("handleCallAccepted failed:", error);

                }

            };

        const handleAnswer = async (data) => {

            try {

                console.log("📥 Answer Received");

                const peer = createPeerConnection();

                await peer.setRemoteDescription(

                    new RTCSessionDescription(data.answer)

                );

                console.log("✅ Call Connected");
                setIsInCall(true);
                setCallStatus("Connected");

            }

            catch (error) {

                console.log(error);

            }

        };

        const handleOffline = (data) => {

            console.log("User Offline", data);

            setConnections((previous) =>

                previous.map((user) =>

                    user.id === data.userId

                        ? {

                            ...user,

                            isOnline: false

                        }

                        : user

                )

            );

        };

        const handleIncomingCall = (data) => {

            console.log("Incoming Call");

            console.log(data);

            setIncomingCall(data);

            setCallUserName(data.caller.displayName);

            setCallStatus("Incoming Call");

            currentCallUser.current = data.caller.id;

            setIsRinging(true);

        };

        const handleCallEnded = (data) => {

            console.log("📞 Call Ended Event Received");

            console.log(data);

            closePeerConnection();

            stopLocalStream();

            setIncomingCall(null);

            setIsRinging(false);

            setCallStatus("");

            setIsInCall(false);

            setCallUserName("");

            currentCallUser.current = null;

        };

        const handleCallCancelled = () => {

            alert("Call Cancelled Event Received");

            console.log("📞 Call Cancelled");

            setIncomingCall(null);

            setIsRinging(false);

            setCallStatus("");

            setCallUserName("");

            currentCallUser.current = null;

        };

        const handleCallTimeout = () => {

            clearTimeout(timeoutRef.current);

            console.log("⏰ Call Timed Out");

            setIncomingCall(null);

            setIsRinging(false);

            setCallStatus("");

            setCallUserName("");

            currentCallUser.current = null;

        };

        const handleUserBusy = (data) => {

            clearTimeout(timeoutRef.current);

            alert(data.message);

            closePeerConnection();

            stopLocalStream();

            setIncomingCall(null);

            setIsRinging(false);

            setIsInCall(false);

            setCallStatus("");

            setCallUserName("");

            currentCallUser.current = null;

        };

        socket.on("user-online", handleOnline);

        socket.on("user-offline", handleOffline);

        socket.on("incoming-call", handleIncomingCall);

        socket.on("call-rejected", handleCallRejected);

        socket.on("call-accepted", handleCallAccepted);

        socket.on("offer", handleOffer);

        socket.on("answer", handleAnswer);

        socket.on("ice-candidate", handleIceCandidate);

        socket.on("call-ended", handleCallEnded);

        socket.on("call-cancelled", handleCallCancelled);

        socket.on("call-timeout", handleCallTimeout);

        socket.on("user-busy", handleUserBusy);

        async function loadUser() {

            try {

                const response = await getMe();

                setMe(response.data);

                await loadRequests();

                await loadConnections();

            }

            catch (error) {

                console.log(error);

            }

        }

        loadUser();

        return () => {

            clearTimeout(timeoutRef.current);

            socket.off("user-online", handleOnline);

            socket.off("user-offline", handleOffline);

            socket.off("incoming-call", handleIncomingCall);

            socket.off("call-rejected", handleCallRejected);

            socket.off("call-accepted", handleCallAccepted);

            socket.off("offer", handleOffer);
        
            socket.off("answer", handleAnswer);

            socket.off("ice-candidate", handleIceCandidate);

            socket.off("call-ended", handleCallEnded);

            socket.off("call-cancelled", handleCallCancelled);

            socket.off("call-timeout", handleCallTimeout);

            socket.off("user-busy", handleUserBusy);
        };

    }, []);

    useEffect(() => {

        if (query.trim() === "") {

            setUsers([]);

            return;

        }

        const timeout = setTimeout(async () => {

            try {

                const results = await searchUsers(query);

                setUsers(results);

            }

            catch (error) {

                console.log(error);

            }

        }, 400);

        return () => clearTimeout(timeout);

    }, [query]);

    useEffect(() => {

        let timer;

        if (isInCall) {

            timer = setInterval(() => {

                setCallDuration(previous => previous + 1);

            }, 1000);

        }

        else {

            setCallDuration(0);

        }

        return () => clearInterval(timer);

    }, [isInCall]);

    function formatTime(seconds) {

        const mins = Math.floor(seconds / 60);

        const secs = seconds % 60;

        return `${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;

    }

    return (

        <div className="min-h-screen bg-zinc-950 text-white">

            <header className="border-b border-zinc-800 p-5 flex justify-between">

                <h1 className="text-2xl font-bold">

                    VoiceLink

                </h1>

                <div className="font-semibold">

                    {me ? me.displayName : "Loading..."}

                </div>

            </header>

            <div className="grid grid-cols-3 gap-6 p-6">

                {/* SEARCH */}

                <div className="bg-zinc-900 rounded-xl p-5">

                    <h2 className="font-bold mb-4">

                        Search Users

                    </h2>

                    <input

                        className="w-full p-3 rounded-lg bg-zinc-800 outline-none"

                        placeholder="Search users..."

                        value={query}

                        onChange={(e) => setQuery(e.target.value)}

                    />

                    <div className="mt-4 space-y-2">

                        {

                            users.map((user) => (

                                <div

                                    key={user.id}

                                    className="bg-zinc-800 rounded-lg p-3 flex justify-between items-center"

                                >

                                    <div>

                                        <div className="font-semibold">

                                            {user.displayName}

                                        </div>

                                        <div className="text-sm text-zinc-400">

                                            @{user.username}

                                        </div>

                                    </div>

                                    <button

                                        onClick={() => handleConnect(user.username)}

                                        className="bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded-lg"

                                    >

                                        Connect

                                    </button>

                                </div>

                            ))

                        }

                    </div>

                </div>

                {/* CONNECTIONS */}

                <div className="bg-zinc-900 rounded-xl p-5">

                    <h2 className="font-bold mb-4">

                        Connections

                    </h2>

                    <div className="space-y-3">

                        {

                            connections.length === 0 ?

                            (

                                <p className="text-zinc-500">

                                    No Connections

                                </p>

                            )

                            :

                            connections.map((user) => (

                                <div

                                    key={user.id}

                                    className="bg-zinc-800 rounded-lg p-3 flex justify-between items-center"

                                >

                                    <div>

                                        <div className="font-semibold">

                                            {user.displayName}

                                        </div>

                                        <div className="text-sm text-zinc-400">

                                            @{user.username}

                                        </div>

                                    </div>

                                    <div className="flex items-center gap-3">

                                        <div

                                            className={`w-3 h-3 rounded-full ${
                                                user.isOnline
                                                    ? "bg-green-500"
                                                    : "bg-gray-500"
                                            }`}

                                        />

                                        <button

                                            disabled={!user.isOnline}

                                            onClick={() => handleCall(user.id)}

                                            className={`

                                                px-3
                                                py-1
                                                rounded-lg

                                                ${
                                                    user.isOnline
                                                        ? "bg-indigo-600 hover:bg-indigo-700"
                                                        : "bg-zinc-700 cursor-not-allowed"
                                                }

                                            `}

                                        >

                                            📞

                                        </button>

                                    </div>

                                </div>

                            ))

                        }

                    </div>

                </div>

                {/* REQUESTS */}

                <div className="bg-zinc-900 rounded-xl p-5">

                    <h2 className="font-bold mb-4">

                        Requests

                    </h2>

                    <div className="space-y-3">

                        {

                            requests.length === 0 ?

                            (

                                <p className="text-zinc-500">

                                    No pending requests

                                </p>

                            )

                            :

                            requests.map((request) => (

                                <div

                                    key={request.id}

                                    className="bg-zinc-800 rounded-lg p-3"

                                >

                                    <div className="font-semibold">

                                        {request.sender.displayName}

                                    </div>

                                    <div className="text-sm text-zinc-400">

                                        @{request.sender.username}

                                    </div>

                                    <div className="flex gap-2 mt-3">

                                        <button

                                            onClick={() => handleAccept(request.id)}

                                            className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded"

                                        >

                                            Accept

                                        </button>

                                        <button

                                            onClick={() => handleReject(request.id)}

                                            className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded"

                                        >

                                            Reject

                                        </button>

                                    </div>

                                </div>

                            ))

                        }

                    </div>

                </div>

            </div>
            {
                isRinging && incomingCall && (

                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">

                        <div className="bg-zinc-900 p-8 rounded-xl w-96">

                            <h2 className="text-2xl font-bold mb-3">

                                📞 Incoming Call

                            </h2>

                            <p className="mb-6">

                                {incomingCall.caller.displayName} is calling...

                            </p>

                            <div className="flex gap-4">

                                <button

                                    onClick={handleAcceptCall}

                                    className="flex-1 bg-green-600 py-3 rounded"

                                >

                                    Accept

                                </button>

                                <button

                                    onClick={handleRejectCall}

                                    className="flex-1 bg-red-600 py-3 rounded"

                                >

                                    Reject

                                </button>

                            </div>

                        </div>

                    </div>

                )
            }
            {
                (isInCall || callStatus === "Calling..." ||
                    callStatus === "No Answer") && (

                    <div
                        className="
                            fixed
                            inset-0
                            bg-zinc-950
                            z-40
                            flex
                            flex-col
                            items-center
                            justify-center
                            text-white
                        "
                    >

                        <div className="text-6xl mb-8">
                            🎙️
                        </div>

                        <h1 className="text-4xl font-bold">


                            {callUserName}

                        </h1>

                        <p className="text-zinc-400 mt-3 text-xl">

                            {callStatus}

                        </p>

                        <div className="mt-4 text-3xl font-mono">

                            {

                                isInCall

                                    ?

                                    formatTime(callDuration)

                                    :

                                    ""

                            }

                        </div>

                    </div>

                )
            }
            {
                (isInCall || callStatus === "Calling..." ||
                    callStatus === "No Answer") && (

                    <div
                        className="
                            fixed
                            bottom-6
                            left-1/2
                            -translate-x-1/2
                            w-[90%]
                            max-w-sm
                            flex
                            gap-3
                            z-[60]
                        "
                    >

                        {
                            isInCall && (

                                <button
                                    onClick={handleToggleMute}
                                    className={`
                                        flex-1
                                        h-14
                                        rounded-full
                                        font-semibold
                                        flex
                                        items-center
                                        justify-center
                                        gap-2
                                        transition
                                        ${
                                            isMuted
                                                ? "bg-yellow-500 hover:bg-yellow-600"
                                                : "bg-zinc-700 hover:bg-zinc-600"
                                        }
                                    `}
                                >
                                    {isMuted ? "🎤 Unmute" : "🔇 Mute"}
                                </button>

                            )
                        }

                        <button
                            onClick={() => {

                                if (isInCall) {

                                    handleEndCall();

                                }

                                else {

                                    clearTimeout(timeoutRef.current);

                                    const socket = getSocket();

                                    socket.emit("cancel-call");

                                    setCallStatus("");

                                    setCallUserName("");

                                    currentCallUser.current = null;

                                }

                            }}
                            className="
                                flex-1
                                h-14
                                rounded-full
                                bg-red-600
                                hover:bg-red-700
                                font-semibold
                                flex
                                items-center
                                justify-center
                                gap-2
                                transition
                            "
                        >

                            {isInCall ? "📞 End Call" : "❌ Cancel"}

                        </button>

                    </div>

                )
            }
            <audio

                ref={remoteAudioRef}

                autoPlay

            />

        </div>

    );

}