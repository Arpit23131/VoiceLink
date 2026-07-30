import { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, BackHandler } from "react-native";
import { useRouter } from "expo-router";
import { RTCIceCandidate, RTCSessionDescription } from "react-native-webrtc";
import { useCallStore } from "../store/callStore";
import { usePeerConnection } from "../webrtc/usePeerConnection";
import { getSocket } from "../socket/socket";
import { sendOffer, sendAnswer, sendIceCandidate, endCall } from "../socket/callSignaling";
import { setupNotificationChannel, showOngoingCallNotification, hideOngoingCallNotification } from "../notifications/callNotification";

export default function CallScreen() {
  const router = useRouter();
  const { peerId, peerUsername, peerDisplayName, isCaller, incomingOffer, status, setConnected, reset } =
    useCallStore();

  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  const {
    createPeerConnection,
    getLocalStream,
    attachLocalTracks,
    createOffer,
    createAnswer,
    setRemoteAnswer,
    addIceCandidate,
    closeConnection,
    pcRef,
    speakerOn,
    toggleSpeaker,
  } = usePeerConnection();

  const timerRef = useRef<any>(null);
  const localStreamRef = useRef<any>(null);
  const pendingCandidatesRef = useRef<any[]>([]);

  useEffect(() => {
    const socket = getSocket();
    let isMounted = true;

    async function setup() {
      const pc = createPeerConnection(
        (candidate: any) => sendIceCandidate(peerId, candidate),
        async () => {
          if (!isMounted) return;
          setConnected();
          startTimer();
          try {
            await setupNotificationChannel();
            await showOngoingCallNotification(peerDisplayName || peerUsername);
          } catch (err) {
            console.log("NOTIFICATION ERROR:", err);
          }
        }
      );

      const stream = await getLocalStream();
      localStreamRef.current = stream;
      attachLocalTracks(pc, stream);

      if (isCaller) {
        const offer = await createOffer(pc);
        sendOffer(peerId, offer);
      } else {
        const answer = await createAnswer(pc, new RTCSessionDescription(incomingOffer));
        sendAnswer(peerId, answer);
      }

      pendingCandidatesRef.current.forEach((c) => addIceCandidate(pc, c));
      pendingCandidatesRef.current = [];
    }

    setup();

    const onAnswer = async ({ answer }: any) => {
      if (pcRef.current) {
        await setRemoteAnswer(pcRef.current, new RTCSessionDescription(answer));
      }
    };

    const onIceCandidate = ({ candidate }: any) => {
      const iceCandidate = new RTCIceCandidate(candidate);
      if (pcRef.current) {
        addIceCandidate(pcRef.current, iceCandidate);
      } else {
        pendingCandidatesRef.current.push(iceCandidate);
      }
    };

    const onCallEnded = () => {
      cleanup();
      router.back();
    };

    socket.on("answer", onAnswer);
    socket.on("ice-candidate", onIceCandidate);
    socket.on("call-ended", onCallEnded);

    const backHandler = BackHandler.addEventListener("hardwareBackPress", () => true);

    return () => {
      isMounted = false;
      socket.off("answer", onAnswer);
      socket.off("ice-candidate", onIceCandidate);
      socket.off("call-ended", onCallEnded);
      backHandler.remove();
      clearInterval(timerRef.current);
    };
  }, []);

  const startTimer = () => {
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  };

  const cleanup = () => {
    clearInterval(timerRef.current);
    closeConnection();
    hideOngoingCallNotification();
    reset();
  };

  const handleEndCall = () => {
    endCall(peerId);
    cleanup();
    router.back();
  };

  const toggleMute = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    stream.getAudioTracks().forEach((track: any) => {
      track.enabled = muted;
    });
    setMuted(!muted);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{peerDisplayName || peerUsername}</Text>
      <Text style={styles.status}>{status === "connected" ? formatTime(seconds) : "Connecting..."}</Text>

      <View style={styles.controls}>
        <TouchableOpacity style={[styles.circleButton, muted && styles.muted]} onPress={toggleMute}>
          <Text style={styles.buttonText}>{muted ? "Unmute" : "Mute"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.circleButton, speakerOn && styles.speakerActive]} onPress={toggleSpeaker}>
          <Text style={styles.buttonText}>{speakerOn ? "Speaker On" : "Speaker"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.circleButton, styles.end]} onPress={handleEndCall}>
          <Text style={styles.buttonText}>End</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#111" },
  name: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  status: { color: "#888", fontSize: 16, marginBottom: 60 },
  controls: { flexDirection: "row", gap: 30 },
  circleButton: { width: 80, height: 80, borderRadius: 40, justifyContent: "center", alignItems: "center", backgroundColor: "#333" },
  muted: { backgroundColor: "#f59e0b" },
  end: { backgroundColor: "#ef4444" },
  buttonText: { color: "#fff", fontWeight: "600" },
  speakerActive: { backgroundColor: "#3b82f6" },
});