import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';

const InstructorListPage = () => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInstructors = async () => {
      try {
        const response = await api.get('/instructors');
        setInstructors(response.data);
        setLoading(false);
      } catch (err) {
        console.error('강사 목록 조회 실패:', err);
        setError('강사 목록을 불러오는데 실패했습니다.');
        setLoading(false);
      }
    };

    fetchInstructors();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">프로필목록</h1>
        <button
          onClick={() => navigate('/instructor-register')}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          프로필등록
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  이름
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  제목
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  최종학력
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  경력사항
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  등록일
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  상태
                  상태
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {instructors.map((instructor) => (
                <tr key={instructor._id} className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/instructor-register/${instructor._id}`)}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-gray-900">
                        {instructor.userId?.name || '-'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{instructor.title || '-'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {instructor.academicBackground?.schools?.length > 0
                        ? instructor.academicBackground.schools[instructor.academicBackground.schools.length - 1].schoolName
                        : '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {instructor.careers?.length > 0
                        ? `${instructor.careers[0].companyName} ${instructor.careers.length > 1 ? `외 ${instructor.careers.length - 1}건` : ''}`
                        : '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatDate(instructor.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${instructor.approved 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'}`}
                      >
                        {instructor.approved ? '승인됨' : '승인대기'}
                      </span>
                      <button
                        onClick={(e) => {
                            e.stopPropagation(); // 행 클릭 이벤트 중지
                            const instructorData = { ...instructor };
                            const originalId = instructorData._id; // 원본 ID 저장
                            delete instructorData._id; // ID 제거
                            delete instructorData.createdAt; // 생성일 제거
                            delete instructorData.updatedAt; // 수정일 제거
                            
                            // fromId 추가
                            instructorData.fromId = originalId;
                            
                            // 복사한 데이터를 localStorage에 임시 저장
                            localStorage.setItem('instructor_template', JSON.stringify(instructorData));
                            navigate('/instructor-register?copy=true');
                          }}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
                        >
                          복사
                        </button>
                      </div>
                  </td>
                </tr>
              ))}
              {instructors.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    등록된 강사가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InstructorListPage;
