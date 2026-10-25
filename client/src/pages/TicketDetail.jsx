import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../api/axios';

const TicketDetail = () => {
  const { id } = useParams(); // Gets the ticket ID from the URL
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (!currentUser) return navigate('/login');
    setUser(currentUser);

    // Fetch historical messages
    const fetchMessages = async () => {
      try {
        const response = await api.get(`/messages/${id}`);
        setMessages(response.data);
      } catch (err) {
        console.error('Failed to fetch messages');
      }
    };
    fetchMessages();

    // Connect to Socket.io and join this specific ticket's room
    const socket = io('http://localhost:5000');
    socket.emit('joinTicket', id);

    // Listen for new incoming messages
    socket.on('newMessage', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [id, navigate]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await api.post(`/messages/${id}`, { message: newMessage });
      setNewMessage(''); // Clear input
    } catch (err) {
      console.error('Failed to send message');
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '20px auto', padding: '20px' }}>
      <button onClick={() => navigate('/tickets')} style={{ marginBottom: '20px' }}>
        &larr; Back to Dashboard
      </button>
      
      <h2>Ticket Chat</h2>
      
      <div style={{ height: '400px', overflowY: 'scroll', border: '1px solid #ccc', padding: '15px', marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg) => (
          <div key={msg._id} style={{ alignSelf: msg.senderId?._id === user?._id ? 'flex-end' : 'flex-start', background: msg.senderId?._id === user?._id ? '#d1e7dd' : '#f8d7da', padding: '10px', borderRadius: '8px', maxWidth: '80%' }}>
            <small style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
              {msg.senderId?.name}
            </small>
            {msg.message}
          </div>
        ))}
      </div>

      <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          style={{ flex: 1, padding: '10px' }}
        />
        <button type="submit" style={{ padding: '10px 20px', background: '#008CBA', color: 'white', border: 'none' }}>
          Send
        </button>
      </form>
    </div>
  );
};

export default TicketDetail;