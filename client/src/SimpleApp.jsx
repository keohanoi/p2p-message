import React, { useState, useEffect, useRef } from 'react';

function SimpleApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [userId] = useState(Math.random().toString(36).substring(7));
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    wsRef.current = new WebSocket('ws://localhost:8080');
    
    wsRef.current.onopen = () => {
      setConnected(true);
      // Register user
      wsRef.current.send(JSON.stringify({ type: 'register', userId }));
    };
    
    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'message':
            if (data.userId !== userId) {
              setMessages((prev) => [...prev, { 
                text: data.message, 
                sender: 'peer', 
                userId: data.userId,
                targetUserId: data.targetUserId,
                isDirect: !!data.targetUserId
              }]);
            }
            break;
          case 'users-list':
            setOnlineUsers(data.users.filter(id => id !== userId));
            break;
          case 'user-joined':
            if (data.userId !== userId) {
              setOnlineUsers(prev => [...prev, data.userId]);
            }
            break;
          case 'user-left':
            setOnlineUsers(prev => prev.filter(id => id !== data.userId));
            if (selectedUser === data.userId) {
              setSelectedUser(null);
            }
            break;
          default:
            break;
        }
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };
    
    wsRef.current.onclose = () => {
      setConnected(false);
    };
    
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [userId]);

  const sendMessage = () => {
    if (input && wsRef.current && connected) {
      const messageData = {
        type: 'message',
        message: input,
        userId: userId,
        targetUserId: selectedUser
      };
      wsRef.current.send(JSON.stringify(messageData));
      setMessages((prev) => [...prev, { 
        text: input, 
        sender: 'self', 
        targetUserId: selectedUser,
        isDirect: !!selectedUser
      }]);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ width: '25%', background: '#f8f9fa', padding: '1rem', borderRight: '1px solid #dee2e6' }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#495057' }}>P2P Chat</h3>
        <div style={{ marginBottom: '1rem', padding: '0.5rem', background: connected ? '#d4edda' : '#f8d7da', borderRadius: '4px' }}>
          Status: {connected ? '🟢 Connected' : '🔴 Disconnected'}
        </div>
        <div style={{ fontSize: '0.8rem', color: '#6c757d', marginBottom: '1rem' }}>
          Your ID: {userId}
        </div>
        
        <div style={{ marginBottom: '1rem' }}>
          <button 
            onClick={() => setSelectedUser(null)}
            style={{
              width: '100%',
              padding: '0.5rem',
              background: !selectedUser ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              marginBottom: '0.5rem',
              cursor: 'pointer'
            }}
          >
            💬 Global Chat
          </button>
        </div>
        
        <h4 style={{ margin: '0 0 0.5rem 0', color: '#495057', fontSize: '0.9rem' }}>
          Online Users ({onlineUsers.length})
        </h4>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {onlineUsers.map((user) => (
            <div
              key={user}
              onClick={() => setSelectedUser(user)}
              style={{
                padding: '0.5rem',
                background: selectedUser === user ? '#007bff' : '#e9ecef',
                color: selectedUser === user ? 'white' : '#495057',
                borderRadius: '4px',
                marginBottom: '0.25rem',
                cursor: 'pointer',
                fontSize: '0.8rem',
                transition: 'background-color 0.2s'
              }}
            >
              👤 {user}
            </div>
          ))}
          {onlineUsers.length === 0 && (
            <div style={{ fontSize: '0.8rem', color: '#6c757d', textAlign: 'center', padding: '1rem' }}>
              No other users online
            </div>
          )}
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ 
          padding: '1rem', 
          background: '#007bff', 
          color: 'white', 
          borderBottom: '1px solid #dee2e6',
          textAlign: 'center'
        }}>
          <h4 style={{ margin: 0 }}>
            {selectedUser ? `💬 Direct chat with ${selectedUser}` : '🌐 Global Chat'}
          </h4>
        </div>
        <div style={{ 
          flex: 1, 
          padding: '1rem', 
          overflowY: 'auto', 
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          {messages.filter(msg => {
            if (selectedUser) {
              return (msg.userId === selectedUser && msg.isDirect) || 
                     (msg.sender === 'self' && msg.targetUserId === selectedUser);
            } else {
              return !msg.isDirect;
            }
          }).length === 0 && (
            <div style={{ color: '#6c757d', textAlign: 'center', marginTop: '2rem' }}>
              {selectedUser 
                ? `No messages with ${selectedUser} yet. Start the conversation!`
                : 'Open another tab and start chatting!'
              }
            </div>
          )}
          {messages.filter(msg => {
            if (selectedUser) {
              return (msg.userId === selectedUser && msg.isDirect) || 
                     (msg.sender === 'self' && msg.targetUserId === selectedUser);
            } else {
              return !msg.isDirect;
            }
          }).map((msg, idx) => (
            <div 
              key={idx} 
              style={{ 
                padding: '0.75rem', 
                background: msg.sender === 'self' ? '#007bff' : '#e9ecef',
                color: msg.sender === 'self' ? 'white' : '#495057',
                borderRadius: '8px',
                alignSelf: msg.sender === 'self' ? 'flex-end' : 'flex-start',
                maxWidth: '70%',
                wordWrap: 'break-word',
                position: 'relative'
              }}
            >
              {msg.isDirect && (
                <div style={{ 
                  fontSize: '0.6rem', 
                  opacity: 0.7, 
                  marginBottom: '0.25rem',
                  fontStyle: 'italic'
                }}>
                  🔒 Direct message
                </div>
              )}
              {msg.userId && msg.sender !== 'self' && (
                <div style={{ fontSize: '0.7rem', opacity: 0.8, marginBottom: '0.25rem' }}>
                  {msg.userId}
                </div>
              )}
              {msg.text}
            </div>
          ))}
        </div>
        <div style={{ 
          display: 'flex', 
          padding: '1rem', 
          background: '#f8f9fa',
          borderTop: '1px solid #dee2e6',
          gap: '0.5rem'
        }}>
          <input
            style={{ 
              flex: 1, 
              padding: '0.75rem',
              border: '1px solid #ced4da',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={selectedUser ? `Message ${selectedUser}...` : "Type a message..."}
            disabled={!connected}
          />
          <button 
            style={{ 
              padding: '0.75rem 1.5rem',
              background: connected ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: connected ? 'pointer' : 'not-allowed'
            }} 
            onClick={sendMessage}
            disabled={!connected || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default SimpleApp;