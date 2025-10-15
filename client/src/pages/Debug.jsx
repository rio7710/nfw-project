// client/src/pages/Debug.jsx

import { useEffect, useState } from 'react';

const Debug = () => {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null); // ✅ 에러 상태 추가

  useEffect(() => {
    const accessToken = localStorage.getItem('token'); // ✅ 로컬스토리지에서 토큰 가져오기
    setToken(accessToken);

    const fetchUser = async () => {
      try {
        const res = await fetch('/api/users/me', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }), // ✅ 토큰이 있을 때만 추가
          },
        });

        if (!res.ok) {
          throw new Error(`HTTP 오류! 상태: ${res.status}`);
        }

        const data = await res.json();
        setUser(data);
  
        setError(null); // ✅ 에러 초기화
        console.log('✅ 사용자 정보:', data);
      } catch (err) {
        console.error('❌ 사용자 정보 불러오기 실패:', err);
        setUser(null);
        setError(err.message);
      }
    };

    if (accessToken) {
      fetchUser();
    }
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">🔍 디버그 페이지</h1>

      <div className="mb-4">
        <h2 className="font-semibold">🪪 액세스 토큰</h2>
        <pre className="bg-gray-100 p-2 rounded text-xs break-all">
          {token || '❌ 토큰 없음'}
        </pre>
      </div>

      <div>
        <h2 className="font-semibold">🙍 사용자 정보</h2>
        <pre className="bg-gray-100 p-2 rounded text-sm">
          {error
            ? `🚫 오류: ${error}`
            : user
            ? JSON.stringify(user, null, 2)
            : '⏳ 불러오는 중...'}
        </pre>
      </div>
    </div>
  );
};

export default Debug;
