import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

jest.mock('../peerConnection.js');
jest.mock('../encryption.js');

Object.defineProperty(window, 'WebSocket', {
  writable: true,
  value: jest.fn(() => ({
    send: jest.fn(),
    close: jest.fn(),
    onmessage: null,
    readyState: 1
  }))
});

test('renders P2P Chat interface', () => {
  render(<App />);
  expect(screen.getByText('P2P Chat')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Type a message...')).toBeInTheDocument();
  expect(screen.getByText('Connect to Peer')).toBeInTheDocument();
});

test('shows connection status', () => {
  render(<App />);
  expect(screen.getByText(/Status:/)).toBeInTheDocument();
  expect(screen.getByText(/Disconnected/)).toBeInTheDocument();
});

test('allows typing in message input', () => {
  render(<App />);
  const input = screen.getByPlaceholderText('Type a message...');
  fireEvent.change(input, { target: { value: 'Hello World' } });
  expect(input.value).toBe('Hello World');
});