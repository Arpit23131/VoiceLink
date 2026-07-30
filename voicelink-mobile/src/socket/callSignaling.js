import { RTCIceCandidate, RTCSessionDescription } from "react-native-webrtc";
import { getSocket } from "./socket";

export function initCallSignaling({
  callStore,
  pc,
  onIncomingCall,
  onCallAccepted,
  onCallRejected,
  onCallCancelled,
  onCallEnded,
  onCallTimeout,
  onUserBusy,
  onCallFailed,
  onOfferReceived,
  onAnswerReceived,
  onIceCandidateReceived,
}) {
  const socket = getSocket();

  socket.on("incoming-call", ({ caller }) => onIncomingCall(caller));
  socket.on("calling", () => {}); // ack that call-user was received
  socket.on("call-accepted", ({ receiver }) => onCallAccepted(receiver));
  socket.on("call-rejected", ({ receiver }) => onCallRejected(receiver));
  socket.on("call-cancelled", () => onCallCancelled());
  socket.on("call-ended", ({ senderId }) => onCallEnded(senderId));
  socket.on("call-timeout", () => onCallTimeout());
  socket.on("user-busy", ({ message }) => onUserBusy(message));
  socket.on("call-failed", ({ message }) => onCallFailed(message));

  socket.on("offer", ({ offer, caller }) => onOfferReceived(offer, caller));
  socket.on("answer", ({ answer, receiver }) => onAnswerReceived(answer, receiver));
  socket.on("ice-candidate", ({ candidate, senderId }) =>
    onIceCandidateReceived(new RTCIceCandidate(candidate), senderId)
  );
}

export function removeCallSignalingListeners() {
  const socket = getSocket();
  [
    "incoming-call", "calling", "call-accepted", "call-rejected",
    "call-cancelled", "call-ended", "call-timeout", "user-busy",
    "call-failed", "offer", "answer", "ice-candidate",
  ].forEach((event) => socket.off(event));
}

// --- Emitters (mirror exact payload shapes the backend expects) ---

export const callUser = (receiverId) =>
  getSocket().emit("call-user", { receiverId });

export const acceptCall = () => getSocket().emit("accept-call");

export const rejectCall = () => getSocket().emit("reject-call");

export const cancelCall = () => getSocket().emit("cancel-call");

export const endCall = (receiverId) =>
  getSocket().emit("end-call", { receiverId });

export const sendCallTimeout = (receiverId) =>
  getSocket().emit("call-timeout", { receiverId });

export const sendOffer = (receiverId, offer) =>
  getSocket().emit("offer", { receiverId, offer });

export const sendAnswer = (receiverId, answer) =>
  getSocket().emit("answer", { receiverId, answer });

export const sendIceCandidate = (receiverId, candidate) =>
  getSocket().emit("ice-candidate", { receiverId, candidate });