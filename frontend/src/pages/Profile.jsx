import { useNavigate } from "react-router-dom";



const Profile = ( {setIsAuthenticated }) => {


  const navigate = useNavigate();
  const handleDeleteAccount =() => {
    console.log("Clicked delete account"); //test to check if its triggering the function when clicked
  };

  return (
  <div style={{ color: "#fff", textAlign: "center" }}>
    <h2>Profile Settings</h2>
    <button
    onClick={handleDeleteAccount} // connects the button with the function up there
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
  </div>
  );

};

export default Profile;
