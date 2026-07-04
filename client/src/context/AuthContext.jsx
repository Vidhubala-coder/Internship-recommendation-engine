import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Set default authorization header
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }

  const fetchCurrentUser = async (jwtToken) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${jwtToken}` }
      });
      if (response.data.success) {
        setUser(response.data.user);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Session validation failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password });
      if (response.data.success) {
        const { token: userToken, role, user: userData } = response.data;
        localStorage.setItem('token', userToken);
        setToken(userToken);
        setUser({ id: userData.id, email: userData.email, role, profile: null });
        axios.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
        await fetchCurrentUser(userToken);
        return { success: true };
      }
    } catch (error) {
      if (error.response?.status === 403 && error.response?.data?.isVerified === false) {
        return {
          success: false,
          isVerified: false,
          email: error.response.data.email,
          message: error.response.data.message
        };
      }
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check credentials.'
      };
    } finally {
      setLoading(false);
    }
  };

  const registerStudent = async (fullName, email, password, location) => {
    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register/student`, {
        fullName,
        email,
        password,
        location
      });
      if (response.data.success) {
        return { success: true, isVerified: false, email: response.data.email };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.'
      };
    } finally {
      setLoading(false);
    }
  };

  const registerCompany = async (companyName, email, password, location, website, industry) => {
    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register/company`, {
        companyName,
        email,
        password,
        location,
        website,
        industry
      });
      if (response.data.success) {
        return { success: true, isVerified: false, email: response.data.email };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.'
      };
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailOTP = async (email, otp) => {
    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/verify-email`, { email, otp });
      if (response.data.success) {
        const { token: userToken, role, user: userData } = response.data;
        localStorage.setItem('token', userToken);
        setToken(userToken);
        setUser({ id: userData.id, email: userData.email, role, profile: null });
        axios.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
        await fetchCurrentUser(userToken);
        return { success: true, role };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Verification failed. Please check code.'
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const refreshProfile = async () => {
    if (token) {
      await fetchCurrentUser(token);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        registerStudent,
        registerCompany,
        verifyEmailOTP,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
