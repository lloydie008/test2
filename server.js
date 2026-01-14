const express = require('express');
const archiver = require('archiver');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

const extensionFiles = [
  'manifest.json',
  'popup.html',
  'popup.css',
  'popup.js',
  'background-wrapper.js',
  'background.min.js',
  'injector.min.js',
  'keepalive.min.js',
  'validation.js',
  'popup-enhanced.js',
  'background-enhanced.js',
  'session-monitor.js'
];

app.get('/download', (req, res) => {
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename=phcorner-netflix-extension.zip');
  res.setHeader('Cache-Control', 'no-cache');

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(res);

  extensionFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      archive.file(filePath, { name: file });
    }
  });

  const iconsDir = path.join(__dirname, 'icons');
  if (fs.existsSync(iconsDir)) {
    archive.directory(iconsDir, 'icons');
  }

  archive.finalize();
});

app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PHCorner Netflix Extension</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #141414 0%, #1a1a2e 100%);
      color: #fff;
      min-height: 100vh;
      padding: 40px 20px;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
    }
    h1 {
      font-size: 2.5rem;
      margin-bottom: 10px;
      background: linear-gradient(90deg, #e50914, #b20710);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .version { color: #888; margin-bottom: 30px; }
    .card {
      background: rgba(255,255,255,0.05);
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 20px;
      border: 1px solid rgba(255,255,255,0.1);
    }
    h2 { color: #e50914; margin-bottom: 15px; font-size: 1.3rem; }
    p { color: #ccc; line-height: 1.6; margin-bottom: 15px; }
    ul { list-style: none; }
    li { padding: 8px 0; color: #aaa; padding-left: 25px; position: relative; }
    li:before { content: "✓"; position: absolute; left: 0; color: #e50914; }
    .download-btn {
      display: inline-block;
      background: linear-gradient(90deg, #e50914, #b20710);
      color: white;
      padding: 15px 40px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 1.1rem;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .download-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(229, 9, 20, 0.3);
    }
    .steps { counter-reset: step; }
    .steps li { padding-left: 40px; }
    .steps li:before {
      counter-increment: step;
      content: counter(step);
      background: #e50914;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: bold;
    }
    code {
      background: rgba(229, 9, 20, 0.2);
      padding: 2px 8px;
      border-radius: 4px;
      font-family: monospace;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>PHCorner Netflix Extension</h1>
    <p class="version">Version 3.0.0</p>
    
    <div class="card">
      <h2>About This Extension</h2>
      <p>Chrome extension for Netflix access using voucher codes with device management.</p>
      <ul>
        <li>Device limit enforcement per voucher</li>
        <li>Encrypted device tracking</li>
        <li>Per-voucher expiration dates</li>
        <li>Central configuration via database</li>
      </ul>
    </div>

    <div class="card" style="text-align: center;">
      <h2>Download Extension</h2>
      <p>Get the Chrome extension package to install on your browser.</p>
      <a href="/download" class="download-btn">Download Extension (.zip)</a>
    </div>

    <div class="card">
      <h2>Installation Steps</h2>
      <ol class="steps">
        <li>Download the extension zip file above</li>
        <li>Extract the zip to a folder on your computer</li>
        <li>Open Chrome and go to <code>chrome://extensions/</code></li>
        <li>Enable "Developer mode" (toggle in top right)</li>
        <li>Click "Load unpacked" and select the extracted folder</li>
        <li>The extension icon will appear in your toolbar</li>
      </ol>
    </div>

    <div class="card">
      <h2>Requirements</h2>
      <ul>
        <li>Google Chrome browser (or Chromium-based)</li>
        <li>Valid voucher code</li>
        <li>Supabase database configured (see README)</li>
      </ul>
    </div>
  </div>
</body>
</html>
  `);
});

app.use(express.static(__dirname));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
  console.log('Extension download page is ready');
});
