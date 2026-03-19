import { Dispatcher } from './Dispatcher.js';

const WS_URL = 'ws://localhost:1443';

const WEBSOCKET_MESSAGE_TYPES = {
  AUTHENTICATION: { CONNECTED: 'authenticate.connected' },
  ALARM: { ARMED: 'alarm.armed', PARTIALLY_ARMED: 'alarm.partially-armed', ARMING: 'alarm.arming' },
  JOB: { UPDATED: 'job.updated' },
  DEVICE: { 
    NEW_STATE: 'device.new-state',
    NEW_STRING_STATE: 'device.new-string-state'
  }
};

const ERROR_MESSAGES = {
  INVALID_ACCESS_TOKEN: 'INVALID_ACCESS_TOKEN'
};

class Session {
  constructor() {
    this.user = null;
    this.profilePicture = null;
    this.initialized = false;
    this.dispatcher = new Dispatcher();
    this.websocketConnected = false;
    this.websocketOpened = false;
    this.ws = null;
    this.refreshAccessToken = null;
  }

  setRefreshAccessTokenFunction(fn) {
    this.refreshAccessToken = fn;
  }

  init() {
    if (this.initialized) return null;
    const user = this.getUser();
    if (user && user.access_token) {
      this.connect();
      this.initialized = true;
    }
  }

  reset() {
    this.user = null;
    this.profilePicture = null;
    this.initialized = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    localStorage.clear();
  }

  isConnected() {
    return this.user !== null;
  }

  connect() {
    if (this.ws && this.ws.close) {
      this.ws.close();
    }
    this.ws = new WebSocket(WS_URL);
    this.ws.onopen = () => {
      this.websocketOpened = true;
      this.ws.send(
        JSON.stringify({
          type: 'authenticate.request',
          payload: { accessToken: this.user.access_token }
        })
      );
      this.ws.onmessage = e => {
        const { type, payload } = JSON.parse(e.data);
        if (type === WEBSOCKET_MESSAGE_TYPES.AUTHENTICATION.CONNECTED) {
          this.websocketConnected = true;
          this.dispatcher.dispatch('websocket.connected', { connected: true });
        }
        this.dispatcher.dispatch(type, payload);
      };
    };
    this.ws.onerror = () => {};
    this.ws.onclose = e => {
      if (this.websocketOpened) {
        this.websocketOpened = false;
        this.websocketConnected = false;
        this.dispatcher.dispatch('websocket.connected', { connected: false });
        if (e.reason === ERROR_MESSAGES.INVALID_ACCESS_TOKEN) {
          delete this.user.access_token;
          this.saveUser(this.user);
          if (this.refreshAccessToken) this.refreshAccessToken();
        } else if (e.code !== 1005 && e.code !== 1000) {
          setTimeout(() => this.connect(), 1000);
        }
      }
    };
  }

  getUser() {
    if (this.user) return this.user;
    const data = localStorage.getItem('user');
    if (data) this.user = JSON.parse(data);
    return this.user;
  }

  saveUser(user) {
    const merged = Object.assign({}, this.user, user);
    this.user = merged;
    localStorage.setItem('user', JSON.stringify(merged));
  }

  getAccessToken() {
    const user = this.getUser();
    return user ? user.access_token : null;
  }

  getRefreshToken() {
    const user = this.getUser();
    return user ? user.refresh_token : null;
  }

  setAccessToken(accessToken) {
    const newUser = Object.assign({}, this.user, { access_token: accessToken });
    this.saveUser(newUser);
  }

  getProfilePicture() {
    if (this.profilePicture) return this.profilePicture;
    const data = localStorage.getItem('profile_picture');
    if (data) this.profilePicture = data;
    return this.profilePicture;
  }

  saveProfilePicture(pic) {
    this.profilePicture = pic;
    localStorage.setItem('profile_picture', pic);
  }
}

export { Session };
