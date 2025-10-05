import { useState } from "react";

const mockResults = [
  "Lease Agreement Analysis",
  "Contract Draft - Liability Clause",
  "Legal Summary - Client B",
];

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = () => {
    setResults(mockResults.filter((item) =>
      item.toLowerCase().includes(query.toLowerCase())
    ));
  };

  return (
    <div className="max-w-2xl mx-auto text-center p-8 bg-white rounded-2xl shadow">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Search Documents</h1>
      <div className="flex gap-2 justify-center">
        <input
          type="text"
          placeholder="Search..."
          className="flex-1 border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Search
        </button>
      </div>

      <ul className="mt-6 text-left space-y-2">
        {results.map((item) => (
          <li
            key={item}
            className="p-3 bg-gray-50 rounded-lg border hover:shadow-sm transition"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
