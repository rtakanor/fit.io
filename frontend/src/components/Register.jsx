import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";


export default function Register() {
  // stores what user types in each field
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // to show success or error messages
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" o "error"

  //shows loading while waiting for registration 
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault(); // Previene que la página se recargue

    if (!username || !email || !password || !confirmPassword) {
      setMessage("All fields are required");
      setMessageType("error");
      return;
    }

    //verify if the passwords coincide 
    if (password !== confirmPassword) {
      setMessage("Passwords do not coincide");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage(""); // clears previous messages

      const response = await axios.post("http://localhost:5000/api/register", {
        username,
        email,
        password,
      });

      //if registration was correct
      setMessage("Registration successful! you can login now");
      setMessageType("success");

      //sets fields back to empty "clear them"
      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      const errorMsg = error.response?.data?.error || "Registration error";
      setMessage(errorMsg);
      setMessageType("error");
    } finally {
      setLoading(false); //stops loading 
    }
  };

  return (
  <div style={{ color: "white" }}>
    <div
    style={{
      fontSize: "42px",
      fontWeight: 900,
      letterSpacing: "2px",
      marginBottom: "22px",
      color: "white",
      textShadow: "0 0 18px rgba(125,211,252,0.35)",
      }}
      >
        FIT.IO
        </div>
    <div
    style={{
      width: "420px",
      background: "#0a0c12",
      border: "1px solid #2a2f3a",
      borderRadius: "16px",
      padding: "32px",
      boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
    }}
    
    >
      <h2 style={{ fontSize: "28px", fontWeight: 800, margin: 0 }}>
        Create Account
        </h2>

      <p style={{ opacity: 0.75, marginTop: "6px", fontSize: "14px" }}>
        Create your account to access the dashboard ✨
      </p>

      {/* Show message only if it exists */}
      {message && (
        <div
          style={{
            marginTop: "16px",
            padding: "10px 12px",
            borderRadius: "10px",
            border: `1px solid ${
              messageType === "error" ? "red" : "lightgreen"
            }`,
            color: messageType === "error" ? "red" : "lightgreen",
            fontSize: "14px",
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleRegister}>
        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "13px", opacity: 0.8 }}>
            Username
          </label>          
          <input
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "6px",
              borderRadius: "10px",
              border: "1px solid #2a2f3a",
              background: "#111521",
              color: "white",
              outline: "none",
            }}
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ex: yourusername"
          />
        </div>

        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "13px", opacity: 0.8 }}>
            Email
          </label>
          <input
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "6px",
              borderRadius: "10px",
              border: "1px solid #2a2f3a",
              background: "#111521",
              color: "white",
              outline: "none",
            }}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ex: yourusername@example.com"
          />
        </div>

        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "13px", opacity: 0.8 }}>
            Password
          </label>          
          <input
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "6px",
              borderRadius: "10px",
              border: "1px solid #2a2f3a",
              background: "#111521",
              color: "white",
              outline: "none",
            }}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label style={{ fontSize: "13px", opacity: 0.8 }}>
            Confirm Password
          </label>          
          <input
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "6px",
            borderRadius: "10px",
            border: "1px solid #2a2f3a",
            background: "#111521",
            color: "white",
            outline: "none",
          }}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your password"
          />
        </div>

        <button type="submit" 
        disabled={loading}
          style={{
            width: "100%",
            marginTop: "14px",
            padding: "12px",
            borderRadius: "12px",
            border: "none",
            background: "white",
            color: "#0a0c12",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          {loading ? "Registering..." : "Register"}
          </button>
      </form>
      <p style={{ marginTop: "16px", fontSize: "14px", opacity: 0.85 }}>
        Already have an account?{" "}
        <Link to="/login" style={{ color: "#7dd3fc", fontWeight: 700 }}>
          Login
        </Link>
        </p>
    </div>
    </div>
  );
}
