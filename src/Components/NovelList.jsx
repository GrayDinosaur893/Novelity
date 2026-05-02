// NovelList.jsx
// This is a PUBLIC page — anyone can see it, no login needed!
// It fetches all novels from the backend and displays them as cards.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './NovelList.css';

export default function NovelList() {
    // State to hold the list of novels we get from the backend
    const [novels, setNovels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // useEffect runs once when the page loads — it fetches all novels
    useEffect(() => {
        fetch('http://localhost:3000/api/novels')
            .then(res => res.json())
            .then(data => {
                setNovels(data);
                setLoading(false);
            })
            .catch(() => {
                setError('Could not load novels. Is the server running?');
                setLoading(false);
            });
    }, []); // The empty [] means "run this only once, when the component first appears"

    if (loading) return (
        <div className="novel-list-container">
            <div className="novel-loading">🌿 Loading novels...</div>
        </div>
    );

    if (error) return (
        <div className="novel-list-container">
            <div className="novel-error">❌ {error}</div>
        </div>
    );

    return (
        <div className="novel-list-container">
            <div className="novel-list-header">
                <h1>📚 Novel Library</h1>
                <p>Explore all available novels. Click one to read its chapters.</p>
            </div>

            {novels.length === 0 ? (
                <div className="novel-empty">
                    <span>🌱</span>
                    <p>No novels have been added yet. Check back soon!</p>
                </div>
            ) : (
                <div className="novel-grid">
                    {novels.map(novel => (
                        <div
                            key={novel._id}
                            className="novel-card"
                            onClick={() => navigate(`/novels/${novel._id}`)}
                        >
                            <div className="novel-card-icon">📖</div>
                            <h2 className="novel-card-title">{novel.title}</h2>
                            <p className="novel-card-author">by {novel.author}</p>
                            {novel.description && (
                                <p className="novel-card-desc">{novel.description}</p>
                            )}
                            <span className="novel-card-date">
                                {new Date(novel.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric', month: 'long', day: 'numeric'
                                })}
                            </span>
                            <div className="novel-card-cta">Read Chapters →</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
