import { useState } from "react";
import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api/";

export default function Auth({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!username.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (isRegister) {
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      setLoading(true);
      try {
        await axios.post(`${API_BASE_URL}register/`, {
          username: username.trim(),
          password: password,
        });

        // Automatically log in after registration
        const tokenRes = await axios.post(`${API_BASE_URL}token/`, {
          username: username.trim(),
          password: password,
        });

        localStorage.setItem("access_token", tokenRes.data.access);
        localStorage.setItem("refresh_token", tokenRes.data.refresh);
        localStorage.setItem("username", username.trim());
        onAuthSuccess(username.trim());
      } catch (err) {
        if (err.response?.data) {
          const data = err.response.data;
          if (data.username) {
            setError(Array.isArray(data.username) ? data.username[0] : data.username);
          } else if (data.password) {
            setError(Array.isArray(data.password) ? data.password[0] : data.password);
          } else if (data.detail) {
            setError(data.detail);
          } else {
            setError("Registration failed. Please try a different username.");
          }
        } else {
          setError("Network error. Please make sure the server is running.");
        }
      } finally {
        setLoading(false);
      }
    } else {
      // Login flow
      setLoading(true);
      try {
        const tokenRes = await axios.post(`${API_BASE_URL}token/`, {
          username: username.trim(),
          password: password,
        });

        localStorage.setItem("access_token", tokenRes.data.access);
        localStorage.setItem("refresh_token", tokenRes.data.refresh);
        localStorage.setItem("username", username.trim());
        onAuthSuccess(username.trim());
      } catch (err) {
        if (err.response?.status === 401) {
          setError("Invalid username or password.");
        } else if (err.response?.data?.detail) {
          setError(err.response.data.detail);
        } else {
          setError("Could not sign in. Please verify your connection.");
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const switchMode = (mode) => {
    setIsRegister(mode);
    setError("");
    setSuccessMsg("");
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <h2 className="auth-title">{isRegister ? "Create an account" : "Welcome back"}</h2>
          <p className="auth-subtitle">
            {isRegister
              ? "Sign up to start organizing your daily tasks."
              : "Sign in to access and manage your tasks."}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isRegister ? "active" : ""}`}
            onClick={() => switchMode(false)}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${isRegister ? "active" : ""}`}
            onClick={() => switchMode(true)}
          >
            Sign Up
          </button>
        </div>

        {error && <div className="alert-banner alert-error">{error}</div>}
        {successMsg && <div className="alert-banner alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="auth-username">Username</label>
            <input
              id="auth-username"
              type="text"
              className="form-input"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              placeholder={isRegister ? "At least 6 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="auth-confirm-password">Confirm Password</label>
              <input
                id="auth-confirm-password"
                type="password"
                className="form-input"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? (
              <span className="spinner-wrap">
                <span className="spinner"></span>
                {isRegister ? "Creating account..." : "Signing in..."}
              </span>
            ) : isRegister ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
