// src/pages/Login.jsx
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // location.state에서 message 확인
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location]);

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/users/login', {
        email,
        password,
      });
      const token = res.data.token;
      localStorage.setItem('token', token);
      alert('✅ 로그인 성공');

      // returnUrl이 있으면 해당 페이지로, 없으면 디버그 페이지로 이동
      const returnUrl = location.state?.returnUrl || '/debug';
      navigate(returnUrl);
    } catch (err) {
      const msg = err.response?.data?.error || '로그인 실패';
      alert(`❌ ${msg}`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-purple-700 mb-8">🔐 로그인</h2>
        
        {message && (
          <div className="mb-4 p-3 bg-purple-100 text-purple-700 rounded">
            {message}
          </div>
        )}

        <div className="space-y-4">
          <input
            type="email"
            placeholder="hong@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full p-3 bg-blue-50 rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
          />

          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full p-3 bg-blue-50 rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
          />

          <button
            onClick={handleLogin}
            className="w-full p-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition"
          >
            로그인
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
