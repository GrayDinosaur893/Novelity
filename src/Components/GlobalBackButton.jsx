import { useNavigate, useLocation } from 'react-router-dom';

export default function GlobalBackButton() {
    const navigate = useNavigate();
    const location = useLocation();

    // Do not show the back button on the Home page or Login page
    if (location.pathname === '/' || location.pathname === '/login') {
        return null;
    }

    return (
        <div style={{
            padding: '0.8rem 2.5rem',
            background: 'linear-gradient(to bottom, rgba(27, 58, 31, 0.4), transparent)',
            borderBottom: '1px solid rgba(139, 195, 74, 0.1)',
            display: 'flex',
            alignItems: 'center',
            marginBottom: '-2rem' // Pull content up slightly
        }}>
            <button 
                onClick={() => navigate(-1)}
                title="Go back to the previous page"
                style={{
                    background: 'rgba(139, 195, 74, 0.15)',
                    border: '1px solid rgba(139, 195, 74, 0.3)',
                    color: '#c8e6a0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.4rem 1rem',
                    borderRadius: '8px',
                    fontFamily: '"Lato", sans-serif',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}
                onMouseOver={(e) => {
                    e.currentTarget.style.background = 'rgba(139, 195, 74, 0.3)';
                    e.currentTarget.style.color = '#fff';
                    e.currentTarget.style.borderColor = '#8bc34a';
                }}
                onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(139, 195, 74, 0.15)';
                    e.currentTarget.style.color = '#c8e6a0';
                    e.currentTarget.style.borderColor = 'rgba(139, 195, 74, 0.3)';
                }}
            >
                ⬅ Go Back
            </button>
        </div>
    );
}
