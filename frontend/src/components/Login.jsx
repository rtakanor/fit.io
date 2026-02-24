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
      setMessage("Login exitoso");
      setMessageType("success");

//redirect to dashboard if login success
      setTimeout(() => navigate ("/"), 500);

    } catch (err) {
      const errMsg = err.response?.data?.error || "Credenciales inválidas";
      setMessage(errMsg);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };


  return (
      <div style={{ color: "white" }}>
      <h2>Login</h2>

      {/* Message if success or error*/}
      {message && (
        <div
          style={{
            padding: "10px",
            marginBottom: "10px",
            color: messageType === "error" ? "red" : "green",
            border: `1px solid ${messageType === "error" ? "red" : "green"}`,
            borderRadius: "4px",
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "10px" }}>
          <label>Email: </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label>Contraseña: </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your Password"
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Initializing..." : "Login"}   {/* if they dont have an account then link it to register  */}
        </button>
      </form>
      <p style={{ marginTop: "12px", opacity: 0.9 }}> 
        You dont have an account?{" "}         
        <Link
          to="/register"
          style={{ color: "#7dd3fc", fontWeight: 700 }}
        >
          Registrate
        </Link>
      </p>
    </div>
  );

}