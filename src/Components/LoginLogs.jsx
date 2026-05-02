import { useState, useEffect } from 'react';
import './UserProfile.css'; // Reuse existing styles

export default function LoginLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            // Need admin email to authorize request
            const adminEmail = sessionStorage.getItem('userEmail');
            
            const response = await fetch('http://localhost:3000/api/logs', {
                method: 'POST', // Use POST or GET with headers/body
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminEmail })
            });
            
            if (!response.ok) {
                throw new Error("Failed to fetch logs. Are you sure you are an admin?");
            }
            
            const data = await response.json();
            setLogs(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="info-value">Loading logs...</div>;
    if (error) return <div className="message-box error">❌ {error}</div>;

    return (
        <div className="logs-container">
            <h3>Recent Login Activity</h3>
            {logs.length === 0 ? (
                <p>No login activity recorded yet.</p>
            ) : (
                <div className="table-responsive">
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '1rem' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid rgba(139, 195, 74, 0.3)', color: '#aed581' }}>
                                <th style={{ padding: '0.5rem' }}>Time</th>
                                <th style={{ padding: '0.5rem' }}>Username</th>
                                <th style={{ padding: '0.5rem' }}>Email</th>
                                <th style={{ padding: '0.5rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(log => (
                                <tr key={log._id} style={{ borderBottom: '1px solid rgba(139, 195, 74, 0.1)' }}>
                                    <td style={{ padding: '0.5rem', color: '#fff' }}>{new Date(log.timestamp).toLocaleString()}</td>
                                    <td style={{ padding: '0.5rem', color: '#fff' }}>{log.username}</td>
                                    <td style={{ padding: '0.5rem', color: '#fff' }}>{log.email}</td>
                                    <td style={{ padding: '0.5rem', color: log.status === 'Success' ? '#aed581' : '#ff8a80', fontWeight: 'bold' }}>{log.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
