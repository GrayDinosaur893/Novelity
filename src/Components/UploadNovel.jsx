// UploadNovel.jsx
// Question: What is this page for?
// Answer: This is the form where the admin (admin@novelreader.com) can
//         type in a novel's details and send it to the database!

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Upload.css';

export default function UploadNovel() {
    // Question: Why do we need useState here?
    // Answer: We need to remember what the admin types in each field.
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Question: What is useNavigate for?
    // Answer: It lets us redirect the user to a different page in code
    //         (e.g., after saving we can send them to the novel's chapter page).
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault(); // Stop page from refreshing on form submit
        setLoading(true);
        setMessage('');

        try {
            // Question: Why are we sending 'adminEmail' here?
            // Answer: Our backend's requireAdmin middleware checks this value!
            //         If it's not admin@novelreader.com, the server will reject it.
            const response = await fetch('http://localhost:3000/api/novels', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    adminEmail: 'admin@novelreader.com', // The secret admin key!
                    title,
                    author,
                    description,
                    content
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('✅ Novel saved successfully!');
                // Question: What is data.novel._id?
                // Answer: MongoDB automatically gives every saved document a unique ID.
                //         We use it to redirect to the chapter upload page for THIS novel!
                navigate(`/upload/novel/${data.novel._id}/chapter`);
            } else {
                setMessage('❌ Error: ' + data.message);
            }
        } catch (error) {
            setMessage('❌ Could not connect to server!');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-container">
            <div className="upload-card">
                <div className="upload-header">
                    <h1>📖 Upload Novel</h1>
                    <p>Fill in the details below to add a new novel to the database.</p>
                </div>

                <form className="upload-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="novel-title">Title</label>
                        <input
                            id="novel-title"
                            type="text"
                            placeholder="e.g. The Great Adventure"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="novel-author">Author</label>
                        <input
                            id="novel-author"
                            type="text"
                            placeholder="e.g. GrayDinosaur893"
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="novel-description">Description (optional)</label>
                        <textarea
                            id="novel-description"
                            placeholder="A short summary of the novel..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="novel-content">Content / Opening</label>
                        <textarea
                            id="novel-content"
                            placeholder="Write the novel's intro or full content here..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            rows={8}
                            required
                        />
                    </div>

                    <button type="submit" className="upload-button" disabled={loading}>
                        {loading ? 'Saving...' : '📤 Save Novel'}
                    </button>

                    {/* Show success or error message after submission */}
                    {message && <p className="upload-message">{message}</p>}
                </form>
            </div>
        </div>
    );
}
