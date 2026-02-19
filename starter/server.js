const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// ========================================
// Task 5 - Error Handling
// ========================================
function handle404(res) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
}

function handleServerError(res, err) {
    console.error('Server Error:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('500 Internal Server Error');
}

// ========================================
// Task 3 - Serve HTML Files (Helper function)
// ========================================
function serveFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                handle404(res);
            } else {
                handleServerError(res, err);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        }
    });
}

const server = http.createServer((req, res) => {
    // ========================================
    // Task 4 - Serve CSS Files
    // ========================================
    if (req.url.startsWith('/styles/')) {
        // Path traversal security check
        if (req.url.includes('..')) {
            return handle404(res);
        }
        
        // LISÄTTY 'public' polkuun
        const cssPath = path.join(__dirname, 'public', req.url);
        return serveFile(res, cssPath, 'text/css');
    }

    // ========================================
    // Task 2 - Add Routing
    // ========================================
    switch (req.url) {
        case '/':
            serveFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
            break;
        case '/about':
            serveFile(res, path.join(__dirname, 'public', 'about.html'), 'text/html');
            break;
        case '/contact':
            serveFile(res, path.join(__dirname, 'public', 'contact.html'), 'text/html');
            break;
        
        case '/api/time':
            res.writeHead(200, { 'Content-Type': 'application/json' });
            const timeData = {
                currentTime: new Date().toISOString()
            };
            res.end(JSON.stringify(timeData));
            break;

        default:
            handle404(res); 
            break;
    }
});

// ========================================
// Task 1 - Start the Server
// ========================================
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    
    console.log('Available routes:');
    console.log('  GET /              -> index.html');
    console.log('  GET /about         -> about.html');
    console.log('  GET /contact       -> contact.html');
    console.log('  GET /styles/*.css  -> CSS files');
});