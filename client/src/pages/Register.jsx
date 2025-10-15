import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth';

function App() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    try {
      // 1. 회원가입 요청
      await axios.post('http://localhost:5000/api/users', { name, email, password });
      
      // 2. 회원가입 성공 메시지
      alert('✅ 사용자 등록 성공\n로그인을 진행합니다.');
      
      // 3. 자동 로그인
      await login(email, password);
      
      // 4. 메인 페이지로 이동
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.error || '알 수 없는 오류가 발생했습니다.';
      alert(`등록 실패: ${message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6 text-purple-700">👤 사용자 등록</h1>

      <input
        placeholder="이름"
        value={name}
        onChange={e => setName(e.target.value)}
        className="border px-4 py-2 rounded mb-2 w-full max-w-md"
      />

      <input
        placeholder="이메일"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="border px-4 py-2 rounded mb-2 w-full max-w-md"
      />

      <input
        placeholder="비밀번호"
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        className="border px-4 py-2 rounded mb-4 w-full max-w-md"
      />

      <button
        onClick={handleSubmit}
        className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700"
      >
        사용자 등록
      </button>
    </div>
  );
}

export default App;
