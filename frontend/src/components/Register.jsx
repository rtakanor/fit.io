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
      <div className="form-card"> {/*Uses visuals created in app.css instead of a style manually made before so they all share same  */}
      <h2 className="form-title">Create Account</h2>

      <p className="form-subtitle">
        Create your account to access the dashboard ✨
      </p>

      {/* replaced for now used form in app.css*/}
      {message && (
        <div className={`form-message ${messageType === "error" ? "error" : "success"}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleRegister}>
        <div className="form-group">
          <label className="form-label">Username</label>        
          <input
          className="form-input"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Ex: yourusername"
        />
      </div>
      
      <div className="form-group">
          <label className="form-label">Email</label>
          <input
          className="form-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Ex: yourusername@example.com"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
          className="form-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />
        </div>

        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <input
          className="form-input"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repeat your password"
          />
        </div>
        
        <button type="submit" disabled={loading} className="form-button">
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
