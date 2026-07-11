import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');
const postsDir = path.resolve(rootDir, 'blog/posts');

const app = express();
const PORT = 3001;

app.use(express.json());

// Serve the admin UI HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Create URL friendly slug
function createSlug(title) {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
}

// API endpoint to publish post
app.post('/api/publish', (req, res) => {
    const { title, description, category, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required' });
    }

    try {
        const slug = createSlug(title);
        const date = new Date().toISOString().split('T')[0];
        const filePath = path.join(postsDir, `${slug}.md`);

        // Create the markdown file with frontmatter
        const markdownContent = `---
title: "${title.replace(/"/g, '\\"')}"
description: "${description.replace(/"/g, '\\"')}"
category: "${category}"
date: "${date}"
author: "Admin"
---

${content}
`;

        // Ensure directory exists
        if (!fs.existsSync(postsDir)) {
            fs.mkdirSync(postsDir, { recursive: true });
        }

        // Save file
        fs.writeFileSync(filePath, markdownContent, 'utf8');

        // Run the blog generator script
        const generatorScript = path.join(rootDir, 'scripts/blog_generator.js');
        
        exec(`node "${generatorScript}"`, { cwd: rootDir }, (error, stdout, stderr) => {
            if (error) {
                console.error(`Generator error: ${error.message}`);
                return res.status(500).json({ error: 'Failed to run blog generator' });
            }
            console.log(stdout);
            res.json({ success: true, message: 'Post published and site generated successfully' });
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error while saving file' });
    }
});

app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Blog Admin Dashboard is running!`);
    console.log(`👉 Open http://localhost:${PORT} in your browser`);
    console.log(`======================================================\n`);
});
