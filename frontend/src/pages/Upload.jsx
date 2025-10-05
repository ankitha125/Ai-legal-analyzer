import { useState } from "react";
import { uploadDocument } from "../api/api";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpload = async () => {
    if (!file) return alert("Select a file first!");

    const token = localStorage.getItem("token"); // ✅ get the saved JWT
    if (!token) {
      alert("Please log in before uploading!");
      return;
    }

    // ✅ prepare multipart form data
    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      // ✅ pass both formData and token to the API call
      const res = await uploadDocument(formData, token);

      console.log("Upload success:", res);
      setMessage("File uploaded successfully!");
      setFile(null);
    } catch (error) {
      console.error("Upload failed:", error);
      setMessage(error.response?.data?.message || "Upload failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded-lg shadow-md space-y-4">
      <h2 className="text-2xl font-bold">Upload Document</h2>
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="border p-2 rounded w-full"
      />
      <button
        onClick={handleUpload}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        disabled={loading}
      >
        {loading ? "Uploading..." : "Upload"}
      </button>
      {message && (
        <p
          className={`${
            message.includes("failed") ? "text-red-600" : "text-green-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
