const fs = require('fs');
fetch('http://localhost:3000/api/novels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        adminEmail: 'whybanned893@gmail.com',
        title: 'Test Novel',
        author: 'Test Author',
        content: 'Test Content',
        description: 'Test Desc'
    })
}).then(res => res.json()).then(data => console.log(data)).catch(err => console.error(err));
