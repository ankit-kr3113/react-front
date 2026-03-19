/**
 * Dispatcher - simple event emitter for WebSocket messages
 */
class Dispatcher {
  constructor() {
    this.listeners = {};
  }

  addListener(type, listener) {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(listener);
  }

  removeListener(type, listener) {
    if (!this.listeners[type]) return;
    this.listeners[type] = this.listeners[type].filter(l => l !== listener);
  }

  dispatch(type, payload) {
    if (this.listeners[type]) {
      this.listeners[type].forEach(listener => {
        try {
          listener(payload);
        } catch (e) {
          console.error('Dispatcher error', e);
        }
      });
    }
  }
}

export { Dispatcher };
