import React, { useState, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
  Modal,
  FlatList,
  Animated,
  Easing,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";

const CreateNewsScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("News");
  const [description, setDescription] = useState("");
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  const [mediaFiles, setMediaFiles] = useState<Array<{ uri: string; name?: string; type?: "image" | "video" }>>([]);
  const [audioFile, setAudioFile] = useState<{ uri: string; name?: string } | null>(null);

  const [aiTitleUsed, setAiTitleUsed] = useState(false);
  const [aiDescriptionUsed, setAiDescriptionUsed] = useState(false);

  // animation state
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [feedbackType, setFeedbackType] = useState<"draft" | "submit">("draft");
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const CATEGORY_OPTIONS = ["News", "Sports", "Politics", "Business", "Technology"];

  const pickMedia = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access media library is required");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled) {
        const asset = result.assets[0];

        let mediaType: "image" | "video" = "image";
        if (asset.mimeType) {
          mediaType = asset.mimeType.startsWith("video") ? "video" : "image";
        } else if (asset.uri) {
          const ext = asset.uri.split(".").pop()?.toLowerCase();
          mediaType = ["mp4", "mov", "avi", "mkv", "webm", "flv", "wmv"].includes(ext || "") ? "video" : "image";
        }

        setMediaFiles((prev) => [
          ...prev,
          {
            uri: asset.uri,
            name: asset.fileName || `media.${mediaType}`,
            type: mediaType,
          },
        ]);
      }
    } catch (err) {
      console.warn("pickMedia error", err);
      alert("Error picking media");
    }
  };

  const pickAudio = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        type: "audio/*",
      });
      if (res.type === "success") {
        setAudioFile({ uri: res.uri, name: res.name });
        setAiDescriptionUsed(true);
      }
    } catch (err) {
      console.warn("pickAudio error", err);
      alert("Error picking audio");
    }
  };

  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const showFeedbackAnimation = (type: "draft" | "submit") => {
    setFeedbackType(type);
    setFeedbackModalVisible(true);
    scaleAnim.setValue(0);
    opacityAnim.setValue(0);

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 0,
            duration: 400,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setFeedbackModalVisible(false);
          if (type === "submit") {
            navigation.goBack();
          }
        });
      }, 2000);
    });
  };

  const handleSaveDraft = () => {
    console.log("Save draft", { title, category, description, mediaFiles, audioFile, aiTitleUsed, aiDescriptionUsed });
    showFeedbackAnimation("draft");
  };

  const handleSubmit = () => {
    console.log("Submit", { title, category, description, mediaFiles, audioFile, aiTitleUsed, aiDescriptionUsed });
    showFeedbackAnimation("submit");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Create News</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Upload media</Text>
        <TouchableOpacity style={styles.uploadBox} onPress={pickMedia} accessibilityLabel="Upload media">
          <MaterialIcons name="cloud-upload" size={28} color="#666" />
          <Text style={styles.uploadText}>Upload media</Text>
        </TouchableOpacity>

        {mediaFiles.length > 0 && (
          <View style={styles.mediaRow}>
            {mediaFiles.map((m, i) => (
              <View key={i} style={styles.mediaItem}>
                {m.type === "image" ? (
                  <Image source={{ uri: m.uri }} style={styles.mediaThumb} />
                ) : (
                  <View style={[styles.mediaThumb, styles.videoPlaceholder]}>
                    <MaterialIcons name="videocam" size={40} color="#fff" />
                  </View>
                )}
                <TouchableOpacity style={styles.removeMediaBtn} onPress={() => removeMedia(i)}>
                  <MaterialIcons name="close" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.label}>Title</Text>
        <View style={styles.row}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Enter title"
            style={[styles.input, { flex: 1 }]}
          />
          <TouchableOpacity
            onPress={() => setAiTitleUsed((s) => !s)}
            style={styles.aiTouch}
            accessibilityLabel="Use AI to polish title"
          >
            <Text style={[styles.spark, aiTitleUsed ? styles.sparkActive : styles.sparkInactive]}>✨</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Description</Text>
        <View style={styles.row}>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Type the description or upload audio"
            style={[styles.input, styles.textArea, { flex: 1 }]}
            multiline
          />
          <TouchableOpacity
            onPress={() => setAiDescriptionUsed((s) => !s)}
            style={styles.aiTouch}
            accessibilityLabel="Use AI to polish description"
          >
            <Text style={[styles.spark, aiDescriptionUsed ? styles.sparkActive : styles.sparkInactive]}>✨</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>You can upload an audio file instead of typing. Audio will be converted to text by the AI service later.</Text>

        <TouchableOpacity style={styles.audioUpload} onPress={pickAudio}>
          <MaterialIcons name="mic" size={20} color="#fff" />
          <Text style={styles.audioText}>{audioFile ? audioFile.name : "Upload audio (optional)"}</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          style={styles.pickerButton}
          onPress={() => setCategoryModalVisible(true)}
          accessibilityLabel="Select category"
        >
          <Text style={styles.pickerLabel}>{category || "News"}</Text>
          <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
        </TouchableOpacity>

        <Modal visible={categoryModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select category</Text>
              <FlatList
                data={CATEGORY_OPTIONS}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => {
                      setCategory(item);
                      setCategoryModalVisible(false);
                    }}
                  >
                    <Text style={styles.modalItemText}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity style={styles.modalClose} onPress={() => setCategoryModalVisible(false)}>
                <Text style={styles.modalCloseText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.actions}>
          <TouchableOpacity style={[styles.button, styles.draftBtn]} onPress={handleSaveDraft}>
            <Text style={styles.buttonText}>Save as Draft</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button, styles.submitBtn]} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* feedback animation modal */}
      <Modal visible={feedbackModalVisible} transparent animationType="none">
        <View style={styles.feedbackOverlay} pointerEvents="box-none">
          <Animated.View
            style={[
              styles.feedbackBox,
              {
                transform: [
                  {
                    scale: scaleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.5, 1],
                    }),
                  },
                ],
                opacity: opacityAnim,
              },
            ]}
          >
            <MaterialIcons
              name={feedbackType === "draft" ? "save" : "send"}
              size={56}
              color={feedbackType === "draft" ? "#FF9F1C" : "#2ECC71"}
            />
            <Text style={styles.feedbackText}>
              {feedbackType === "draft" ? "Saved as Draft" : "Sent for Submission"}
            </Text>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default CreateNewsScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  backBtn: { padding: 6, marginRight: 8 },
  topTitle: { fontSize: 18, fontWeight: "600", color: "#222" },

  container: { padding: 16, paddingBottom: 100 }, // increased bottom padding

  label: { fontSize: 13, color: "#444", marginTop: 12, marginBottom: 8 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E6E6E6",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "android" ? 8 : 10,
    fontSize: 14,
  },
  textArea: { height: 120, textAlignVertical: "top" },

  uploadBox: {
    borderWidth: 1,
    borderColor: "#E6E6E6",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  uploadText: { marginLeft: 8, color: "#444", fontWeight: "500" },
  mediaRow: { flexDirection: "row", marginTop: 12, flexWrap: "wrap", gap: 12 },
  mediaItem: { width: 96, height: 96, position: "relative" },
  mediaThumb: { width: 96, height: 96, borderRadius: 8, backgroundColor: "#f2f2f2" },
  videoPlaceholder: { justifyContent: "center", alignItems: "center", backgroundColor: "#3a3a3a" },
  removeMediaBtn: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#F44336",
    borderRadius: 12,
    padding: 4,
    elevation: 6,
  },

  row: { flexDirection: "row", alignItems: "flex-start" },
  aiTouch: { padding: 8, marginLeft: 6, justifyContent: "center" },
  spark: { fontSize: 18, lineHeight: 18 },
  sparkActive: { color: "#6C5CE7" },
  sparkInactive: { color: "#bbb" },

  hint: { fontSize: 12, color: "#666", marginTop: 8 },

  audioUpload: {
    marginTop: 10,
    backgroundColor: "#6C5CE7",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  audioText: { color: "#fff", marginLeft: 8 },

  pickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E6E6E6",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "android" ? 8 : 10,
    backgroundColor: "#fff",
  },
  pickerLabel: { fontSize: 14, color: "#333" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "86%",
    maxHeight: "70%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    elevation: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  modalItem: { paddingVertical: 12, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  modalItemText: { fontSize: 14, color: "#333" },
  modalClose: { marginTop: 8, alignItems: "center", paddingVertical: 10 },
  modalCloseText: { color: "#6C5CE7", fontWeight: "600" },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  draftBtn: { backgroundColor: "#FF9F1C" },
  submitBtn: { backgroundColor: "#2ECC71" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 14 },

  feedbackOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.15)",
    pointerEvents: "none",
  },
  feedbackBox: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingVertical: 28,
    paddingHorizontal: 32,
    borderRadius: 14,
    elevation: 14,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  feedbackText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },
});
