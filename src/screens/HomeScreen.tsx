import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  SafeAreaView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";

const SAMPLE_NEWS = [
  { id: "1", title: "YSRCP MLA Tatiparthi Chandrasekhar", category: "Politics", date: "Oct 29 2025", status: "draft" },
  { id: "2", title: "YSRCP Leader Ramesh Reddy About AP Fake Liquor", category: "News", date: "Oct 29 2025", status: "draft" },
  { id: "3", title: "CK Babu Son C K Sai Krishna Reddy", category: "News", date: "Oct 29 2025", status: "draft" },
  { id: "4", title: "Minister for Education Adimulaupu Suresh", category: "News", date: "Oct 29 2025", status: "submitted" },
];

const getStatusIcon = (status: string) => {
  switch (status) {
    case "draft":
      return <MaterialIcons name="edit" size={22} color="#FF9F1C" />;
    case "pending":
      return <MaterialIcons name="check" size={22} color="#FFD700" />;
    case "submitted":
      return <MaterialIcons name="check-circle" size={22} color="#4CAF50" />;
    case "approved":
      return <MaterialIcons name="done-all" size={22} color="#2ECC71" />;
    case "disapproved":
      return <MaterialIcons name="close" size={22} color="#F44336" />;
    default:
      return null;
  }
};

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const [searchText, setSearchText] = useState("");

  const isWide = width >= 900;
  const numColumns = isWide ? 2 : 1;

  // Bottom nav sizing: keep it centered and not wider than 760px
  const NAV_HEIGHT = 76;
  const navWidth = Math.min(760, Math.max(320, width - 48)); // min 320, max 760, margin 24 each side

  const data = useMemo(
    () => SAMPLE_NEWS.filter((n) => n.title.toLowerCase().includes(searchText.toLowerCase())),
    [searchText]
  );

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => navigation.navigate("Create", { id: item.id })}
      style={[styles.newsCard, isWide ? styles.newsCardWide : undefined]}
    >
      <View style={styles.newsImagePlaceholder}>
        <MaterialIcons name="image" size={38} color="#cfcfcf" />
      </View>

      <View style={styles.newsContent}>
        <Text style={styles.newsTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.newsFooter}>
          <Text style={styles.newsCategory}>{item.category}</Text>
          <Text style={styles.newsDate}>{item.date}</Text>
          <Text style={styles.newsStatus}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.statusIconContainer}>{getStatusIcon(item.status)}</View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.reporterName}>Rohit Venka Kumar</Text>
            <View style={styles.locationRow}>
              <MaterialIcons name="location-on" size={16} color="#FF9F1C" />
              <Text style={styles.location}>Hyderabad</Text>
            </View>
          </View>

          <TouchableOpacity accessibilityLabel="menu">
            <MaterialIcons name="menu" size={26} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <MaterialIcons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search news..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
            returnKeyType="search"
          />
        </View>

        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: NAV_HEIGHT + 28 }]}
          numColumns={numColumns}
          columnWrapperStyle={isWide ? { justifyContent: "space-between" } : undefined}
          showsVerticalScrollIndicator={false}
        />

        {/* fixed bottom nav - centered and sized according to screen width to remain visible on desktop */}
        <View
          style={[
            styles.bottomNavigation,
            {
              width: navWidth,
              height: NAV_HEIGHT,
              bottom: Platform.OS === "web" ? 20 : 12,
            },
          ]}
          pointerEvents="box-none"
        >
          <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate("Home")}>
            <MaterialIcons name="home" size={26} color="#6C5CE7" />
            <Text style={styles.navLabel}>Home</Text>
          </TouchableOpacity>

          <View style={styles.createWrap}>
            <TouchableOpacity style={styles.createButton} onPress={() => navigation.navigate("Create")}>
              <MaterialIcons name="add" size={34} color="#fff" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate("UtvNews")}>
            <MaterialIcons name="newspaper" size={26} color="#999" />
            <Text style={styles.navLabel}>UTV News</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8F9FA" },
  container: { flex: 1, backgroundColor: "#F8F9FA" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 14 : 8,
    paddingBottom: 12,
    backgroundColor: "#2d2d6b",
  },
  reporterName: { fontSize: 18, fontWeight: "700", color: "#fff", marginBottom: 4 },
  locationRow: { flexDirection: "row", alignItems: "center" },
  location: { color: "#FF9F1C", marginLeft: 6, fontSize: 14, fontWeight: "500" },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#EEE",
  },
  searchInput: { flex: 1, paddingVertical: 10, marginLeft: 8, fontSize: 14 },

  listContent: { paddingHorizontal: 20 },

  newsCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
    elevation: 3,
    alignItems: "center",
  },
  newsCardWide: { width: "48%" },

  newsImagePlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  newsContent: { flex: 1, padding: 12, justifyContent: "space-between" },
  newsTitle: { fontSize: 15, fontWeight: "600", color: "#333", marginBottom: 8 },
  newsFooter: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  newsCategory: { fontSize: 12, color: "#666", marginRight: 8 },
  newsDate: { fontSize: 12, color: "#999", marginRight: 8 },
  newsStatus: { fontSize: 11, color: "#999", fontStyle: "italic" },

  statusIconContainer: { paddingRight: 12, justifyContent: "center", alignItems: "center" },

  bottomNavigation: {
    position: "absolute",
    alignSelf: "center", // ensures centered on wide screens / web
    left: undefined,
    right: undefined,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 18,
    elevation: 20,
    zIndex: 9999,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#EEE",
  },
  navButton: { alignItems: "center", justifyContent: "center", flex: 1 },
  navLabel: { fontSize: 12, color: "#666", marginTop: 4 },

  createWrap: { position: "relative", width: 84, alignItems: "center", justifyContent: "center", marginTop: -28 },
  createButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#6C5CE7",
    justifyContent: "center",
    alignItems: "center",
    elevation: 24,
  },
});

export default HomeScreen;