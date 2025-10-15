// src/api/auth.js
import api from './axiosInstance'; // axios.create() + interceptor 포함된 파일

// 로그인
export const login = async (email, password) => {
  const res = await api.post('/users/login', { email, password });
  const { token, user } = res.data;

  // ✅ 토큰 & 사용자 정보 저장
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));

  return { token, user };
};

// 로그아웃
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// 현재 로그인된 사용자 정보 반환
export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const fetchMe = async () => {
  const res = await api.get('/users/me');
  return res.data;
}
