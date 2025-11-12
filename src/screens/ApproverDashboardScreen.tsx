import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import api from "../services/api";

interface NewsItem {
  _id: string;
  title: string;
  description: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  reporterName?: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}

const ApproverDashboardScreen: React.FC = () => {
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  useEffect(() => {
    fetchPendingNews();
  }, []);

  const fetchPendingNews = async () => {
    try {
      setLoading(true);
      const response = await api.get("/news/pending");
      setNewsList(response.data);
    } catch (error) {
      console.error("Error fetching pending news:", error);
      Alert.alert("Error", "Failed to load pending news.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await api.post(`/news/${id}/approve`);
      Alert.alert("Success", "News approved successfully.");
      fetchPendingNews();
      setSelectedNews(null);
    } catch (error) {
      console.error("Error approving news:", error);
      Alert.alert("Error", "Failed to approve news.");
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.post(`/news/${id}/reject`);
      Alert.alert("Success", "News rejected successfully.");
      fetchPendingNews();
      setSelectedNews(null);
    } catch (error) {
      console.error("Error rejecting news:", error);
      Alert.alert("Error", "Failed to reject news.");
    }
  };

  const renderNewsItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={styles.newsCard}
      onPress={() => setSelectedNews(item)}
    >
      {item.mediaUrl && item.mediaType === "image" ? (
        <Image source={{ uri: item.mediaUrl }} style={styles.newsImage} />
      ) : (
        <View style={[styles.newsImage, styles.videoPlaceholder]}>
          <Text style={{ color: "#888" }}>🎥 Video</Text>
        </View>
      )}
      <View style={styles.newsInfo}>
        <Text style={styles.newsTitle}>{item.title}</Text>
        <Text numberOfLines={2} style={styles.newsDescription}>
          {item.description}
        </Text>
        <Text style={styles.reporterText}>
          Reporter: {item.reporterName || "Unknown"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading pending news...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {selectedNews ? (
        <ScrollView style={styles.detailsContainer}>
          {selectedNews.mediaUrl && selectedNews.mediaType === "image" ? (
            <Image source={{ uri: selectedNews.mediaUrl }} style={styles.detailImage} />
          ) : (
            <View style={[styles.detailImage, styles.videoPlaceholder]}>
              <Text style={{ color: "#888" }}>🎥 Video</Text>
            </View>
          )}
          <Text style={styles.detailTitle}>{selectedNews.title}</Text>
          <Text style={styles.detailDescription}>{selectedNews.description}</Text>
          <Text style={styles.reporterText}>
            Reporter: {selectedNews.reporterName || "Unknown"}
          </Text>
          <Text style={styles.dateText}>
            Submitted on: {new Date(selectedNews.createdAt).toLocaleString()}
          </Text>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, styles.approveButton]}
              onPress={() => handleApprove(selectedNews._id)}
            >
              <Text style={styles.buttonText}>Approve ✅</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.rejectButton]}
              onPress={() => handleReject(selectedNews._id)}
            >
              <Text style={styles.buttonText}>Reject ❌</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.backButton]}
              onPress={() => setSelectedNews(null)}
            >
              <Text style={styles.buttonText}>Back</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={newsList}
          keyExtractor={(item) => item._id}
          renderItem={renderNewsItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No pending news for approval.</Text>
          }
        />
      )}
    </View>
  );
};

export default ApproverDashboardScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa", padding: 10 },
  newsCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  newsImage: { width: 100, height: 100, borderTopLeftRadius: 10 },
  newsInfo: { flex: 1, padding: 10 },
  newsTitle: { fontSize: 16, fontWeight: "bold", color: "#333" },
  newsDescription: { fontSize: 14, color: "#555", marginTop: 4 },
  reporterText: { fontSize: 12, color: "#888", marginTop: 6 },
  videoPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#eaeaea",
  },
  detailsContainer: { padding: 10 },
  detailImage: { width: "100%", height: 250, borderRadius: 10 },
  detailTitle: { fontSize: 22, fontWeight: "bold", marginTop: 10 },
  detailDescription: { fontSize: 16, color: "#444", marginTop: 6 },
  dateText: { fontSize: 12, color: "#777", marginTop: 10 },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  approveButton: { backgroundColor: "#28a745" },
  rejectButton: { backgroundColor: "#dc3545" },
  backButton: { backgroundColor: "#6c757d" },
  buttonText: { color: "#fff", fontWeight: "600" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: {
    textAlign: "center",
    color: "#999",
    fontSize: 16,
    marginTop: 40,
  },
});
