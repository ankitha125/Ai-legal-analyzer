import { useState } from "react";
import { signupUser } from "../api/api";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // const handleSignup = async (e) => {
  //   e.preventDefault();
  //   try {
  //     const res = await signupUser(name, email, password);
  //     console.log("Signup successful:", res.data.token);
  //     localStorage.setItem("token", res.data.token); // Save JWT token
  //   } catch (err) {
  //     console.error("Signup failed:", err);
  //     alert(err.response?.data?.message || "Signup failed");
  //   }
  // };
  const handleSignup = async (e) => {
  e.preventDefault();
  try {
    const res = await signupUser(name, email, password);
    console.log("Signup successful:", res);
    localStorage.setItem("token", res.token); 
    alert("Signup successful!");
  } catch (err) {
    console.error("Signup failed:", err);
    alert(err.response?.data?.message || "Signup failed");
  }
};


  return (
    <form onSubmit={handleSignup} className="max-w-md mx-auto p-4 space-y-4">
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
        Sign Up
      </button>
    </form>
  );
}
