import { create } from "zustand";

export const useCallStore = create((set) => ({
  status: "idle", // idle | calling | ringing | connected
  peerId: null,
  peerUsername: null,
  peerDisplayName: null,
  isCaller: false,
  incomingOffer: null,

  setOutgoingCall: (peer) =>
    set({
      status: "calling",
      peerId: peer.id,
      peerUsername: peer.username,
      peerDisplayName: peer.displayName,
      isCaller: true,
    }),

  setIncomingCall: (caller) =>
    set({
      status: "ringing",
      peerId: caller.id,
      peerUsername: caller.username,
      peerDisplayName: caller.displayName,
      isCaller: false,
    }),

  setIncomingOffer: (offer) => set({ incomingOffer: offer }),

  setConnected: () => set({ status: "connected" }),

  reset: () =>
    set({
      status: "idle",
      peerId: null,
      peerUsername: null,
      peerDisplayName: null,
      isCaller: false,
      incomingOffer: null,
    }),
}));