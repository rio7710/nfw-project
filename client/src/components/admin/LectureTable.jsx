import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { fetchAllLectures } from '../../api/lecture';
import { checkPermission } from '../../utils/auth';
import { formatDate } from '../../utils/dateFormat';

const Th = ({ children }) => (
  <th className="py-3 px-6 border bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
    {children}
  </th>
);

const Td = ({ children }) => <td className="py-3 px-6 border">{children}</td>;

const LectureTable = () => {
  const navigate = useNavigate();
  const [lectures, setLectures] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleEdit = async (lecture) => {
    console.log('Edit clicked:', lecture);
    if (checkPermission(lecture)) {
      try {
        navigate(`/lectures/${lecture._id}`, { 
          state: { 
            from: 'admin'
          } 
        });
      } catch (err) {
        console.error('Navigation error:', err);
        toast.error('페이지 이동 중 오류가 발생했습니다.');
      }
    } else {
      toast.error('강의를 수정할 권한이 없습니다.');
    }
  };

  useEffect(() => {
    const loadLectures = async () => {
      try {
        const data = await fetchAllLectures();
        console.log('Fetched lectures:', data); // 디버깅용
        setLectures(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
        console.error('강의 목록을 불러오는데 실패했습니다:', err);
        setLectures([]);
      } finally {
        setLoading(false);
      }
    };
    loadLectures();
  }, []);

  const filtered = useMemo(() => {
    if (!Array.isArray(lectures)) return [];
    const k = keyword.trim().toLowerCase();
    if (!k) return lectures;
    return lectures.filter(
      l =>
        (l.title || '').toLowerCase().includes(k) ||
        (l.instructor?.name || '').toLowerCase().includes(k) ||
        (l.startDate ? formatDate(l.startDate) : '').includes(k)
    );
  }, [lectures, keyword]);

  const handleDelete = (id) => {
    setLectures(prev => prev.filter(l => l.id !== id));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-purple-700">📚 강의 관리</h2>

      {/* 상단 액션 바 */}
      <div className="flex items-center gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="강의명/강사/날짜 검색"
          className="border rounded px-3 py-2 w-64"
        />
        <button
          onClick={() => alert('등록 모달/페이지는 추후 연결')}
          className="px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          + 강의 등록
        </button>
      </div>

      {/* 표 */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">강의명</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">강사</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">총 차시</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">총 강의 시간</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">개강일</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">상태</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">액션</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-center">로딩중...</td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-red-500">{error}</td>
              </tr>
            ) : filtered.map((l) => (
              <tr key={l._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">{l.title}</td>
                <td className="px-6 py-4 whitespace-nowrap">{l.instructor?.name || '미지정'}</td>
                <td className="px-6 py-4 text-center whitespace-nowrap">{l.plan?.sessions?.length || 0}개</td>
                <td className="px-6 py-4 text-center whitespace-nowrap">
                  {(() => {
                    if (!l.plan?.sessions?.length) return '-';
                    const totalMinutes = l.plan.sessions.reduce((total, sessionData) => {
                      if (!sessionData.session) return total;
                      const duration = sessionData.session.durationMinutes || 0;
                      return total + Number(duration);
                    }, 0);
                    const hours = Math.floor(totalMinutes / 60);
                    const minutes = totalMinutes % 60;
                    return `${hours > 0 ? `${hours}시간 ` : ''}${minutes}분`;
                  })()}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap">{formatDate(l.startDate)}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold 
                    ${l.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                      l.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      l.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'}`}>
                    {l.status === 'ACTIVE' ? '진행중' :
                     l.status === 'PENDING' ? '대기중' :
                     l.status === 'COMPLETED' ? '완료' : '미정'}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex gap-2 justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        handleEdit(l);
                      }}
                      className="px-3 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600 shadow"
                    >
                      편집
                    </button>
                    {checkPermission(l) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          handleDelete(l.id);
                        }}
                        className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 shadow"
                      >
                        삭제
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!loading && !error && filtered.length === 0 && (
              <tr>
                <td className="py-6 text-center text-gray-400" colSpan={7}>
                  검색 결과가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LectureTable;
