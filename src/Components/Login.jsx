import { useState } from 'react'; // 1. Import useState so we can remember what the user types
import { useNavigate } from 'react-router-dom'; // Added for redirecting!
import './Login.css';

// TODO (Your Turn):
// 1. Receive the 'setIsLoggedIn' function as a prop here!
export default function Login({ setIsLoggedIn }) {
    const [isLogin, setIsLogin] = useState(true); 
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // This allows us to navigate to different pages via code
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault(); // Stop the page from reloading when the form is submitted
        
        // 5. Decide which backend URL to talk to based on our 'isLogin' state
        // If we are logging in, use '/login'. If registering, use '/register'.
        const endpoint = isLogin ? 'http://localhost:3000/login' : 'http://localhost:3000/register';
        
        try {
            const bodyData = isLogin ? { email, password } : { username, email, password };

            // 6. Send the email and password to the backend server
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }, // We are sending JSON data
                body: JSON.stringify(bodyData) // Convert our data to a JSON string
            });

            // 7. Get the answer back from the server (like "Login successful" or "User not found")
            const data = await response.json();
            
            // 8. Check if the server said everything was OK (status 200-299)
            if (response.ok) {
                alert("Success! " + data.message); // Show a popup with the success message
                
                if (isLogin) {
                    // MISTAKE FIX: You hadn't filled this out yet! 
                    // 1. Tell App.jsx that the user is officially logged in:
                    setIsLoggedIn(true);
                    
                    // FIX: Save the user's email so the Profile page knows who is logged in!
                    sessionStorage.setItem('userEmail', email);
                    if (data.username) {
                        sessionStorage.setItem('userName', data.username);
                    }
                    
                    // 2. Redirect them to the home page:
                    navigate('/');
                } else {
                    // If they just registered successfully, automatically switch the form to "Login" mode
                    setIsLogin(true); 
                }
            } else {
                // If the server sent back an error (like wrong password), show it
                alert("Error: " + data.message);
            }
        } catch (error) {
            // 9. If our frontend couldn't even reach the backend (maybe server is off?)
            console.error("Error connecting to server:", error);
            alert("Could not connect to server!");
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h2>Welcome</h2>
                    {/* 10. Change the text depending on whether we are logging in or registering */}
                    <p>{isLogin ? "Login to your account." : "Register your new account."}</p>
                </div>
                
                {/* 11. Attach our handleSubmit function to the form */}
                <form className="login-form" onSubmit={handleSubmit}>
                    
                    {/* Only show username field when registering */}
                    {!isLogin && (
                        <div className="input-group">
                            <label htmlFor="username">Username</label>
                            <input 
                                type="text" 
                                id="username" 
                                value={username} 
                                onChange={(e) => setUsername(e.target.value)} 
                                required={!isLogin} 
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input 
                            type="email" 
                            id="email" 
                            value={email} // The box shows whatever is in our 'email' state
                            onChange={(e) => setEmail(e.target.value)} // Update state whenever they type
                            required 
                        />
                    </div>
                    
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input 
                            type="password" 
                            id="password" 
                            value={password} // The box shows whatever is in our 'password' state
                            onChange={(e) => setPassword(e.target.value)} // Update state whenever they type
                            required 
                        />
                    </div>
                    
                    <button type="submit" className="login-button">
                        {/* 12. Change the button text depending on our mode */}
                        {isLogin ? "Login" : "Register"}
                    </button>
                    
                    {/* 13. A clickable text that flips the 'isLogin' state between true and false */}
                    <p 
                        className="toggle-text" 
                        onClick={() => setIsLogin(!isLogin)} 
                        style={{cursor: 'pointer', textAlign: 'center', marginTop: '15px', color: '#007bff'}}
                    >
                        {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
                    </p>
                </form>
            </div>
        </div>
    );
}
