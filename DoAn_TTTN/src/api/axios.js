import axios from 'axios';

const instance = axios.create({
  baseURL: 'http://localhost:2602/api'
});

export default instance;