// NovelDetail.jsx
// This is a PUBLIC page — anyone can view a novel's chapters and download the PDFs.
// It uses useParams to get the novelId from the URL: /novels/:novelId

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './NovelList.css';

import { Document, Page, pdfjs } from 'react-pdf';

// Setup pdf worker for Vite
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export default function NovelDetail() {
    // useParams reads the novelId from the URL automatically
    const { novelId } = useParams();
    const navigate = useNavigate();

    const [novel, setNovel] = useState(null);
    const [chapters, setChapters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // FIX: State to hold the currently selected chapter's ID for inline viewing
    const [activeChapterId, setActiveChapterId] = useState('');
    const [numPages, setNumPages] = useState(null);

    // Fetch the novel + its chapters when the page loads
    useEffect(() => {
        fetch(`http://localhost:3000/api/novels/${novelId}/chapters`)
            .then(res => {
                if (!res.ok) throw new Error('Novel not found');
                return res.json();
            })
            .then(data => {
                setNovel(data.novel);
                setChapters(data.chapters);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message || 'Could not load this novel.');
                setLoading(false);
            });
    }, [novelId]);

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    // Fix scrolling body when modal is open
    useEffect(() => {
        if (activeChapterId) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [activeChapterId]);

    if (loading) return (
        <div className="novel-list-container">
            <div className="novel-loading">🌿 Loading chapters...</div>
        </div>
    );

    if (error) return (
        <div className="novel-list-container">
            <div className="novel-error">❌ {error}</div>
        </div>
    );

    return (
        <div className="novel-list-container">
            {/* Back button */}
            <button className="back-btn" onClick={() => navigate('/novels')}>
                ← Back to Library
            </button>

            {/* FIX: Wrapped everything in a single, large card (novel-detail-card) as requested */}
            <div className="novel-detail-card">
                
                {/* 1. Novel Details */}
                <div className="novel-detail-header">
                    <h1>📖 {novel.title}</h1>
                    <p className="detail-author">by {novel.author}</p>
                    {novel.description && (
                        <p className="detail-desc"><em>{novel.description}</em></p>
                    )}
                </div>

                {/* FIX: 2. Show the Novel's Content! (This was previously missing and invisible) */}
                <div className="novel-content-section">
                    <h3>About / Opening</h3>
                    {/* We split by newline and map to paragraphs so formatting is preserved */}
                    <div className="novel-content-text">
                        {novel.content.split('\n').map((line, i) => (
                            <p key={i}>{line}</p>
                        ))}
                    </div>
                </div>

                <hr className="novel-divider" />

                {/* 3. Chapter List */}
                <div className="chapter-list-section">
                    <h2>📝 Chapters ({chapters.length})</h2>
                    
                    {chapters.length === 0 ? (
                        <div className="novel-empty">
                            <span>🌱</span>
                            <p>No chapters have been uploaded yet.</p>
                        </div>
                    ) : (
                        <div className="chapter-list">
                            {chapters.map(ch => (
                                <div key={ch._id} className="chapter-card">
                                    <div className="chapter-info">
                                        <span className="chapter-num">Chapter {ch.chapterNumber}</span>
                                        <span className="chapter-title">{ch.chapterTitle}</span>
                                    </div>
                                    <div className="chapter-actions">
                                        <button 
                                            className="read-btn" 
                                            onClick={() => setActiveChapterId(ch._id)}
                                        >
                                            👁️ View Chapter
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* FIX: 4. Professional Fullscreen Chapter Reader (Manga Style) */}
                {activeChapterId && (
                    <div className="pdf-viewer-overlay">
                        <div className="pdf-viewer-container">
                            <div className="pdf-viewer-header">
                                <h3>📖 Reader Mode</h3>
                                <button className="close-pdf-btn" onClick={() => setActiveChapterId('')}>
                                    ❌ Close Reader
                                </button>
                            </div>
                            
                            {/* FIX: react-pdf implementation for infinite scroll & custom scrollbars */}
                            <div className="pdf-content-wrapper">
                                <Document 
                                    file={`http://localhost:3000/api/chapters/${activeChapterId}/pdf`}
                                    onLoadSuccess={onDocumentLoadSuccess}
                                    loading={<div className="novel-loading">Loading PDF...</div>}
                                    error={<div className="novel-error">Failed to load PDF.</div>}
                                >
                                    {Array.from(new Array(numPages || 0), (el, index) => (
                                        <Page 
                                            key={`page_${index + 1}`} 
                                            pageNumber={index + 1} 
                                            renderTextLayer={false} 
                                            renderAnnotationLayer={false}
                                            className="pdf-page"
                                            width={Math.min(window.innerWidth * 0.8, 700)}
                                        />
                                    ))}
                                </Document>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
