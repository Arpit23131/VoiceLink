import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { useAuthStore } from "../store/authStore";
import { useCallStore } from "../store/callStore";
import { connectSocket, getSocket, disconnectSocket } from "../socket/socket";
import notifee from '@notifee/react-native';

export default function RootLayout() {
  console.log("ROOT LAYOUT RENDERED");
  const { token, isLoading, hydrate } = useAuthStore();
  const setIncomingCall = useCallStore((s) => s.setIncomingCall);
  const setIncomingOffer = useCallStore((s) => s.setIncomingOffer);
  const router = useRouter();

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    if (!token) {
      disconnectSocket();
      return;
    }

    let socketRef: any;

    async function setup() {
      await notifee.requestPermission();
      await connectSocket();
      socketRef = getSocket();

      socketRef.on("incoming-call", ({ caller }: any) => {
        setIncomingCall(caller);
        router.push("/incoming-call");
      });

      socketRef.on("offer", ({ offer }: any) => {
        setIncomingOffer(offer);
      });
    }

    setup();

    return () => {
      socketRef?.off("incoming-call");
      socketRef?.off("offer");
    };
  }, [token]);

  if (isLoading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
      </Stack.Protected>

      <Stack.Protected guard={!!token}>
        <Stack.Screen name="index" />
        <Stack.Screen name="incoming-call" />
        <Stack.Screen name="call" />
      </Stack.Protected>
    </Stack>
  );
}