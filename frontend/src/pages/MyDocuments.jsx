import { useEffect, useState } from "react";
import { fetchDocuments, fetchDocumentSummary } from "../api/api";

export default function MyDocuments() {
  const [docs, setDocs] = useState([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getDocs = async () => {
      try {
        const res = await fetchDocuments();
        setDocs(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    getDocs();
  }, []);

  const handleView = async (id) => {
    try {
      setLoading(true);
      const res = await fetchDocumentSummary(id);
      setSummary(res.data.summary);
    } catch (err) {
      console.error(err);
      setSummary("Failed to fetch summary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-4">
      <h2 className="text-2xl font-bold">My Documents</h2>
      {docs.map((doc) => (
        <div
          key={doc._id}
          className="flex justify-between items-center p-4 bg-white rounded shadow"
        >
          <span>{doc.name}</span>
          <button
            onClick={() => handleView(doc._id)}
            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
          >
            View & Summarize
          </button>
        </div>
      ))}
      {loading && <p>Loading summary...</p>}
      {summary && (
        <div className="mt-4 p-4 bg-gray-100 rounded shadow">
          <h3 className="font-semibold">Summary:</h3>
          <p>{summary}</p>
        </div>
      )}
    </div>
  );
}
