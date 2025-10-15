import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchLectureById, fetchLecturePlan } from '../api/lecture';
import { formatDateTime } from '../utils/dateFormat';
// A simple component to render markdown-like text.
// In a real app, you might use a library like 'react-markdown'.
const SimpleMarkdown = ({ content }) => (
  <div className="prose">
    {content.split('\\n').map((line, i) => (
      <p key={i}>{line}</p>
    ))}
  </div>
);

const LectureDetailPage = () => {
  const { lectureId } = useParams();
  const [lecture, setLecture] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleEdit = (session) => {
    // 세션 편집 로직 구현
    console.log('Edit session:', session);
    // TODO: 세션 편집 모달 또는 페이지로 이동
  };

  const handleDelete = async (sessionId) => {
    // 세션 삭제 로직 구현
    if (!window.confirm('정말로 이 세션을 삭제하시겠습니까?')) {
      return;
    }
    console.log('Delete session:', sessionId);
    // TODO: 세션 삭제 API 호출 및 상태 업데이트
  };

  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true);
        const [lectureData, planData] = await Promise.all([
          fetchLectureById(lectureId),
          fetchLecturePlan(lectureId)
        ]);

        console.log('Lecture Data:', lectureData);
        console.log('Plan Data:', planData);
        
        setLecture(lectureData);
        setPlan(planData);
      } catch (err) {
        setError('강의 정보를 불러오는 데 실패했습니다.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, [lectureId]);

  if (loading) {
    return <div className="p-8 text-center">로딩 중...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  if (!lecture) {
    return <div className="p-8 text-center">강의 정보를 찾을 수 없습니다.</div>;
  }

  return (
    <div className="p-8">
      <header className="mb-8">
        <div className="flex justify-between mb-2 text-sm text-gray-500">
          <div>생성일: {formatDateTime(lecture.createdAt)}</div>
          <div>최종 업데이트: {formatDateTime(lecture.updatedAt)}</div>
        </div>
        <div className="mb-4">
          <p className="text-l text-gray-600 text-right">강사: {lecture.instructor.name} ({lecture.instructor.email})</p>
          <h1 className="text-4xl font-bold text-purple-800 mb-2 text-center">{lecture.title}</h1>
          
        </div>
      </header>

      <main>
        {plan ? (
          <div>
            <div className="flex justify-between items-center border-b border-gray-200 pb-4 mb-6">
              <h2 className="text-3xl font-semibold text-purple-700">강의 계획서</h2>
              <button
                onClick={() => {
                  const token = localStorage.getItem('token');
                  if (!token) {
                    // 로그인 페이지로 이동하면서 리턴 URL을 state로 전달
                    navigate('/login', { 
                      state: { 
                        returnUrl: '/lectures/create',
                        selectedLecture: {
                          title: lecture.title,
                          description: lecture.description
                        },
                        message: '강의 계획서를 수정하려면 로그인이 필요합니다.'
                      }
                    });
                    return;
                  }
                  // 로그인 상태면 강의 등록 페이지로 이동하면서 현재 강의 정보와 세션 정보 전달
                  const sessions = (plan?.sessions || []).map(sessionData => {
                    const session = sessionData.session || sessionData;
                    return {
                      moduleType: session.moduleGroup || "모듈",
                      number: session.number || 1,
                      title: session.title || "",
                      objectives: session.objectives || "",
                      content: session.content || "",
                      durationMinutes: session.durationMinutes || 120,
                      externalKey: session.externalKey || ""
                    };
                  });

                  console.log('Sessions to pass:', sessions); // 디버깅용 로그
                  
                  navigate('/lectures/create', {
                    state: {
                      selectedLecture: {
                        id: lecture._id,
                        title: lecture.title,
                        description: lecture.description,
                        instructor: lecture.instructor,
                        code: lecture.code,
                        objective: plan.objective  // 학습 목표 추가
                      },
                      sessions: sessions
                    }
                  });
                }}
                className="px-4 py-2 bg-purple-700 text-white rounded hover:bg-purple-800 font-semibold"
              >
                강의 계획서 수정
              </button>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-semibold mb-2">강의 소개</h3>
                <SimpleMarkdown content={plan.introduction} />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">학습 목표</h3>
                <SimpleMarkdown content={plan.objective} />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">주차별 계획</h3>
                <ul className="list-disc list-inside space-y-2">
                  {plan.weeklyPlans.map((week) => (
                    <li key={week._id}>
                      <strong>{week.week}주차: {week.topic}</strong>
                      {week.content && <p className="pl-6 text-gray-700">{week.content}</p>}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">차시(세션)</h3>
                {plan.sessions && plan.sessions.length ? (
                  <>
                    <div className="mb-4 p-4 bg-purple-50 rounded-lg">
                      <p className="text-lg">
                        <span className="font-semibold">총 차시:</span> {plan.sessions.length}개 차시
                      </p>
                      <p className="text-lg">
                        <span className="font-semibold">총 강의 시간:</span>{' '}
                        {Math.floor(plan.sessions.reduce((total, m) => total + ((m.session || m).durationMinutes || 0), 0) / 60)}시간{' '}
                        {plan.sessions.reduce((total, m) => total + ((m.session || m).durationMinutes || 0), 0) % 60}분
                      </p>
                    </div>
                    <div className="overflow-x-auto bg-white border rounded">
                    <table className="w-full table-auto">
                      <thead>
                        <tr className="bg-black text-white">
                          <th className="px-3 py-2 text-left">차시</th>
                          <th className="px-3 py-2 text-left">모듈</th>
                          <th className="px-3 py-2 text-left">제목</th>
                          <th className="px-3 py-2 text-left">학습목표</th>
                          <th className="px-3 py-2 text-left">학습내용</th>
                          <th className="px-3 py-2 text-left">학습시간(분)</th>
                          <th className="px-3 py-2 text-left">외부키</th>
                        </tr>
                      </thead>
                      <tbody>
                        {plan.sessions.map((m, idx) => {
                          const s = m.session || m; // handle populated or raw
                          const number = m.number || s.number || idx + 1;
                          const moduleGroup = m.moduleGroup || s.moduleGroup || '모듈';
                          const moduleType = s.moduleType || m.moduleType || '-';
                          // 유니크한 key 생성을 위해 여러 속성 조합
                          const sessionKey = `${s._id || ''}__${number}__${idx}`;
                          return (
                            <tr key={sessionKey} className="border-t hover:bg-gray-50 align-top">
                              <td className="px-3 py-2 align-top">{number}</td>
                              <td className="px-3 py-2 align-top">
                                <div>{moduleGroup}</div>
                                <div className="text-sm text-gray-500">{moduleType}</div>
                              </td>
                              <td className="px-3 py-2 align-top">{s.title || '-'}</td>
                              <td className="px-3 py-2 align-top">{s.objectives || '-'}</td>
                              <td className="px-3 py-2 align-top">{s.content || '-'}</td>
                              <td className="px-3 py-2 align-top">{s.durationMinutes || '-'}</td>
                              <td className="px-3 py-2 text-gray-600 align-top">{s.externalKey || '-'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  </>
                ) : (
                  <p className="text-gray-500">등록된 세션이 없습니다.</p>
                )}
              </div>
              {/* Add other plan details like evaluation, textbook etc. */}
            </div>
          </div>
        ) : (
          <div className="text-center py-10 bg-gray-50 rounded-lg">
            <p className="text-xl text-gray-500 mb-4">아직 등록된 강의 계획서가 없습니다.</p>
            <button
              onClick={() => {
                const token = localStorage.getItem('token');
                if (!token) {
                  // 로그인 페이지로 이동하면서 리턴 URL을 state로 전달
                  navigate('/login', { state: { returnUrl: '/lectures/create' } });
                  return;
                }
                // 로그인 상태면 바로 강의 등록 페이지로 이동하면서 현재 강의 정보를 전달
                navigate('/lectures/create', { 
                  state: { 
                    selectedLecture: {
                      title: lecture.title,
                      description: lecture.description
                    }
                  }
                });
              }}
              className="px-4 py-2 bg-purple-700 text-white rounded hover:bg-purple-800 font-semibold"
            >
              강의 계획서 등록
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default LectureDetailPage;
