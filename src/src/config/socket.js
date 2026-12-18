const { Server } = require('socket.io');

let io;
let onlineUsers = 0;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  io.on('connection', (socket) => {
    onlineUsers++;
    io.emit('online_users', onlineUsers);
    console.log("User connected (${socket.id}). Online: ${onlineUsers}");

    socket.on('disconnect', () => {
      onlineUsers = Math.max(0, onlineUsers - 1);
      io.emit('online_users', onlineUsers);
      console.log("User disconnected (${socket.id}). Online: ${onlineUsers}");
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io is not initialized!');
  }
  return io;
};

module.exports = { initSocket, getIO };