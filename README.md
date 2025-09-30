# P2P Message App

A secure peer-to-peer messaging application built with WebRTC and end-to-end encryption.

## Features

- Direct peer-to-peer messaging using WebRTC
- End-to-end encryption with RSA-OAEP
- Real-time communication with signaling server
- Responsive React-based UI
- Connection status indicators

## Setup

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Install dependencies:
```bash
npm install
cd client && npm install
```

2. Start the application:
```bash
npm start
```

This will start both the signaling server and the React client.

## Architecture

- **Signaling Server**: WebSocket server for peer discovery and connection setup
- **P2P Layer**: WebRTC data channels for direct peer communication
- **Encryption**: RSA-OAEP for message encryption/decryption
- **UI**: React-based responsive interface

## Usage

1. Open the application in two browser tabs/windows
2. Click "Connect to Peer" in one tab to initiate connection
3. Accept the connection in the other tab
4. Start messaging securely!

## Security

- All messages are encrypted end-to-end using RSA-OAEP
- Key pairs are generated locally in each browser session
- No message content passes through the signaling server