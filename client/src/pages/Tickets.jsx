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
        else { setError('Failed to load tickets.'); setLoading(false); }
      }
    };

    fetchTickets();

    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    if (!currentUser || !currentUser.organizationId) return;

    setUser(currentUser);

    const socket = io('http://localhost:5000');

    socket.emit('joinWorkspace', currentUser.organizationId);

    socket.on('newTicket', (newTicket) => {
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
  if (error) return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: '0' }}>Workspace Tickets</h2>
          {/* Display the user role below the title */}
          {user && (
            <small style={{ color: '#666', textTransform: 'uppercase', fontWeight: 'bold' }}>
              Logged in as: {user.role}
            </small>
          )}
        </div>
        <div>
          {/* Toggle the form visibility */}
          <button 
            onClick={() => setShowForm(!showForm)} 
            style={{ marginRight: '10px', background: '#4CAF50', color: 'white', border: 'none', padding: '5px 10px' }}
          >
            {showForm ? 'Cancel' : '+ New Ticket'}
          </button>
          <button onClick={handleLogout} style={{ background: '#f44336', color: 'white', border: 'none', padding: '5px 10px' }}>
            Logout
          </button>
        </div>
      </div>

      {/* The Create Ticket Form */}
      {showForm && (
        <form onSubmit={handleCreateTicket} style={{ background: '#f0f0f0', padding: '15px', borderRadius: '8px', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3>Create a New Ticket</h3>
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
          <button type="submit" style={{ background: '#008CBA', color: 'white', border: 'none', padding: '8px', cursor: 'pointer' }}>
            Submit Ticket
          </button>
        </form>
      )}

      {tickets.length === 0 ? (
        <p style={{ marginTop: '20px' }}>No tickets found for your organization yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
          {tickets.map((ticket) => (
            <div key={ticket._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>{ticket.title}</h3>
                <Link to={`/tickets/${ticket._id}`} style={{ padding: '5px 10px', background: '#e0e0e0', textDecoration: 'none', color: 'black', borderRadius: '4px' }}>
                  Open Ticket &rarr;
                </Link>
              </div>
              
              <div style={{ display: 'flex', gap: '15px', fontSize: '0.9em', backgroundColor: '#f9f9f9', padding: '8px', borderRadius: '4px' }}>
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