import { useState } from "react";
import axios from "axios";
import {useNavigate, Link} from "react-router-dom";


export default function Login({setIsAuthenticated }) {

    //receives messages from user
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");   
  const [messageType, setMessageType] = useState(""); // "success" o "error"
  const [loading, setLoading] = useState(false);   
  const navigate = useNavigate();

const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setMessage("Email and Password are required");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      // send credentials to backend
      
      const response = await axios.post("http://localhost:5000/api/login", { email, password });

      //saves token in localstorage so it doesnt log you out 
      localStorage.setItem("authToken", response.data.token);

      setIsAuthenticated(true); //update state of authentication

      //if successfull
      setMessage("Login Successful");
      setMessageType("success");

//redirect to dashboard if login success
      setTimeout(() => navigate ("/"), 500);

    } catch (err) {
      const errMsg = err.response?.data?.error || "Invalid Credentials";
      setMessage(errMsg);
      setMessageType("error");
    } finally {
      setLoading(false);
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
        padding: "28px",
        boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
      }}
    >

      <h2 style={{ fontSize: "28px", fontWeight: 800, margin: 0 }}>
        Login
      </h2>
      <p style={{ opacity: 0.85, marginTop: "6px" }}>
        Welcome back!👋
      </p>

      {/* Message if success or error*/}
      {message && (
        <div
          style={{
            padding: "10px",
            marginBottom: "14px",
            color: messageType === "error" ? "red" : "lightgreen",
            border: `1px solid ${messageType === "error" ? "red" : "lightgreen"}`,
            borderRadius: "10px",
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "16px" }}>
          <label>Email: </label>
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
          />
        </div>

        <div style={{ marginBottom: "6px" }}>
          <label>Password: </label>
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
          />
        </div>

        <button 
        type="submit"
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
          {loading ? "Initializing..." : "Login"}   {/* if they dont have an account then link it to register  */}
        </button>
      </form>
      <p style={{ marginTop: "14px", opacity: 0.9 }}> 
        Do not have an account?{" "}         
        <Link
          to="/register"
          style={{ color: "#7dd3fc", fontWeight: 700 }}
        >
          Registrate
        </Link>
      </p>
    </div>
    </div>
  );

}