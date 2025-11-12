import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api"; // placeholder for backend integration

interface DraftNews {
  id: string;
  title: string;
  description: string;
  mediaUri?: string;
  mediaType?: "image" | "video";
  status: "draft" | "submitted";
}

export default function MyDraftsScreen() {
  const navigation = useNavigation<any>();
  const [drafts, setDrafts] = useState<DraftNews[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all saved drafts
  useEffect(() => {
    const loadDrafts = async () => {
      try {
        const stored = await AsyncStorage.getItem("drafts");
        if (stored) {
          setDrafts(JSON.parse(stored));
        }
      } catch (err) {
        console.error("Error loading drafts", err);
      } finally {
        setLoading(false);
      }
    };
    loadDrafts();
  }, []);

  const saveDraftsToStorage = async (updated: DraftNews[]) => {
    setDrafts(updated);
    await AsyncStorage.setItem("drafts", JSON.stringify(updated));
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete Draft", "Are you sure you want to delete this draft?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updated = drafts.filter((d) => d.id !== id);
          await saveDraftsToStorage(updated);
        },
      },
    ]);
  };

  const handleEdit = (draft: DraftNews) => {
    navigation.navigate("CreateNews", { draft });
  };

  const handleSubmit = async (draft: DraftNews) => {
    try {
      // Replace with real API endpoint
      await api.post("/news/submit", draft);
      Alert.alert("✅ Submitted", "Your news has been sent for approval!");
      const updated = drafts.filter((d) => d.id !== draft.id);
      await saveDraftsToStorage(updated);
    } catch (error) {
      console.error(error);
      Alert.alert("❌ Error", "Failed to submit. Please try again.");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading drafts...</Text>
      </View>
    );
  }

  if (drafts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 16, color: "#555" }}>No drafts yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📰 My Drafts</Text>

      <FlatList
        data={drafts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title || "Untitled Draft"}</Text>
            <Text style={styles.desc} numberOfLines={2}>
              {item.description || "No description yet."}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <Ionicons name="create-outline" size={22} color="#4CAF50" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleSubmit(item)}>
                <Ionicons name="send-outline" size={22} color="#2196F3" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Ionicons name="trash-outline" size={22} color="#E53935" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    paddingHorizontal: 15,
    paddingTop: 20,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#222",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  desc: {
    fontSize: 14,
    color: "#555",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
