import { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { searchUsers } from "../api/users.api";
import {
  getConnections,
  getPendingRequests,
  sendConnectionRequest,
  acceptConnectionRequest,
  rejectConnectionRequest,
} from "../api/connections.api";
import { logout } from "../api/auth.api";
import { useAuthStore } from "../store/authStore";
import { useCallStore } from "../store/callStore";
import { callUser } from "../socket/callSignaling";

export default function HomeScreen() {
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();
  const setOutgoingCall = useCallStore((s) => s.setOutgoingCall);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [conns, requests] = await Promise.all([getConnections(), getPendingRequests()]);
      setConnections(conns);
      setPendingRequests(requests);
    } catch (err: any) {
      console.log("Load error:", err.message);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.trim().length < 2) return setSearchResults([]);
    try {
      const results = await searchUsers(text);
      setSearchResults(results);
    } catch (err: any) {
      console.log("Search error:", err.message);
    }
  };

  const handleSendRequest = async (username: string) => {
    try {
      await sendConnectionRequest(username);
      Alert.alert("Sent", `Connection request sent to ${username}`);
      setSearchResults((prev) => prev.filter((u: any) => u.username !== username));
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      await acceptConnectionRequest(requestId);
      loadData();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await rejectConnectionRequest(requestId);
      loadData();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    }
  };

  const handleCall = (connection: any) => {
    setOutgoingCall(connection); // stores id, username, displayName, isCaller: true
    callUser(connection.id);
    router.push("/call");
  };

  const handleLogout = async () => {
    await logout();
    clearAuth();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi, {user?.displayName}</Text>
        <Text style={styles.logout} onPress={handleLogout}>Log out</Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Search users by username"
        autoCapitalize="none"
        value={query}
        onChangeText={handleSearch}
      />

      {searchResults.length > 0 && (
        <View>
          <Text style={styles.sectionTitle}>Search Results</Text>
          <FlatList
            data={searchResults}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item }: any) => (
              <View style={styles.row}>
                <Text>{item.displayName} (@{item.username})</Text>
                <TouchableOpacity onPress={() => handleSendRequest(item.username)}>
                  <Text style={styles.action}>Add</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      )}

      {pendingRequests.length > 0 && (
        <View>
          <Text style={styles.sectionTitle}>Pending Requests</Text>
          <FlatList
            data={pendingRequests}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item }: any) => (
              <View style={styles.row}>
                <Text>{item.sender?.displayName || item.sender?.username || "Unknown user"}</Text>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Text style={styles.action} onPress={() => handleAccept(item.id)}>Accept</Text>
                  <Text style={styles.actionReject} onPress={() => handleReject(item.id)}>Reject</Text>
                </View>
              </View>
            )}
          />
        </View>
      )}

      <Text style={styles.sectionTitle}>Connections</Text>
      <FlatList
        data={connections}
        keyExtractor={(item: any) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }: any) => (
          <TouchableOpacity style={styles.row} onPress={() => handleCall(item)}>
            <Text>{item.displayName} (@{item.username})</Text>
            <Text style={styles.action}>Call</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={{ color: "#999" }}>No connections yet</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 60 },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  greeting: { fontSize: 20, fontWeight: "600" },
  logout: { color: "#ef4444" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginBottom: 12 },
  sectionTitle: { fontWeight: "600", marginTop: 12, marginBottom: 6, color: "#555" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
  action: { color: "#3b82f6", fontWeight: "600" },
  actionReject: { color: "#ef4444", fontWeight: "600" },
});