import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";


export default function Register() {
  // stores what user types in each field
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Stores validation errors for each field same as done before por login
  const [errors, setErrors] = useState({});

// Tracks whether the user already interacted with each field same as done before with login
  const [touched, setTouched] = useState({});

  // to show success or error messages
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" o "error"

  //shows loading while waiting for registration 
  const [loading, setLoading] = useState(false);

// Validates all register fields and returns an object with errors when they are found, so it checks all possible errors
const validateForm = () => {
  const newErrors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if(!emailRegex.test(email)) {
    newErrors.email = "Invalid email format";
  } else if (email.trim() === "") {
    newErrors.email = "Enter a valid email address";
  }

  if (!username.trim()) {
    newErrors.username = "Username is required";
  }

  if (!email.trim()) {
    newErrors.email = "Email is required";
  }

  if (!password.trim()) {
    newErrors.password = "Password is required";
  } else if (password.length < 8) {
    newErrors.password = "At least 8 characters";
    newErrors.confirmPassword = "Password does not meet requirements";
  } else if (!/[A-Z]/.test(password)) {
    newErrors.password = "Needs one uppercase letter";
    newErrors.confirmPassword = "Password does not meet requirements";
  } else if (!/[0-9]/.test(password)) {
    newErrors.password = "Needs one number";
    newErrors.confirmPassword = "Password does not meet requirements";
  }

  if (!confirmPassword.trim()) {
    newErrors.confirmPassword = "Please confirm your password";
  } else if (password !== confirmPassword) {
    newErrors.password = "Passwords do not match";
    newErrors.confirmPassword = "Passwords do not match";
  }

  return newErrors;
};

// Marks a field as touched when the user leaves the input
  const handleBlur = (fieldName) => {
    setTouched((prev) => ({
      ...prev,
      [fieldName]: true,
    }));
  };

  // Returns the correct CSS class based on the field state that should be used in app.css
  const getInputClass = (fieldName) => {
    if (!touched[fieldName]) return "form-input";
    if (errors[fieldName]) return "form-input input-error";
    return "form-input input-success";
  };


  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Mark all fields as touched when submit is attempted
    setTouched({
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    // Run validation before sending request
    const newErrors = validateForm();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setMessage("Please fix the highlighted fields");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage(""); // clears previous messages

      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/register`, {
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
      const serverError = error.response?.data?.error;
      if (serverError?.includes("email")) {
        setErrors((prev) => ({ ...prev, email: serverError }));
      } else if (serverError?.includes("username")) {
        setErrors((prev) => ({ ...prev, username: serverError }));
      } else {
        setMessage(serverError || "Registration error");
        setMessageType("error");
      }
    } finally {
      setLoading(false); //stops loading 
      }
  };


  //-------------------------------------------------------------------------------------------------------------------------------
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

      <form onSubmit={handleRegister} noValidate>
        <div className="form-group">
          <label className="form-label">Username</label>
          <input
          className={getInputClass("username")}
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setErrors((prev) => ({ ...prev, username: undefined })); // Clear username error when typing
          }}
          onBlur={() => handleBlur("username")}
          placeholder="Ex: yourusername"
          />
          {touched.username && errors.username && (
            <span className="error-text">{errors.username}</span>
            )}
        </div>
      
      <div className="form-group">
        <label className="form-label">Email</label>
        <input
        className={getInputClass("email")}
        type="text" //changed type to text to be able to show custom error messages instead of the default ones of the email type that are not as good, but it still validates the email format with the regex in validateForm function
        value={email}
        onChange={(e) => {
            setEmail(e.target.value);
            setErrors(prev => ({ ...prev, email: undefined })); // Clear email error when typing
          }}
        onBlur={() => handleBlur("email")}
        placeholder="Ex: yourusername@example.com"
        />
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
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((prev) => ({ ...prev, password: undefined })); // Clear password error when typing
          }}
          onBlur={() => handleBlur("password")}
          placeholder="Enter your password"
          />
          
        {touched.password && errors.password && (
          <span className="error-text">{errors.password}</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <input
          className={getInputClass("confirmPassword")}
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setErrors((prev) => ({ ...prev, confirmPassword: undefined })); // Clear confirm password error when typing
          }}
          onBlur={() => handleBlur("confirmPassword")}
          placeholder="Repeat your password"
          />
          
          {touched.confirmPassword && errors.confirmPassword && (
            <span className="error-text">{errors.confirmPassword}</span>
            )}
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
