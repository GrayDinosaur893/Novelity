const fs = require('fs');
// Create a dummy PDF file
fs.writeFileSync('dummy.pdf', 'dummy content');

const formData = new FormData();
formData.append('adminEmail', 'whybanned893@gmail.com');
formData.append('chapterTitle', 'Test Chapter');
formData.append('chapterNumber', '1');
// We can't use FormData with a simple string file path in fetch easily without Blob
// Let's use node-fetch or native fetch with Blob
const fileBlob = new Blob([fs.readFileSync('dummy.pdf')], { type: 'application/pdf' });
formData.append('pdf', fileBlob, 'dummy.pdf');

fetch('http://localhost:3000/api/novels/69f56b33cf746f8078b89126/chapters', {
    method: 'POST',
    body: formData
}).then(res => res.json()).then(data => console.log(data)).catch(err => console.error(err));
