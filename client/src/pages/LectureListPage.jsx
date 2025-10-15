import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCurrentUser } from '../api/auth';
import { fetchAllLectures } from '../api/lecture';
import { formatDate } from '../utils/dateFormat';

const LectureListPage = () => {
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  // 강의 등록 버튼 표시 여부를 결정하는 함수
  const canCreateLecture = () => {
    if (!user) return false;
    return ['instructor', 'manager', 'admin'].includes(user.role);
  };

  useEffect(() => {
    const init = async () => {
      try {
        // 강의 목록 가져오기
        const data = await fetchAllLectures();
        setLectures(data);
        
        // 현재 사용자 정보 가져오기
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (err) {
        setError('데이터를 불러오는 데 실패했습니다.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  if (loading) {
    return <div className="p-8 text-center">로딩 중...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-purple-700">📚 전체 강의 목록</h1>
        {canCreateLecture() && (
          <Link 
            to="/lectures/create" 
            className="px-4 py-2 bg-purple-700 text-white rounded hover:bg-purple-800"
          >
            강의 등록
          </Link>
        )}
      </div>
      <div className="full-bleed">
        <div className="max-w-screen-xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lectures.length > 0 ? (
          lectures.map((lecture) => (
            <div key={lecture._id} className="border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-semibold mb-2">{lecture.title}</h2>
              <p className="text-gray-600 mb-2">강사: {lecture.instructor.name}</p>
              {lecture.code && <p className="text-gray-500 mb-2">{lecture.code}</p>}
              <p className="text-gray-700 mb-2 truncate">{lecture.description}</p>
              {lecture.plan && lecture.plan.sessions && (
                <div className="mb-2 p-2 bg-purple-50 rounded">
                  <p className="text-sm text-purple-800">
                    <span className="font-semibold">총 차시:</span> {lecture.plan.sessions.length}개
                  </p>
                  <p className="text-sm text-purple-800">
                    {(() => {
                      const totalMinutes = lecture.plan.sessions.reduce((total, sessionData) => {
                        if (!sessionData.session) return total;
                        const duration = sessionData.session.durationMinutes || 0;
                        return total + Number(duration);
                      }, 0);
                      const hours = Math.floor(totalMinutes / 60);
                      const minutes = totalMinutes % 60;
                      return (
                        <>
                          <span className="font-semibold">총 시간:</span>{' '}
                          {hours > 0 ? `${hours}시간 ` : ''}{minutes}분
                        </>
                      );
                    })()}
                  </p>
                </div>
              )}
              <div className="flex flex-col gap-1 mb-4 text-sm text-gray-500">
                <p>작성: {formatDate(lecture.createdAt)}</p>
                {lecture.updatedAt !== lecture.createdAt && (
                  <p>수정: {formatDate(lecture.updatedAt)}</p>
                )}
              </div>
              <Link
                to={`/lectures/${lecture._id}`}
                className="text-purple-600 hover:text-purple-800 font-semibold"
              >
                자세히 보기 →
              </Link>
            </div>
          ))
        ) : (
          <p>개설된 강의가 없습니다.</p>
        )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LectureListPage;
