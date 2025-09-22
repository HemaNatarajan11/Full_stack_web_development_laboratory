import React, { useState } from "react";
import axios from "axios";

const Login = ({ onLogin }) => {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isSignup && !validateEmail(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const url = isSignup
        ? "http://localhost:5000/api/signup"
        : "http://localhost:5000/api/login";
      // For login, only send username and password
      const payload = isSignup
        ? form
        : { username: form.username, password: form.password };
      const res = await axios.post(url, payload);
      if (!isSignup) {
        localStorage.setItem("token", res.data.token);
        onLogin && onLogin();
      } else {
        setIsSignup(false);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Error");
    }
  };

  return (
    <div className="login-container">
      <h2>{isSignup ? "Sign Up" : "Login"}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        {isSignup && (
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            onBlur={() => {
              if (form.email && !validateEmail(form.email)) {
                setError("Please enter a valid email address.");
              } else {
                setError("");
              }
            }}
          />
        )}
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit">{isSignup ? "Sign Up" : "Login"}</button>
      </form>
      <button
        onClick={() => {
          setIsSignup(!isSignup);
          setError("");
        }}
      >
        {isSignup ? "Already have an account? Login" : "No account? Sign Up"}
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
};

export default Login;
