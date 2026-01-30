import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import BugList from './pages/BugList'; 
import PostBug from './pages/PostBug'; 
import Auth from './components/Auth/Auth';
import Home from './components/Home/Home';
import AdminReports from './pages/AdminReports'; // Path check kar lena
import MyRewards from './pages/MyRewards';



// Navbar jo check karega ki user kahan hai
const Navigation = () => {
  const location = useLocation();
  const role = localStorage.getItem('role'); // Role check karne ke liye
  const username = localStorage.getItem('username') || 'Guest'; // Naam dikhane ke liye

  if (location.pathname === '/login' || location.pathname === '/') return null;

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

return (
    <nav style={{ padding: '15px 30px', background: '#1a1a2e', color: 'white', display: 'flex', gap: '20px', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
      <Link to={role === 'admin' ? "/admin-dashboard" : "/home"} style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>
        Dashboard
      </Link>
      
      {role === 'admin' && (
        <>
          <Link to="/post" style={{ color: 'white', textDecoration: 'none', marginLeft: '10px' }}>Post a Bug</Link>
          <Link to="/admin/reports" style={{ color: 'white', textDecoration: 'none', marginLeft: '20px' }}>
            View Submissions
          </Link>
        </>
      )}


      {role === 'user' && (
       <Link to="/my-rewards" style={{ color: 'white', textDecoration: 'none', marginLeft: '20px' }}>
        My Rewards 🏆
      </Link>
    )}
      
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <span style={{ fontSize: '0.9rem', color: '#bdc3c7' }}>
          Welcome, <b style={{ color: '#fff' }}>{username}</b> 
          <span style={{ marginLeft: '10px', padding: '2px 8px', background: '#34495e', borderRadius: '4px', fontSize: '0.7rem' }}>{role}</span>
        </span>
        <button onClick={handleLogout} style={{ color: 'white', border: 'none', background: '#e74c3c', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}>Logout</button>
      </div>
    </nav>
  );
};
function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
       <Routes>
            <Route path="/" element={<Auth />} /> 
            <Route path="/login" element={<Auth />} />

            {/* 1. User ke liye ye page rahega */}
            <Route path="/home" element={<Home />} />

            {/* 2. Admin ke liye aapka purana Dashboard (BugList) rahega */}
            <Route path="/admin-dashboard" element={<BugList />} />

            <Route path="/post" element={<PostBug />} />

            <Route path="/admin/reports" element={<AdminReports />} />

            <Route path="/my-rewards" element={<MyRewards />} />
          </Routes>
      </div>
    </Router>
  );
}

export default App;