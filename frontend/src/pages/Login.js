import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./Login.css";
import LOGOHERO from '../images/loginhero.gif';

function Login() {
  // State is now more specific: 'email' instead of 'identifier'
  const [loginInfo, setLoginInfo] = useState({
    email: '',
    password: ''
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const { email, password } = loginInfo;

    if (!email || !password) {
      toast.error('Email and password are required');
      return;
    }

    try {
      // ✅ CRITICAL CHANGE: Using the environment variable to get your backend URL
      const url = `${process.env.REACT_APP_API_URL}/api/auth/login`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        // ✅ CRITICAL CHANGE: Sending 'email' to match the backend's expectation
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || "Login failed");
        return;
      }

      // Storing the token and user's name from your backend's response
      localStorage.setItem('token', result.token);
      localStorage.setItem('loggedInUser', result.name || 'User');
      toast.success("Login successful!");

      setTimeout(() => {
        // Redirecting to the main builder page on success
        navigate('/home'); 
      }, 1000);

    } catch (err) {
      console.error("Login error:", err); // Log the actual error for debugging
      toast.error("Server error. Please try again.");
    }
  };

  return (
    <div className='container'>
      <div className='rightContainer'>
        <img src={LOGOHERO} alt='hero-banner img' />
      </div>
      <form onSubmit={handleLogin}>
        <div>
          <h1>Login</h1>
          {/* ✅ CHANGE: Input name is now 'email' */}
          <label htmlFor='email'>Email</label>
          <input
            onChange={handleChange}
            type='email'
            name='email'
            placeholder='Enter your email...'
            value={loginInfo.email}
          />
        </div>
        <div>
          <label htmlFor='password'>Password</label>
          <input
            onChange={handleChange}
            type='password'
            name='password'
            placeholder='Enter your password...'
            value={loginInfo.password}
          />
        </div>
        <button type='submit'>Login</button>
        <span>
          Don't have an account? <Link to="/signup">Signup</Link>
        </span>
      </form>
      <ToastContainer />
    </div>
  );
}

export default Login;
