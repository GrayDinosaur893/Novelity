// UploadChapter.jsx
// Question: What is this page for?
// Answer: This is where the admin uploads a chapter PDF to a SPECIFIC novel.
//         The novel is identified by its ID in the URL, OR if not provided, 
//         they can pick from a dropdown list!

import { useState, useEffect } from 'react';
// Question: What is useParams?
// Answer: useParams is a React Router hook that reads variables OUT of the URL.
//         For example, if the URL is /upload/novel/abc123/chapter,
//         then useParams gives us { novelId: 'abc123' }.
import { useParams } from 'react-router-dom';
import './Upload.css';

export default function UploadChapter() {
    // Question: How do we know WHICH novel this chapter belongs to?
    // Answer: We try to read the `novelId` directly from the URL using useParams!
    const { novelId: urlNovelId } = useParams();

    // If there is no novelId in the URL, we'll let them select one.
    const [selectedNovelId, setSelectedNovelId] = useState(urlNovelId || '');
    const [novels, setNovels] = useState([]); // To store the list of novels for the dropdown

    const [chapterTitle, setChapterTitle] = useState('');
    const [chapterNumber, setChapterNumber] = useState('');
    // Question: Why do we store 'pdfFile' instead of text content now?
    // Answer: Instead of a textarea, we now have a file picker.
    //         The chosen file is stored here as a File object.
    const [pdfFile, setPdfFile] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Fetch novels if there is no novelId in the URL
    useEffect(() => {
        if (!urlNovelId) {
            fetch('http://localhost:3000/api/novels')
                .then(res => res.json())
                .then(data => {
                    setNovels(data);
                    if (data.length > 0) {
                        setSelectedNovelId(data[0]._id); // Select the first one by default
                    }
                })
                .catch(err => console.error("Failed to fetch novels:", err));
        }
    }, [urlNovelId]);

    const handleFileChange = (e) => {
        // Question: What is e.target.files[0]?
        // Answer: When the user picks a file, the browser puts it in a list.
        //         [0] means "the first (and only) file they selected."
        const file = e.target.files[0];
        if (file && file.type !== 'application/pdf') {
            setMessage('❌ Please select a PDF file only!');
            setPdfFile(null);
            e.target.value = ''; // Clear the file picker
            return;
        }
        setMessage('');
        setPdfFile(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // FIX: Make sure they actually selected a novel before submitting!
        if (!selectedNovelId) {
            setMessage('❌ Please select a novel first!');
            return;
        }
        if (!pdfFile) {
            setMessage('❌ Please select a PDF file first!');
            return;
        }
        setLoading(true);
        setMessage('');

        try {
            // Question: Why are we using FormData instead of JSON.stringify?
            // Answer: JSON can only send TEXT. To send a FILE along with text fields,
            //         we use FormData — it packages everything together like a form submission.
            const formData = new FormData();
            formData.append('adminEmail', 'admin@novelreader.com'); // Admin check!
            formData.append('chapterTitle', chapterTitle);
            formData.append('chapterNumber', chapterNumber);
            // Question: What does 'pdf' mean here?
            // Answer: This is the field name. Our backend's multer looks for a file
            //         named 'pdf'. They MUST match: upload.single('pdf') on server.
            formData.append('pdf', pdfFile);

            // FIX: We use `selectedNovelId` which handles both the URL id and the dropdown selection!
            const url = `http://localhost:3000/api/novels/${selectedNovelId}/chapters`;

            const response = await fetch(url, {
                method: 'POST',
                // Question: Why no 'Content-Type' header this time?
                // Answer: When using FormData, the browser sets it automatically
                //         as 'multipart/form-data' with the correct boundary.
                //         Setting it manually would break the upload!
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(`✅ Chapter ${chapterNumber} PDF saved successfully!`);
                // Clear the form
                setChapterTitle('');
                setChapterNumber('');
                setPdfFile(null);
                // Reset the file input visually
                document.getElementById('chapter-pdf').value = '';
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
                    <h1>📝 Upload Chapter PDF</h1>
                    {urlNovelId
                        ? <p>Adding chapter to Novel ID: <code>{urlNovelId}</code></p>
                        : <p>Upload a chapter PDF to your novel.</p>
                    }
                </div>

                <form className="upload-form" onSubmit={handleSubmit}>
                    
                    {/* FIX: Add a Dropdown to select the novel if URL has no ID */}
                    {!urlNovelId && (
                        <div className="input-group">
                            <label htmlFor="novel-select">Select Novel</label>
                            <select
                                id="novel-select"
                                value={selectedNovelId}
                                onChange={(e) => setSelectedNovelId(e.target.value)}
                                required
                                className="upload-select"
                            >
                                {novels.length === 0 ? (
                                    <option value="">No novels found in database...</option>
                                ) : (
                                    novels.map(novel => (
                                        <option key={novel._id} value={novel._id}>
                                            {novel.title}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>
                    )}

                    <div className="input-group">
                        <label htmlFor="chapter-number">Chapter Number</label>
                        <input
                            id="chapter-number"
                            type="number"
                            placeholder="e.g. 1"
                            value={chapterNumber}
                            onChange={(e) => setChapterNumber(e.target.value)}
                            required
                            min="1"
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="chapter-title">Chapter Title</label>
                        <input
                            id="chapter-title"
                            type="text"
                            placeholder="e.g. The Beginning"
                            value={chapterTitle}
                            onChange={(e) => setChapterTitle(e.target.value)}
                            required
                        />
                    </div>

                    {/* PDF File Input */}
                    <div className="input-group">
                        <label htmlFor="chapter-pdf">Chapter PDF File</label>
                        <div className="pdf-drop-zone">
                            <input
                                id="chapter-pdf"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleFileChange}
                                required
                                className="pdf-input"
                            />
                            <div className="pdf-drop-label">
                                {pdfFile
                                    ? <><span className="pdf-icon">📄</span> {pdfFile.name}</>
                                    : <><span className="pdf-icon">📂</span> Click to choose a PDF</>
                                }
                            </div>
                        </div>
                        {pdfFile && (
                            <p className="pdf-size-hint">
                                File size: {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        )}
                    </div>

                    <button type="submit" className="upload-button" disabled={loading}>
                        {loading ? 'Uploading PDF...' : '📤 Upload Chapter PDF'}
                    </button>

                    {message && <p className="upload-message">{message}</p>}
                </form>
            </div>
        </div>
    );
}
