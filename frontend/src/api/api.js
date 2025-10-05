// src/api/api.js
import axios from "axios";

export const BASE_URL = "http://localhost:3000/api";

// Fetch all documents for the logged-in user
export const fetchDocuments = async (token) => {
  try {
    const response = await axios.get(`${BASE_URL}/documents`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Fetching documents failed:", error);
    throw error;
  }
};

// Existing functions
export const signupUser = async (name, email, password) => {
  try {
    const response = await axios.post(`${BASE_URL}/users/signup`, {
      name:name,
      email:email,
      password:password
    });
    return response.data;
  } catch (error) {
    console.error("Signup failed:", error);
    throw error;
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${BASE_URL}/users/login`, credentials);
    return response.data;
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

export const uploadDocument = async (formData, token) => {
  try {
    const response = await axios.post(`${BASE_URL}/upload`, formData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};

export const fetchDocumentSummary = async (documentId, token) => {
  try {
    const response = await axios.get(`${BASE_URL}/documents/${documentId}/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Fetching document summary failed:", error);
    throw error;
  }
};