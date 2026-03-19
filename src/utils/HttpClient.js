import axios from 'axios';

const API_URL = 'http://localhost:1443';
const MAX_RETRY = 3;
const DEFAULT_SCOPES = ['dashboard:read', 'dashboard:write'];

export class HttpClient {
  constructor(session, apiScopes = DEFAULT_SCOPES) {
    this.session = session;
    this.apiUrl = API_URL;
    this.apiScopes = apiScopes;
    this.pendingRequests = new Map();
    session.setRefreshAccessTokenFunction(this.refreshAccessToken.bind(this));
  }

  getHeaders() {
    const headers = {};
    const token = this.session.getAccessToken();
    if (token) headers.authorization = `Bearer ${token}`;
    return headers;
  }

  async refreshAccessToken() {
    const { data } = await axios({
      baseURL: this.apiUrl,
      url: '/api/v1/access_token',
      method: 'post',
      data: {
        refresh_token: this.session.getRefreshToken(),
        scope: this.apiScopes
      }
    });
    this.session.setAccessToken(data.access_token);
    this.session.connect();
  }

  async executeQuery(method, url, query, body, retryCount = 0) {
    if (retryCount > MAX_RETRY) {
      this.session.reset();
      throw new Error('MAX_RETRY_EXCEEDED');
    }
    try {
      const { data } = await axios({
        baseURL: this.apiUrl,
        url,
        method,
        params: query,
        data: body,
        headers: this.getHeaders()
      });
      return data;
    } catch (e) {
      if (
        e.response &&
        e.response.status === 401 &&
        e.response.data.message !== 'TABLET_IS_LOCKED'
      ) {
        await this.refreshAccessToken();
        return this.executeQuery(method, url, query, body, retryCount + 1);
      }
      throw e;
    }
  }

  async get(url, query) {
    const cacheKey = `${url}?${query ? JSON.stringify(query) : ''}`;
    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey);
    }
    const promise = this.executeQuery('get', url, query);
    this.pendingRequests.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  async post(url, body) {
    return this.executeQuery('post', url, {}, body);
  }

  async patch(url, body) {
    return this.executeQuery('patch', url, {}, body);
  }

  async delete(url) {
    return this.executeQuery('delete', url);
  }
}
