import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Log requests
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        if (res.statusCode >= 400) {
            console.log(`[Request Error] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`);
        }
    });
    next();
});

// Serve static files from the 'dist' directory
app.use(express.static(path.join(__dirname, 'dist')));

// Handle SPA routing - send all requests to index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
