import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:5001/api',
  timeout: 5000,
  withCredentials: true,  // Required for session cookies
})

export default api
