import React, { useState, useEffect, useRef } from 'react';
import PeerConnection from './peerConnection.js';
import { generateKeyPair, encryptMessage, decryptMessage } from './encryption.js';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [peerId, setPeerId] = useState('');
  const wsRef = useRef(null);
  const peerRef = useRef(null);
  const keysRef = useRef(null);

  useEffect(() => {
    initializeApp();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const initializeApp = async () => {
    keysRef.current = await generateKeyPair();
    
    wsRef.current = new WebSocket('ws://localhost:8080');
    wsRef.current.onmessage = handleSignalingMessage;
    
    peerRef.current = new PeerConnection(
      (message) => handlePeerMessage(message),
      () => setConnected(true)
    );
    peerRef.current.onIceCandidate = (candidate) => {
      wsRef.current.send(JSON.stringify({ type: 'ice-candidate', candidate }));
    };
  };

  const handleSignalingMessage = async (event) => {
    try {
      let messageData;
      if (typeof event.data === 'string') {
        messageData = event.data;
      } else {
        messageData = await event.data.text();
      }
      const data = JSON.parse(messageData);
      
      switch (data.type) {
        case 'offer':
          const answer = await peerRef.current.createAnswer(data.offer);
          wsRef.current.send(JSON.stringify({ type: 'answer', answer }));
          break;
        case 'answer':
          await peerRef.current.addAnswer(data.answer);
          break;
        case 'ice-candidate':
          await peerRef.current.addIceCandidate(data.candidate);
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Error handling signaling message:', error);
    }
  };

  const handlePeerMessage = async (message) => {
    try {
      // For now, handle as plain text for testing
      setMessages((prev) => [...prev, { text: message, sender: 'peer' }]);
    } catch (error) {
      console.error('Failed to handle peer message:', error);
    }
  };

  const connectToPeer = async () => {
    peerRef.current.createDataChannel();
    const offer = await peerRef.current.createOffer();
    wsRef.current.send(JSON.stringify({ type: 'offer', offer }));
  };

  const sendMessage = async () => {
    if (input && peerRef.current && connected) {
      try {
        // For now, send as plain text for testing
        peerRef.current.send(input);
        setMessages((prev) => [...prev, { text: input, sender: 'self' }]);
        setInput('');
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: '20%', background: '#f0f0f0', padding: '1rem' }}>
        <h3>P2P Chat</h3>
        <div style={{ marginBottom: '1rem' }}>
          Status: {connected ? '🟢 Connected' : '🔴 Disconnected'}
        </div>
        <button 
          onClick={connectToPeer}
          style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
        >
          Connect to Peer
        </button>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', background: '#fff' }}>
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              style={{ 
                margin: '0.5rem 0', 
                padding: '0.5rem', 
                background: msg.sender === 'self' ? '#007bff' : '#e6e6e6',
                color: msg.sender === 'self' ? 'white' : 'black',
                borderRadius: '4px',
                alignSelf: msg.sender === 'self' ? 'flex-end' : 'flex-start',
                maxWidth: '70%'
              }}
            >
              {msg.text || msg}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', padding: '1rem', background: '#ddd' }}>
          <input
            style={{ flex: 1, padding: '0.5rem' }}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
          />
          <button style={{ marginLeft: '0.5rem', padding: '0.5rem 1rem' }} onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
