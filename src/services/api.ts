// src/services/api.ts
import axios from "axios";
import { BASE_URL } from "./config";

// ✅ Create an Axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

//
// ----------------------
// 🔹 Media Upload Helper
// ----------------------
export const uploadMedia = async (
  fileUri: string,
  type: "image" | "video" | "audio"
) => {
  const formData = new FormData();
  formData.append("file", {
    uri: fileUri,
    name:
      type === "video"
        ? "video.mp4"
        : type === "image"
        ? "image.jpg"
        : "audio.mp3",
    type:
      type === "video"
        ? "video/mp4"
        : type === "image"
        ? "image/jpeg"
        : "audio/mpeg",
  } as any);

  try {
    const response = await api.post(`/upload/${type}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data; // expected to return { url: "uploaded_file_url" }
  } catch (error) {
    console.error(`Error uploading ${type}:`, error);
    throw error;
  }
};

//
// ----------------------
// 🔹 Submit News Report
// ----------------------
export const submitNews = async (newsData: any) => {
  try {
    const response = await api.post("/news/submit", newsData);
    return response.data;
  } catch (error) {
    console.error("Error submitting news:", error);
    throw error;
  }
};

//
// ----------------------
// 🔹 Get Reporter Drafts
// ----------------------
export const fetchDrafts = async (reporterId: string) => {
  try {
    const response = await api.get(`/news/drafts/${reporterId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching drafts:", error);
    throw error;
  }
};

//
// ----------------------
// 🔹 Approver Functions
// ----------------------
export const fetchPendingNews = async () => {
  try {
    const response = await api.get("/news/pending");
    return response.data;
  } catch (error) {
    console.error("Error fetching pending news:", error);
    throw error;
  }
};

export const approveNews = async (id: string) => {
  try {
    const response = await api.post(`/news/${id}/approve`);
    return response.data;
  } catch (error) {
    console.error("Error approving news:", error);
    throw error;
  }
};

export const rejectNews = async (id: string) => {
  try {
    const response = await api.post(`/news/${id}/reject`);
    return response.data;
  } catch (error) {
    console.error("Error rejecting news:", error);
    throw error;
  }
};

//
// ----------------------
// ✅ Default Export (Fixes Import Error)
// ----------------------
export default api;
