import { useState } from "react";
import axios from "axios";
import {useNavigate, Link} from "react-router-dom";
import { GoogleLogin } from '@react-oauth/google'


export default function Login({setIsAuthenticated }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");   
  const [messageType, setMessageType] = useState(""); // "success" o "error"
  const [loading, setLoading] = useState(false);   
  const navigate = useNavigate();

  // Stores number of validation errors from each input 
  const [errors, setErrors] = useState({});
//Tracks if the user touched email or password already
  const [touched, setTouched] = useState({});





// Validates the current form values and returns an object of errors
const validateForm = () => {
  const newErrors = {};

  if (!email.trim()) {
    newErrors.email = "Email is required";
  }

  if (!password.trim()) {
    newErrors.password = "Password is required";
  }

  return newErrors;
};



// Marks a field as touched if the user leaves the input
const handleBlur = (fieldName) => {
  setTouched((prev) => ({
    ...prev,
    [fieldName]: true,
  }));
};

  const getInputClass = (fieldName) => {
    if (!touched[fieldName]) return "form-input";
    if (errors[fieldName]) return "form-input input-error";
    return "form-input input-success";
  };

const handleLogin = async (e) => {
    e.preventDefault();

    setTouched({
      email: true,
      password: true,
    });

    const newErrors = validateForm();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setMessage("Please fix the highlighted fields");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      // send credentials to backend
      
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/login`, { email, password });

      //saves token in localstorage so it doesnt log you out and refresh token created in backend to allow for longer sessions without needing to log in again.
      localStorage.setItem("authToken", response.data.access_token);
      localStorage.setItem("refreshToken", response.data.refresh_token); 


      setIsAuthenticated(true); //update state of authentication

      //if successfull
      setMessage("Login Successful");
      setMessageType("success");

//redirect to dashboard if login success
      setTimeout(() => navigate ("/"), 500);

    } catch (err) {
      if (err.response?.status === 429) {
        setMessage("Too many attempts. Please try again later.");
        setMessageType("error");
      } else {
        const errMsg = err.response?.data?.error || "Invalid Credentials";
        setMessage(errMsg);
        setMessageType("error");
      }
    }finally {
  setLoading(false); 
  }
};


const handleGoogleLogin = async (credentialResponse) => {
  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/google`, { // sends the token to the backend to verify it and create or get the user
      token: credentialResponse.credential // the token we get from google after a successful login, we send it to the backend to verify it and create or get the user
    });
    localStorage.setItem("authToken", response.data.access_token);
    localStorage.setItem("refreshToken", response.data.refresh_token);
    setIsAuthenticated(true);
    navigate("/");
  } catch (err) {
    setMessage("Google login failed. Please try again.");
    setMessageType("error");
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
    <div className="form-card">

      <h2 className="form-title">Login</h2>
      <p className="form-subtitle">
        Welcome back! 👋
      </p>

      {/* Message if success or error*/}
      {message && (
        <div className={`form-message ${messageType === "error" ? "error" : "success"}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            className={getInputClass("email")}  // decide if red or green
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => handleBlur("email")} // marks it as touched at this point 
            placeholder="Enter your email"
          />
          {/*error message*/}
          {touched.email && errors.email && (
            <span className="error-text">{errors.email}</span>
            )}
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
          className={getInputClass("password")}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => handleBlur("password")}
          placeholder="Enter your password"
          />
          {touched.password && errors.password && (
            <span className="error-text">{errors.password}</span>
            )}
        </div>

        <button 
        type="submit"
        disabled={loading}
        className="form-button"
        >
          {loading ? "Initializing..." : "Login"}   {/* if they dont have an account then link it to register  */}
        </button>
        <GoogleLogin
          onSuccess={handleGoogleLogin}
          onError={() => {
            setMessage("Google login failed");
            setMessageType("error");
          }}
          theme="filled_black"
          size="large"
          shape="pill"
          width="320"
          />
  
      </form>
      <p style={{ marginTop: "14px", opacity: 0.9 }}> 
        Do not have an account?{" "}         
        <Link
          to="/register"
          style={{ color: "#7dd3fc", fontWeight: 700 }}
        >
          Register
        </Link>
      </p>
    </div>
    </div>
  );

}