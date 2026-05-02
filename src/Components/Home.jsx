// Home.jsx
export default function Home() {
    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to the Dashboard!</h1>
            <p>This is a secret page! You should only be able to see this if you are logged in.</p>
            
            {/* TODO (Your Turn):
                Add a "Logout" button here. 
                When clicked, it should change the 'isLoggedIn' state back to false!
            */}
        </div>
    );
}
