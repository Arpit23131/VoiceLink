import { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, BackHandler } from "react-native";
import { useRouter } from "expo-router";
import { useCallStore } from "../store/callStore";
import { acceptCall, rejectCall } from "../socket/callSignaling";
import { getSocket } from "../socket/socket";

export default function IncomingCallScreen() {
  const router = useRouter();
  const { peerUsername, peerDisplayName, incomingOffer, reset } = useCallStore();

  useEffect(() => {
    const socket = getSocket();

    const onCancelled = () => {
      reset();
      router.back();
    };
    socket.on("call-cancelled", onCancelled);

    const backHandler = BackHandler.addEventListener("hardwareBackPress", () => true);

    return () => {
      socket.off("call-cancelled", onCancelled);
      backHandler.remove();
    };
  }, []);

  const handleAccept = () => {
    if (!incomingOffer) return; // offer not arrived yet, guard against dead tap
    acceptCall();
    router.replace("/call");
  };

  const handleReject = () => {
    rejectCall();
    reset();
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Incoming Call</Text>
      <Text style={styles.name}>{peerDisplayName}</Text>
      <Text style={styles.username}>@{peerUsername}</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.circleButton, styles.reject]} onPress={handleReject}>
          <Text style={styles.buttonText}>Decline</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.circleButton, styles.accept, !incomingOffer && { opacity: 0.5 }]}
          onPress={handleAccept}
          disabled={!incomingOffer}
        >
          <Text style={styles.buttonText}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#111" },
  label: { color: "#aaa", fontSize: 16, marginBottom: 8 },
  name: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  username: { color: "#888", fontSize: 16, marginBottom: 60 },
  buttonRow: { flexDirection: "row", gap: 40 },
  circleButton: { width: 90, height: 90, borderRadius: 45, justifyContent: "center", alignItems: "center" },
  accept: { backgroundColor: "#22c55e" },
  reject: { backgroundColor: "#ef4444" },
  buttonText: { color: "#fff", fontWeight: "600" },
});