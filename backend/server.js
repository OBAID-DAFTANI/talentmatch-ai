require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const messageRoutes = require('./routes/messageRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const profileRoutes = require('./routes/profileRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const Message = require('./models/Message');

connectDB();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'talentmatch-ai-backend' });
});

// --- Socket.io real-time chat setup ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || '*' }
});

io.on('connection', (socket) => {
  socket.on('join', (userId) => {
    socket.join(userId); // each user joins a room keyed by their own id
  });

  socket.on('sendMessage', async (data) => {
    const { senderId, receiverId, content, relatedJob } = data;
    const conversationId = [senderId, receiverId].sort().join('_');

    const message = await Message.create({
      conversationId,
      sender: senderId,
      receiver: receiverId,
      relatedJob: relatedJob || null,
      content
    });

    io.to(receiverId).emit('receiveMessage', message);
    io.to(senderId).emit('receiveMessage', message); // echo back to sender for UI sync
  });

  socket.on('disconnect', () => {
    // room membership cleans up automatically
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`TalentMatch AI backend running on port ${PORT}`);
});

module.exports = { app, io };
