// client/src/components/Navbar.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [tokenInfo, setTokenInfo] = useState(null);

  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      
      if (!token || !userStr) {
        setIsLoggedIn(false);
        setUserInfo(null);
        return;
      }

      try {
        // 토큰 정보 디코딩
        const [header, payload] = token.split('.');
        const decodedPayload = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
        setTokenInfo(decodedPayload);
        setIsLoggedIn(true);

        // 저장된 사용자 정보 불러오기
        const savedUser = JSON.parse(userStr);
        setUserInfo(savedUser);

        // 서버에서 최신 사용자 정보 가져오기
        const response = await fetch('http://localhost:5000/api/users/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setIsAdmin(data.isAdmin || false);
          setUserInfo(data);
        } else {
          // 토큰이 만료되었거나 유효하지 않은 경우
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsLoggedIn(false);
          setUserInfo(null);
          setIsAdmin(false);
        }
      } catch (e) {
        console.error('사용자 정보 로드 실패:', e);
        setIsLoggedIn(false);
        setUserInfo(null);
        setIsAdmin(false);
      }
    };

    checkLoginStatus();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    alert('👋 로그아웃 되었습니다.');
    navigate('/login');
  };

  return (
    <nav className="bg-purple-700 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          {/* 왼쪽 메뉴 영역 */}
          <div className="flex items-center space-x-6">
            <Link to="/debug" className="font-bold text-xl hover:text-purple-200">
              NFW
            </Link>
            <Link to="/lectures" className="hover:text-purple-200">
              과정관리
            </Link>
            <Link to="/instructors" className="hover:text-purple-200">
              프로필(강사)관리
            </Link>
            {isAdmin && (
              <Link to="/admin/users" className="text-yellow-200 hover:text-yellow-100 font-semibold">
                회원관리
              </Link>
            )}
          </div>

          {/* 오른쪽 메뉴 영역 */}
          {isLoggedIn ? (
            <div className="flex items-center">
              {/* 사용자 정보 */}
              <div className="flex items-center mr-6">
                {userInfo && (
                  <div className="flex items-center">
                    <span className="font-semibold text-purple-200">
                      {userInfo.name}
                    </span>
                    <span className="ml-2 text-sm text-purple-300">
                      ({userInfo.email})
                    </span>
                    <div className="flex items-center ml-2 space-x-1">
                      <span className="px-2 py-1 text-xs rounded-full bg-purple-800">
                        {userInfo.role === 'admin' ? '관리자' : userInfo.role === 'instructor' ? '강사' : '일반회원'}
                      </span>
                      {userInfo.role === 'instructor' && userInfo.isAdmin && (
                        <span className="px-2 py-1 text-xs rounded-full bg-yellow-600 text-white font-bold">
                          A
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* 세션 정보 */}
              {tokenInfo && (
                <div className="text-xs text-purple-300 mr-4">
                  세션 만료: {new Date(tokenInfo.exp * 1000).toLocaleString()}
                </div>
              )}
              
              {/* 내 정보 보기 & 로그아웃 버튼 */}
              <div className="flex space-x-2">
                <Link
                  to="/profile"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded transition-colors"
                >
                  내 정보
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-purple-800 hover:bg-purple-900 text-white px-4 py-2 rounded transition-colors"
                >
                  로그아웃
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link 
                to="/login" 
                className="hover:text-purple-200 transition-colors"
              >
                로그인
              </Link>
              <Link 
                to="/register" 
                className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded transition-colors"
              >
                회원가입
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
