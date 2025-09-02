// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, BrowserRouter, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import ExchangeRates from './ExchangeRates.jsx';
import CategoryPage from './components/CategoryPage.jsx';
import Login from './Login.jsx';
import Register from './Register.jsx';
import Header from './components/Header.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = () => {
    setUser(auth.currentUser);
  };

  const handleRegister = () => {
    setUser(auth.currentUser);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="App">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <div className="App">
          <Header isOnline={navigator.onLine} />
          <div className="container">
            {!user ? (
              <Routes>
                <Route path="/login" element={<Login onLogin={handleLogin} />} />
                <Route path="/register" element={<Register onRegister={handleRegister} />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            ) : (
              <Routes>
                <Route path="/" element={
                  <div>
                    <div className="user-info">
                      <span>Welcome, {user.email}</span>
                      <button onClick={handleLogout} className="logout-btn">Logout</button>
                    </div>
                    <ExchangeRates />
                  </div>
                } />
                <Route path="/category/:category" element={<CategoryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            )}
          </div>
          <footer>
            <p>&copy; 2025 Omarzai  Wardak Currency Exchange Portal</p>
          </footer>
        </div>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
