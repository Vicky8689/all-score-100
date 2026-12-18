import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';  // Import useNavigate hook
import '../../assets/bootstrap.min.css';

import { loginUser, registerUser } from "../../Services/authService";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
function AuthTabs() {
  //regiser 
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const userData = {
        firstName,
        lastName,
        phoneNo,
        email: regEmail,
        password: regPassword
      };

      await registerUser(userData);

      toast.success("Registration successful 🎉");

      // reset fields
      setFirstName("");
      setLastName("");
      setPhoneNo("");
      setRegEmail("");
      setRegPassword("");

      // switch tab immediately
      setActiveTab("login");

    } catch (error) {
      toast.error("User already exists ❌");
    }
  };
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'login');
  const navigate = useNavigate();  // Initialize the navigate function
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Handle form submission for login
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const result = await loginUser(email, password);

      if (result && result.statusCode === 200) {
        toast.success("Login successful 🎉");
        sessionStorage.setItem("user", JSON.stringify(result.data));
        const token =
          result.data?.token ||
          result.data?.accessToken ||
          result.data?.jwtToken ||
          result.token ||
          result.accessToken;
        // console.log(result.data);
        if (token) {
          sessionStorage.setItem("token", token);
        }
        if(result.data?.role=="Student"){
          navigate("/home");
        }
        else if(result.data?.role=="Admin"){
          navigate("/admin/course-management");
        }else{
          navigate("/home");
        }
        
      } else {
        toast.error(result?.message || "Invalid email or password ❌");
      }
    } catch (error) {
      toast.error("Login failed. Please try again ⚠️");
    }
  };

  return (<div>

    <div className="d-flex align-items-center justify-content-center vh-100" style={{ backgroundColor: '#e0f7fa' }}>
      <div className="container p-4 shadow bg-white rounded" style={{ maxWidth: '450px' }}>
        {/* Tab Navigation */}
        <ul className="nav nav-pills nav-justified mb-4" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'login' ? 'active' : ''}`}
              onClick={() => setActiveTab('login')}
            >
              Login
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => setActiveTab('register')}
            >
              Register
            </button>
          </li>
        </ul>

        {/* Content */}
        <div className="tab-content">
          {/* Login Form */}
          {activeTab === 'login' && (
            <div className="tab-pane fade show active">
              <form onSubmit={handleLogin}>  {/* Form submission now calls handleLogin */}
                <h4 className="mb-3 text-center">Welcome Back</h4>

                <div className="form-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group mb-3">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="form-check">
                    <input type="checkbox" className="form-check-input" id="rememberMe" />
                    <label className="form-check-label" htmlFor="rememberMe">
                      Remember me
                    </label>
                  </div>
                  <a href="#!" className="small text-decoration-none">
                    Forgot password?
                  </a>
                </div>

                <button type="submit" className="btn btn-primary w-100 mb-3">
                  Sign In
                </button>

                <p className="text-center">
                  Not a member?{' '}
                  <span
                    role="button"
                    onClick={() => setActiveTab('register')}
                    className="text-primary"
                  >
                    Register
                  </span>
                </p>
              </form>
            </div>
          )}

          {/* Register Form */}
          {activeTab === 'register' && (
            <div className="tab-pane fade show active">
              <form onSubmit={handleRegister}>
                <h4 className="mb-3 text-center">Create Account</h4>

                <div className="form-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  /></div>

                <div className="form-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />                </div>

                <div className="form-group mb-3">
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="Phone Number"
                    value={phoneNo}
                    onChange={(e) => setPhoneNo(e.target.value)}
                  />                </div>

                <div className="form-group mb-3">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                  />                </div>

                <div className="form-group mb-3">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />                </div>

                <div className="form-check mb-3 text-center">
                  <input
                    className="form-check-input me-2"
                    type="checkbox"
                    id="termsCheck"
                    defaultChecked
                  />
                  <label className="form-check-label" htmlFor="termsCheck">
                    I agree to the terms and conditions
                  </label>
                </div>

                <button type="submit" className="btn btn-success w-100 mb-3">
                  Sign Up
                </button>

                <p className="text-center">
                  Already have an account?{' '}
                  <span
                    role="button"
                    onClick={() => setActiveTab('login')}
                    className="text-primary"
                  >
                    Login
                  </span>
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
    <ToastContainer position="top-right" autoClose={3000} />

  </div>
  );
}

export default AuthTabs;
