const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}

const appEvents = new AppEventEmitter();

// Register listeners for core system events
appEvents.on('user:signup', (data) => {
  console.log(`[Event: user:signup] New user registered -> Username: ${data.username}, Email: ${data.email}, ID: ${data._id || data.id}`);
});

appEvents.on('user:login', (data) => {
  console.log(`[Event: user:login] User logged in -> Email: ${data.email}, Timestamp: ${new Date().toISOString()}`);
});

appEvents.on('note:created', (data) => {
  console.log(`[Event: note:created] Note created -> Title: "${data.title}", Owner: ${data.owner}`);
});

appEvents.on('note:updated', (data) => {
  console.log(`[Event: note:updated] Note updated -> ID: ${data._id}, Title: "${data.title}"`);
});

appEvents.on('note:deleted', (data) => {
  console.log(`[Event: note:deleted] Note deleted -> ID: ${data._id}`);
});

appEvents.on('chat:message', (data) => {
  console.log(`[Event: chat:message] [${data.room}] ${data.sender}: ${data.message}`);
});

module.exports = appEvents;
