// In-memory event store (replace with persistent DB in production).
const EVENTS = [];

export async function storeEvent(token, eventType, chapter = null) {
  const event = {
    token,
    eventType,
    chapter,
    timestamp: new Date().toISOString(),
  };
  EVENTS.push(event);
  return event;
}

export async function getEventsByToken(token) {
  return EVENTS.filter(e => e.token === token);
}
