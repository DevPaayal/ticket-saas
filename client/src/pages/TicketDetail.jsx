import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../api/axios';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [agents, setAgents] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (!currentUser) return navigate('/login');
    setUser(currentUser);

    const fetchData = async () => {
      try {
        // Fetch both the ticket details and the chat history simultaneously
        const [ticketRes, messagesRes] = await Promise.all([
          api.get(`/tickets/${id}`),
          api.get(`/messages/${id}`)
        ]);
        setTicket(ticketRes.data);
        setMessages(messagesRes.data);

        // If the user is an admin or agent, fetch the agent list for the assignment dropdown
        if (currentUser.role !== 'customer') {
          const agentsRes = await api.get('/users/agents');
          setAgents(agentsRes.data);
        }
      } catch (err) {
        console.error('Failed to fetch ticket data');
      }
    };
    fetchData();

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socket.emit('joinTicket', id);
    socket.emit('joinWorkspace', currentUser.organizationId);

    socket.on('newMessage', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    // Listen for status or assignment changes
    socket.on('ticketUpdated', (updatedTicket) => {
      if (updatedTicket._id === id) {
        setTicket(updatedTicket);
      }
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
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message');
    }
  };

  const handleUpdateTicket = async (field, value) => {
    try {
      const response = await api.patch(`/tickets/${id}`, { [field]: value });
      setTicket(response.data);
    } catch (err) {
      alert('Failed to update ticket');
    }
  };

  if (!ticket) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '20px auto', padding: '20px', display: 'flex', gap: '20px' }}>
      
      {/* Left Column: Chat Area */}
      <div style={{ flex: 2 }}>
        <button onClick={() => navigate('/tickets')} style={{ marginBottom: '20px' }}>
          &larr; Back to Dashboard
        </button>
        
        <h2>{ticket.title}</h2>
        <p style={{ color: '#aaa', marginBottom: '20px' }}>{ticket.description}</p>
        
        <div style={{ height: '400px', overflowY: 'scroll', border: '1px solid #ccc', padding: '15px', marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {messages.map((msg) => (
            <div key={msg._id} style={{ alignSelf: msg.senderId?._id === user?._id ? 'flex-end' : 'flex-start', background: msg.senderId?._id === user?._id ? '#1f4e3d' : '#3a2a2e', padding: '10px', borderRadius: '8px', maxWidth: '80%' }}>
              <small style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
                {msg.senderId?.name}
              </small>
              {msg.message}
            </div>
          ))}
        </div>

        <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px' }}>
          <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." style={{ flex: 1, padding: '10px' }} />
          <button type="submit" style={{ padding: '10px 20px', background: '#008CBA', color: 'white', border: 'none' }}>Send</button>
        </form>
      </div>

      {/* Right Column: Admin Controls */}
      <div style={{ flex: 1, background: '#242424', border: '1px solid #333', padding: '20px', borderRadius: '8px', height: 'fit-content' }}>
        <h3>Ticket Info</h3>
        <p><strong>Created by:</strong> {ticket.createdBy?.name}</p>
        <p><strong>Priority:</strong> <span style={{ textTransform: 'capitalize' }}>{ticket.priority}</span></p>

        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Status:</label>
            <select 
              value={ticket.status} 
              onChange={(e) => handleUpdateTicket('status', e.target.value)}
              disabled={user?.role === 'customer'}
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {user?.role !== 'customer' && (
            <div>
              <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Assign To:</label>
              <select 
                value={ticket.assignedTo?._id || ''} 
                onChange={(e) => handleUpdateTicket('assignedTo', e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              >
                <option value="">-- Unassigned --</option>
                {agents.map(agent => (
                  <option key={agent._id} value={agent._id}>{agent.name}</option>
                ))}
              </select>
            </div>
          )}

          {user?.role === 'customer' && (
            <p><strong>Assigned To:</strong> {ticket.assignedTo?.name || 'Unassigned'}</p>
          )}
        </div>
      </div>

    </div>
  );
};

export default TicketDetail;