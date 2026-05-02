// Navbar.jsx
// Question: What did we add here?
// Answer: An "Upload" dropdown menu with two links:
//         1. "Upload Novel" -> goes to /upload/novel
//         2. "Upload Chapter" -> goes to /upload/novel/:novelId/chapter (via useParams)

import { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import './Navbar.css';

export default function Navbar({ isLoggedIn, isAdmin }) {
    // Question: Why do we need useState for the dropdown?
    // Answer: We need to track whether the Upload dropdown is visible or hidden.
    const [uploadOpen, setUploadOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setUploadOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const isUploadActive = location.pathname.includes('/upload');

    return (
        <nav className="navbar">
            <NavLink to="/" className={({ isActive }) => isActive && location.pathname === '/' ? "active_link" : "link"}>Home</NavLink>
            <NavLink to="/novels" className={({ isActive }) => isActive ? "active_link" : "link"}>📚 Library</NavLink>
            <NavLink to="/support" className={({ isActive }) => isActive ? "active_link" : "link"}>Support</NavLink>

            {/* --- UPLOAD DROPDOWN --- */}
            {/* FIX: Only show the Upload menu if the user is an Admin! */}
            {isAdmin && (
                <div className="upload-dropdown" ref={dropdownRef}>
                    <button 
                        className={`link upload-trigger ${isUploadActive ? 'active_link' : ''}`}
                        onClick={() => setUploadOpen(!uploadOpen)}
                    >
                        ⬆ Upload ▾
                    </button>

                    {/* Only render the dropdown menu if uploadOpen is true */}
                    {uploadOpen && (
                        <div className="dropdown-menu">
                            {/* Goes to the UploadNovel page */}
                            <NavLink
                                to="/upload/novel"
                                className={({ isActive }) => isActive ? "dropdown-item active-dropdown-item" : "dropdown-item"}
                                onClick={() => setUploadOpen(false)}
                            >
                                📖 Upload Novel
                            </NavLink>

                            {/* Goes to UploadChapter */}
                            <NavLink
                                to="/upload/chapter"
                                className={({ isActive }) => isActive ? "dropdown-item active-dropdown-item" : "dropdown-item"}
                                onClick={() => setUploadOpen(false)}
                            >
                                📝 Upload Chapter
                            </NavLink>
                        </div>
                    )}
                </div>
            )}

            {/* FIX: If logged in, show Profile. Otherwise, show "Login" */}
            {isLoggedIn ? (
                <NavLink to="/profile" className={({ isActive }) => isActive ? "active_link login-nav-link" : "link login-nav-link"} title="View Profile">
                    {isAdmin ? "👤 Admin Profile" : `👤 ${sessionStorage.getItem('userName') || 'User'}'s Profile`}
                </NavLink>
            ) : (
                <NavLink to="/login" className={({ isActive }) => isActive ? "active_link login-nav-link" : "link login-nav-link"}>
                    Login
                </NavLink>
            )}
        </nav>
    );
}
