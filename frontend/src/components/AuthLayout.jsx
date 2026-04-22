import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="auth-screen">
      <div className="auth-container">
        
        <div className="auth-branding">
          <h1>FIT.IO</h1>
          <p>Track. Improve. Repeat.</p>
        </div>

        <div className="auth-form-wrapper">
          <Outlet />
        </div>

      </div>
    </div>
  );
};

export default AuthLayout;