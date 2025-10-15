import { useEffect, useState } from 'react';
import { getCurrentUser } from '../api/auth';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (err) {
        setError('프로필을 불러오는데 실패했습니다.');
        console.error('프로필 로드 오류:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUserProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-purple-600">로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-red-600">사용자 정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-purple-700 mb-8">내 프로필</h1>
      
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">기본 정보</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-500">이름</p>
            <p className="font-medium">{user.name}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-500">이메일</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-500">역할</p>
            <p className="font-medium">
              {user.role === 'student' && '학습자'}
              {user.role === 'instructor' && '강사'}
              {user.role === 'manager' && '매니저'}
              {user.role === 'admin' && '관리자'}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-500">가입일</p>
            <p className="font-medium">
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">활동 정보</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-600 mb-1">수강 중인 강의</p>
            <p className="text-2xl font-bold text-purple-700">0개</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-600 mb-1">완료한 강의</p>
            <p className="text-2xl font-bold text-purple-700">0개</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-600 mb-1">총 학습 시간</p>
            <p className="text-2xl font-bold text-purple-700">0시간</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
