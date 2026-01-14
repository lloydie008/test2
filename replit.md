# PHCorner Netflix Extension

## Overview
This is a Chrome browser extension project for Netflix access using voucher codes with device management. The extension is designed to be installed in Chrome via `chrome://extensions`.

## Project Type
**Chrome Extension** - This is not a traditional web application. The server.js file provides a download page for users to get the extension package.

## Current State
- All extension files are in place and ready to use
- A simple Express server provides a landing page and extension download functionality
- The extension can be downloaded as a zip file from the web interface

## Project Structure
```
/
├── server.js              # Express server for download page
├── manifest.json          # Chrome extension manifest (v3)
├── popup.html            # Extension popup UI
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── popup-enhanced.js     # Enhanced popup with device checking
├── background-wrapper.js # Background script wrapper
├── background.min.js     # Minified background script
├── background-enhanced.js # Enhanced background features
├── injector.min.js       # Content script for Netflix
├── keepalive.min.js      # Keep-alive content script
├── validation.js         # Voucher validation logic
├── session-monitor.js    # Session monitoring
├── SIMPLE_SETUP.sql      # Database setup for Supabase
├── FRESH_START_SETUP.sql # Fresh database setup
└── README.md             # Documentation
```

## Running the Project
The server runs on port 5000 and provides:
- `/` - Landing page with extension info
- `/download` - Downloads the extension as a zip file

## Database
The extension uses Supabase as its backend. See `SIMPLE_SETUP.sql` for database schema.

## Installation (for end users)
1. Download the extension from the web interface
2. Extract the zip file
3. Go to `chrome://extensions/` in Chrome
4. Enable Developer mode
5. Click "Load unpacked" and select the extracted folder

## Recent Changes
- January 13, 2026: Set up Replit environment with Express server for extension distribution
