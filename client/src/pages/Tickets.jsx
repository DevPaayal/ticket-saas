import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../api/axios';

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('low');

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await api.get('/tickets');
        setTickets(response.data);
        setLoading(false);
      } catch (err) {
        if (err.response?.status === 401) handleLogout();
        else {
          setError('Failed to load tickets.');
          setLoading(false);
        }
      }
    };

    fetchTickets();

    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (!currentUser || !currentUser.organizationId) return;

    setUser(currentUser);

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socket.emit('joinWorkspace', currentUser.organizationId);

    socket.on('newTicket', (newTicket) => {
      // Keep RBAC intact in real-time: customers only see their own tickets
      if (currentUser.role === 'customer' && newTicket.createdBy !== currentUser._id) {
        return;
      }
      setTickets((prevTickets) => [newTicket, ...prevTickets]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tickets', {
        title,
        description,
        priority
      });

      setTitle('');
      setDescription('');
      setPriority('low');
      setShowForm(false);
    } catch (err) {
      alert('Failed to create ticket. Please try again.');
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading tickets...</div>;
  if (error) return <div style={{ padding: '20px', color: '#ff6b6b' }}>{error}</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid #333'
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 4px 0' }}>Workspace Tickets</h2>
          {user && (
            <small style={{ color: '#aaa', textTransform: 'uppercase', fontWeight: 'bold' }}>
              Logged in as: {user.role}
            </small>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{ background: '#4CAF50', color: 'white', border: 'none', padding: '8px 14px' }}
          >
            {showForm ? 'Cancel' : '+ New Ticket'}
          </button>
          <button
            onClick={handleLogout}
            style={{ background: '#f44336', color: 'white', border: 'none', padding: '8px 14px' }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Create Ticket Form */}
      {showForm && (
        <form
          onSubmit={handleCreateTicket}
          style={{
            background: '#242424',
            border: '1px solid #333',
            padding: '18px',
            borderRadius: '8px',
            marginBottom: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <h3 style={{ margin: 0 }}>Create a New Ticket</h3>
          <input
            type="text"
            placeholder="Ticket Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            placeholder="Describe the issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            required
          />
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <button
            type="submit"
            style={{ background: '#008CBA', color: 'white', border: 'none', padding: '10px' }}
          >
            Submit Ticket
          </button>
        </form>
      )}

      {/* Ticket List */}
      {tickets.length === 0 ? (
        <p style={{ color: '#aaa' }}>No tickets found for your organization yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {tickets.map((ticket) => (
            <div
              key={ticket._id}
              style={{
                background: '#242424',
                border: '1px solid #333',
                padding: '16px',
                borderRadius: '8px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '12px'
                }}
              >
                <h3 style={{ margin: 0 }}>{ticket.title}</h3>
                <Link
                  to={`/tickets/${ticket._id}`}
                  style={{
                    padding: '6px 12px',
                    background: '#3a3a3a',
                    textDecoration: 'none',
                    color: '#f5f5f5',
                    borderRadius: '6px',
                    fontSize: '0.9em',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Open Ticket &rarr;
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  fontSize: '0.9em',
                  backgroundColor: '#1e1e1e',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  color: '#ccc'
                }}
              >
                <span><strong>Status:</strong> {ticket.status}</span>
                <span><strong>Priority:</strong> {ticket.priority}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tickets;