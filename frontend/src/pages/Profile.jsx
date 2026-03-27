import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";



const Profile = ( {setIsAuthenticated }) => {


  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);


const handleDeleteAccount = async () => {
  try {

    const token = localStorage.getItem("authToken");
    console.log("TOKEN:", token);

    await axios.delete(
      "http://localhost:5000/api/user/delete",
      {
        headers: {
          Authorization: `Bearer ${token}`  //deletes token when confirmed is true, goes to localstorage to find it
        }
      }
    );

    localStorage.removeItem("authToken");

    setIsAuthenticated(false);
    setShowDeleteModal(false);
    navigate("/login");

  } catch (error) {

    console.error("Error deleting account:", error);

    alert("Could not delete account");

  }

};

  return (
  <div style={{ color: "#fff", textAlign: "center" }}>
    <h2>Profile Settings</h2>
    <button
    onClick={() => setShowDeleteModal(true)} // connects the button with the function up there
        style={{
          marginTop: "20px",
          background: "linear-gradient(135deg, #14532d, #166534)",
          color: "#fff",
          padding: "12px 18px",
          border: "1px solid rgba(34,197,94,0.35)",
          borderRadius: "10px",
          fontWeight: "600",
          letterSpacing: "0.4px",
          cursor: "pointer",
          transition: "all 0.2s ease",
          boxShadow: "0 6px 18px rgba(34,197,94,0.18)"
        }}
      >
        Delete Account   {/*   creates delete account button*/}
    </button>
    {showDeleteModal && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0,0,0,0.65)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999
    }}
  >
    <div
      style={{
        width: "90%",
        maxWidth: "420px",
        background: "#0f172a",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
        color: "#fff"
      }}
    >
      <h3>Delete Account</h3>

      <p style={{ marginBottom: "20px" }}>
        Are you sure you want to permanently delete your account?
      </p>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>

        <button
          onClick={() => setShowDeleteModal(false)}
        >
          Cancel
        </button>

        <button
          onClick={handleDeleteAccount}
        >
          Confirm Delete
        </button>

      </div>

    </div>
  </div>
)}
  </div>
  );

};

export default Profile;
