import { useState, useEffect } from 'react';
import LoginLogs from './LoginLogs';
import './UserProfile.css';

export default function UserProfile() {
    // 1. Get the user's email and username from sessionStorage
    const [userEmail, setUserEmail] = useState('');
    const [userName, setUserName] = useState('');
    
    // 2. State variables for the Change Password form
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // 3. State for feedback messages
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        // Load the email saved during login!
        const savedEmail = sessionStorage.getItem('userEmail');
        const savedName = sessionStorage.getItem('userName');
        if (savedEmail) {
            setUserEmail(savedEmail);
        }
        if (savedName) {
            setUserName(savedName);
        }
    }, []);

    // 4. Handle the form submission to change the password
    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        // Validation check
        if (newPassword !== confirmPassword) {
            setIsError(true);
            setMessage('New passwords do not match!');
            return;
        }

        if (newPassword.length < 6) {
            setIsError(true);
            setMessage('New password must be at least 6 characters.');
            return;
        }

        try {
            // Send the request to our new backend route
            const response = await fetch('http://localhost:3000/api/users/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    email: userEmail, 
                    currentPassword, 
                    newPassword 
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('✅ Password successfully updated!');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setIsError(true);
                setMessage('❌ ' + data.message);
            }
        } catch (error) {
            console.error('Password change error:', error);
            setIsError(true);
            setMessage('❌ Failed to connect to server.');
        }
    };

    return (
        <div className="profile-container">
            <h1 className="profile-title">User Profile</h1>

            <div className="profile-content">
                {/* --- Left Column: Account Info & Password --- */}
                <div className="profile-card">
                    <h2>Account Details</h2>
                    <div className="info-group">
                        <label>Username</label>
                        <div className="info-value">{userName || 'Admin'}</div>
                    </div>
                    <div className="info-group">
                        <label>Email Address</label>
                        <div className="info-value">{userEmail || 'Not logged in'}</div>
                    </div>
                    <div className="info-group">
                        <label>Password</label>
                        <div className="info-value">********</div>
                    </div>

                    <hr className="profile-divider" />

                    <h2>Change Password</h2>
                    <form className="password-form" onSubmit={handlePasswordChange}>
                        <div className="input-group">
                            <label>Current Password</label>
                            <input 
                                type="password" 
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="input-group">
                            <label>New Password</label>
                            <input 
                                type="password" 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="input-group">
                            <label>Confirm New Password</label>
                            <input 
                                type="password" 
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required 
                            />
                        </div>
                        <button type="submit" className="save-btn">Update Password</button>
                    </form>

                    {/* Feedback message (Success or Error) */}
                    {message && (
                        <div className={`message-box ${isError ? 'error' : 'success'}`}>
                            {message}
                        </div>
                    )}
                </div>

                {/* --- Right Column: Favourites & Admin Logs --- */}
                <div className="profile-card favourites-card">
                    {/* FIX: If this is the admin account, show Login Logs here! */}
                    {userEmail === 'admin@novelreader.com' ? (
                        <LoginLogs />
                    ) : (
                        <>
                            <h2>⭐ Your Favourites</h2>
                            <p className="favourites-desc">
                                Novels you save will appear here for easy access.
                            </p>
                            
                            <div className="empty-favourites">
                                <div className="empty-icon">📚</div>
                                <h3>No favourites yet!</h3>
                                <p>Start reading and click the star icon to build your collection.</p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
