require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http'); // 1. Import HTTP module
const { Server } = require('socket.io'); // 2. Import Socket.io
const messageRoutes = require('./routes/messageRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const server = http.createServer(app); // 3. Wrap Express with HTTP

// 4. Initialize Socket.io with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// 5. Make 'io' available in all route controllers via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// 6. Handle Socket connections and Rooms
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // When a user logs in, they tell the server which organization they belong to
  socket.on('joinWorkspace', (organizationId) => {
    socket.join(organizationId); // Securely isolates them into a "room"
    console.log(`User ${socket.id} joined workspace: ${organizationId}`);
  });

  socket.on('joinTicket', (ticketId) => {
    socket.join(ticketId);
    console.log(`User ${socket.id} joined ticket: ${ticketId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected successfully'))
  .catch((err) => console.log('MongoDB Connection Error: ', err));

const PORT = process.env.PORT || 5000;

// 7. IMPORTANT: Change app.listen to server.listen
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});