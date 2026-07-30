import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: true,

  hydrate: async () => {
    console.log("HYDRATE START");
    try {
      const token = await SecureStore.getItemAsync("token");
      const userStr = await SecureStore.getItemAsync("user");
      console.log("HYDRATE GOT VALUES", token, userStr);
      set({
        token: token || null,
        user: userStr ? JSON.parse(userStr) : null,
        isLoading: false,
      });
      console.log("HYDRATE DONE");
    } catch (err) {
      console.log("HYDRATE ERROR", err);
      set({ isLoading: false });
    }
  },

  setAuth: ({ token, user }) => set({ token, user }),

  clearAuth: () => set({ token: null, user: null }),
}));