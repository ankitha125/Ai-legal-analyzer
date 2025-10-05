import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [hasToken, setHasToken] = useState(false);

  // Check token on mount and whenever localStorage changes
  useEffect(() => {
    const token = localStorage.getItem("token");
    setHasToken(!!token);
  }, []);

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    setHasToken(false);
    window.location.href = "/"; // redirect to login
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/dashboard" className="text-2xl font-bold text-blue-600">
          AI Legal
        </Link>
        <div className="space-x-4">
          {hasToken ? (
            <>
              <Link to="/upload" className="text-gray-700 hover:text-blue-600">
                Upload
              </Link>
              <Link
                to="/my-documents"
                className="text-gray-700 hover:text-blue-600"
              >
                My Docs
              </Link>
              <Link to="/search" className="text-gray-700 hover:text-blue-600">
                Search
              </Link>
              <button
                onClick={handleLogout}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/" className="text-gray-700 hover:text-blue-600">
                Login
              </Link>
              <Link
                to="/signup"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
