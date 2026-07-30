import { useRef, useCallback, useState } from "react";
import {
  RTCPeerConnection,
  mediaDevices,
} from "react-native-webrtc";
import InCallManager from 'react-native-incall-manager';
const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

export function usePeerConnection() {
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const [speakerOn, setSpeakerOnState] = useState(false);
  const createPeerConnection = useCallback((onIceCandidate, onRemoteStream) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate) onIceCandidate(event.candidate);
    };

    pc.ontrack = (event) => {
      remoteStreamRef.current = event.streams[0];
      onRemoteStream(event.streams[0]);
    };

    pcRef.current = pc;
    return pc;
  }, []);

  const getLocalStream = useCallback(async () => {
    InCallManager.start({ media: 'audio' }); // keeps audio session alive, sets proximity sensor, etc.
    InCallManager.setForceSpeakerphoneOn(false); // default to earpiece
    const stream = await mediaDevices.getUserMedia({
      audio: true,
      video: false,
    });
    localStreamRef.current = stream;
    return stream;
  }, []);

  const attachLocalTracks = useCallback((pc, stream) => {
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
  }, []);

  const createOffer = useCallback(async (pc) => {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    return offer;
  }, []);

  const createAnswer = useCallback(async (pc, remoteOffer) => {
    await pc.setRemoteDescription(remoteOffer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    return answer;
  }, []);

  const setRemoteAnswer = useCallback(async (pc, answer) => {
    await pc.setRemoteDescription(answer);
  }, []);

  const addIceCandidate = useCallback(async (pc, candidate) => {
    try {
      await pc.addIceCandidate(candidate);
    } catch (err) {
      console.log("ICE candidate error:", err);
    }
  }, []);

  const closeConnection = useCallback(() => {
    InCallManager.stop();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current = null;
    remoteStreamRef.current = null;
  }, []);

  const toggleSpeaker = useCallback(() => {
    const next = !speakerOn;
    InCallManager.setForceSpeakerphoneOn(next);
    setSpeakerOnState(next);
  }, [speakerOn]);

  return {
    createPeerConnection,
    getLocalStream,
    attachLocalTracks,
    createOffer,
    createAnswer,
    setRemoteAnswer,
    addIceCandidate,
    closeConnection,
    pcRef,
    toggleSpeaker,
    speakerOn
  };
}