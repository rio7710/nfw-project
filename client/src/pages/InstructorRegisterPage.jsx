import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosInstance';
import '../card-table.css';
import PreviewModal from '../components/PreviewModal';
import { formatDateForInput, formatDateForSubmit } from '../utils/dateUtils';
import { handleChange } from '../utils/formHandlers';
const TEMP_SAVE_KEY = 'instructor_register_temp';

const InstructorRegisterPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // 저장된 임시 데이터 불러오기
  const loadTempData = () => {
    try {
      const isNewRegistration = !id && !window.location.search.includes('copy=true');
      
      // 새 등록이면 빈 데이터 반환
      if (isNewRegistration) {
        return null;
      }
      
      // 템플릿 데이터가 있으면 사용하고 삭제
      const templateData = localStorage.getItem('instructor_template');
      if (templateData) {
        const parsedData = JSON.parse(templateData);
        // 제목에 "(복사)" 텍스트 추가
        parsedData.title = `${parsedData.title || ''} (복사)`;
        // 사용 후 템플릿 데이터 삭제
        localStorage.removeItem('instructor_template');
        return parsedData;
      }

      // 아니면 일반 임시저장 데이터 사용
      const savedData = localStorage.getItem(TEMP_SAVE_KEY);
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error('임시 저장 데이터 불러오기 실패:', error);
    }
    return null;
  };

  // 기존 강사 데이터 불러오기
  useEffect(() => {
    const fetchInstructorData = async () => {
      if (!id) return;
      
      setIsLoading(true);
      try {
        const response = await api.get(`/instructors/${id}`);
        console.log('Fetched instructor data:', response.data); // 데이터 확인용
        
        // 현재 사용자와 강사 데이터 비교
        const currentUser = JSON.parse(localStorage.getItem('user'));
        console.log('Current user:', currentUser);
        console.log('Instructor userId:', response.data.userId);

        // 기존 데이터 구조를 유지하면서 업데이트
        const dbData = response.data;
        console.log('%c[강사 데이터 로드]', 'color: #2196F3; font-weight: bold', {
          시간: new Date().toLocaleTimeString(),
          전체데이터: dbData,
          생년월일: dbData.birthDate,
          데이터타입: typeof dbData.birthDate
        });
        
        setFormData(prev => ({
          ...prev,
          title: dbData.title || prev.title,
          phoneNumber: dbData.phoneNumber || prev.phoneNumber,
          birthDate: dbData.birthDate || prev.birthDate,
          gender: dbData.gender || prev.gender,
          academicBackground: {
            ...prev.academicBackground,
            schools: dbData.academicBackground?.schools || prev.academicBackground.schools
          },
          careers: dbData.careers || prev.careers,
          teachingExperience: {
            lectures: dbData.teachingExperience?.lectures || prev.teachingExperience.lectures,
            certificates: dbData.teachingExperience?.certificates || prev.teachingExperience.certificates,
            papers: dbData.teachingExperience?.papers || prev.teachingExperience.papers,
            books: dbData.teachingExperience?.books || prev.teachingExperience.books
          }
        }));
      } catch (error) {
        console.error('강사 정보 불러오기 실패:', error);
        alert('강사 정보를 불러오는데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchInstructorData();
    }
  }, [id]);

  const [formData, setFormData] = useState(() => loadTempData() || {
    // 기본 정보
    title: '',
    phoneNumber: '',
    birthDate: '',
    gender: '',
    
    // 학력 정보
    academicBackground: {
      schools: [{
        level: '',
        schoolName: '',
        majors: [{
          name: '',
          category: '',
          type: 'main'
        }]
      }]
    },

    // 경력 사항
    careers: [{
      companyName: '',
      position: '',
      department: '',
      startDate: '',
      endDate: '',
      currentlyEmployed: false,
      description: ''
    }],

    // 교육/연구 이력
    teachingExperience: {
      lectures: [{
        name: '',
        institution: '',
        startDate: '',
        endDate: '',
        satisfaction: 5,
        notes: ''
      }],
      certificates: [{
        name: '',
        issuer: '',
        issueDate: '',
        certificationCode: ''
      }],
      papers: [{
        title: '',
        publisher: '',
        publishDate: '',
        paperCode: ''
      }],
      books: [{
        title: '',
        publisher: '',
        publishDate: '',
        isbn: ''
      }]
    }
  });

  // handleChange는 utils/formHandlers.js로 이동됨

  // 배열 항목 추가 핸들러
  const handleAdd = (section, field) => {
    console.log('handleAdd called with:', section, field); // 디버깅용 로그
    
    // React의 상태 업데이트를 최적화하기 위해 함수형 업데이트 사용
    setFormData(prev => {
      const newData = { ...prev };
      
      // field가 있으면 중첩된 배열을, 없으면 최상위 배열을 처리
      if (field && newData[section]) {
        console.log('Current nested state length:', newData[section][field]?.length);
        
        const itemToAdd = getEmptyItem(field);
        newData[section] = {
          ...newData[section],
          [field]: [
            ...(Array.isArray(newData[section][field]) ? newData[section][field] : []),
            itemToAdd
          ]
        };
        
        console.log('New nested state length:', newData[section][field].length);
      } else {
        console.log('Current state length:', newData[section]?.length);
        
        const itemToAdd = getEmptyItem(section);
        newData[section] = [
          ...(Array.isArray(newData[section]) ? newData[section] : []),
          itemToAdd
        ];
        
        console.log('New state length:', newData[section].length);
      }
      
      return newData;
    });
  };

  // 배열 항목 제거 핸들러
  const handleRemove = (section, index, field) => {
    setFormData(prev => {
      const newData = { ...prev };
      
      if (field) {
        newData[section][field].splice(index, 1);
      } else {
        newData[section].splice(index, 1);
      }
      
      return newData;
    });
  };

  // 빈 항목 생성 함수
  const getEmptyItem = (type) => {
    const emptyItems = {
      careers: {
        companyName: '',
        position: '',
        department: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        currentlyEmployed: false,
        description: ''
      },
      lectures: {
        name: '',
        institution: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        satisfaction: 5,
        notes: ''
      },
      certificates: {
        name: '',
        issuer: '',
        issueDate: new Date().toISOString().split('T')[0],
        certificationCode: ''
      },
      papers: {
        title: '',
        publisher: '',
        publishDate: new Date().toISOString().split('T')[0],
        paperCode: ''
      },
      books: {
        title: '',
        publisher: '',
        publishDate: new Date().toISOString().split('T')[0],
        isbn: ''
      }
    };

    return emptyItems[type] || {};
  };

  // 임시 저장 핸들러
  const handleTempSave = React.useCallback(() => {
    try {
      localStorage.setItem(TEMP_SAVE_KEY, JSON.stringify(formData));
      alert('임시 저장되었습니다.');
    } catch (error) {
      console.error('임시 저장 실패:', error);
      alert('임시 저장에 실패했습니다.');
    }
  }, [formData]);

  // 임시 저장 데이터 삭제
  const handleClearTemp = React.useCallback(() => {
    if (window.confirm('임시 저장된 데이터를 삭제하시겠습니까?')) {
      localStorage.removeItem(TEMP_SAVE_KEY);
      window.location.reload();
    }
  }, []);

  // 폼 제출 핸들러
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 필수 필드 검증
    if (!formData.title) {
      alert('강사 제목은 필수 입력 항목입니다.');
      return;
    }
    if (!formData.phoneNumber) {
      alert('전화번호는 필수 입력 항목입니다.');
      return;
    }
    if (!formData.birthDate) {
      alert('생년월일은 필수 입력 항목입니다.');
      return;
    }
    if (!formData.gender) {
      alert('성별은 필수 입력 항목입니다.');
      return;
    }

    // 빈 배열로 초기화하여 서버 오류 방지
    const submitData = {
      ...formData,
      academicBackground: formData.academicBackground || { schools: [] },
      careers: formData.careers || [],
      teachingExperience: {
        lectures: formData.teachingExperience?.lectures || [],
        certificates: formData.teachingExperience?.certificates || [],
        papers: formData.teachingExperience?.papers || [],
        books: formData.teachingExperience?.books || []
      }
    };
    
    const isUpdate = !!id;
    const confirmMessage = isUpdate
      ? '강사 정보를 업데이트하시겠습니까?'
      : '강사 등록을 신청하시겠습니까?\n등록 후에는 임시 저장된 내용이 삭제됩니다.';

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      let response;

      if (isUpdate) {
        // ID 유효성 검사
        if (!id) {
          throw new Error('강사 ID가 유효하지 않습니다.');
        }
        // 새로운 강사 등록이 아닌 경우 PATCH 메소드 사용
        response = await api.patch(`/instructors/${id}`, formData);
      } else {
        // 새로운 강사 등록 요청
        response = await api.post('/instructors/register', submitData);
      }

      // 임시 저장 데이터 삭제
      localStorage.removeItem(TEMP_SAVE_KEY);
      
      const successMessage = isUpdate
        ? '강사 정보가 업데이트되었습니다.'
        : '강사 등록이 완료되었습니다. 관리자 승인 후 강사 활동이 가능합니다.';
      
      alert(successMessage);
      // 강사 목록 페이지로 리다이렉션
      navigate('/instructors');

    } catch (error) {
      console.error(isUpdate ? '강사 정보 업데이트 실패:' : '강사 등록 실패:', error);
      
      // 서버에서 온 에러 메시지 우선 표시
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        // 기본 에러 메시지
        alert(isUpdate ? '강사 정보 업데이트에 실패했습니다.' : '강사 등록에 실패했습니다.');
      }
    }
  };

  return (
    <div className="max-w-[95%] mx-auto p-8">
      <h1 className="text-3xl font-bold text-purple-700 mb-8">강사 등록</h1>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 기본 정보 섹션 */}
        {/* 기본 정보 섹션 */}
  <section className="bg-white shadow-md rounded-lg p-8">
          {/* 제목 필드 */}
          <div className="mb-8 card-table-container">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">강의 소개 제목</h2>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                name="title"
                id="title"
                value={formData.title ? formData.title.replace(/ \(복사\)$/, '') : ''}
                onChange={e => {
                  const newValue = e.target.value;
                  const isCopy = localStorage.getItem('instructor_template') !== null || formData.title?.includes('(복사)');
                  setFormData(prev => ({
                    ...prev,
                    title: isCopy ? `${newValue} (복사)` : newValue
                  }));
                }}
                className="w-full p-3 text-lg border rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500"
                placeholder="강의 소개 제목을 입력하세요"
                required
              />
              {formData.title?.includes('(복사)') && (
                <span className="whitespace-nowrap text-red-500 font-medium">(복사)</span>
              )}
            </div>
          </div>

          {/* 기본 정보 테이블 */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">기본 정보</h2>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">전화번호</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">생년월일</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">성별</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={e => handleChange(e, setFormData)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                        placeholder="010-0000-0000"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="date"
                        name="birthDate"
                        value={formatDateForInput(formData.birthDate)}
                        onChange={e => {
                          const newValue = formatDateForSubmit(e.target.value);
                          setFormData(prev => ({
                            ...prev,
                            birthDate: newValue
                          }));
                        }}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={e => handleChange(e, setFormData)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                      >
                        <option value="">선택하세요</option>
                        <option value="male">남성</option>
                        <option value="female">여성</option>
                        <option value="other">기타</option>
                      </select>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 학력 정보 섹션 */}
  <section className="bg-white shadow-md rounded-lg p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">학력 정보</h2>
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <div className="flex items-center justify-end mb-4">
              <button
                type="button"
                onClick={() => {
                  const newSchools = [...formData.academicBackground.schools || [], { 
                    level: '',
                    schoolName: '',
                    majors: [{ name: '', category: '', type: 'main' }]
                  }];
                  setFormData(prev => ({
                    ...prev,
                    academicBackground: {
                      ...prev.academicBackground,
                      schools: newSchools
                    }
                  }));
                }}
                className="px-3 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200 shadow"
              >
                + 학교 추가
              </button>
            </div>

            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">NO</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">학력</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">학교</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">전공</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">계열</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">관리</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(formData.academicBackground.schools || [{ 
                  level: formData.academicBackground.level,
                  schoolName: formData.academicBackground.schoolName,
                  majors: formData.academicBackground.majors || [{ name: '', category: '', type: 'main' }]
                }]).map((school, schoolIndex) => (
                  school.majors.map((major, majorIndex) => (
                    <tr key={`${schoolIndex}-${majorIndex}`} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-center">{majorIndex === 0 ? schoolIndex + 1 : ''}</td>
                      <td className="px-6 py-4 text-center">
                        {majorIndex === 0 ? (
                          <select
                            name="level"
                            value={school.level}
                            onChange={e => {
                              const newSchools = [...(formData.academicBackground.schools || [])];
                              newSchools[schoolIndex] = { ...newSchools[schoolIndex], level: e.target.value };
                              setFormData(prev => ({
                                ...prev,
                                academicBackground: {
                                  ...prev.academicBackground,
                                  schools: newSchools
                                }
                              }));
                            }}
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                          >
                            <option value="">선택하세요</option>
                            <option value="high">고졸</option>
                            <option value="college">전문대졸</option>
                            <option value="bachelor">대졸</option>
                            <option value="master">대학원졸</option>
                          </select>
                        ) : ''}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {majorIndex === 0 ? (
                          <input
                            type="text"
                            name="schoolName"
                            value={school.schoolName}
                            onChange={e => {
                              const newSchools = [...(formData.academicBackground.schools || [])];
                              newSchools[schoolIndex] = { ...newSchools[schoolIndex], schoolName: e.target.value };
                              setFormData(prev => ({
                                ...prev,
                                academicBackground: {
                                  ...prev.academicBackground,
                                  schools: newSchools
                                }
                              }));
                            }}
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                            placeholder="학교명"
                          />
                        ) : ''}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          value={major.name}
                          onChange={e => {
                            const newSchools = [...(formData.academicBackground.schools || [])];
                            newSchools[schoolIndex].majors[majorIndex].name = e.target.value;
                            setFormData(prev => ({
                              ...prev,
                              academicBackground: {
                                ...prev.academicBackground,
                                schools: newSchools
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                          placeholder="전공명"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          value={major.category}
                          onChange={e => {
                            const newSchools = [...(formData.academicBackground.schools || [])];
                            newSchools[schoolIndex].majors[majorIndex].category = e.target.value;
                            setFormData(prev => ({
                              ...prev,
                              academicBackground: {
                                ...prev.academicBackground,
                                schools: newSchools
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                          placeholder="계열"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center space-x-2">
                          {majorIndex === 0 ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const newSchools = [...(formData.academicBackground.schools || [])];
                                  newSchools[schoolIndex].majors.push({ name: '', category: '', type: 'sub' });
                                  setFormData(prev => ({
                                    ...prev,
                                    academicBackground: {
                                      ...prev.academicBackground,
                                      schools: newSchools
                                    }
                                  }));
                                }}
                                className="px-2 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
                              >
                                + 전공
                              </button>
                              {schoolIndex > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newSchools = (formData.academicBackground.schools || [])
                                      .filter((_, i) => i !== schoolIndex);
                                    setFormData(prev => ({
                                      ...prev,
                                      academicBackground: {
                                        ...prev.academicBackground,
                                        schools: newSchools
                                      }
                                    }));
                                  }}
                                  className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
                                >
                                  삭제
                                </button>
                              )}
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const newSchools = [...(formData.academicBackground.schools || [])];
                                newSchools[schoolIndex].majors = newSchools[schoolIndex].majors
                                  .filter((_, i) => i !== majorIndex);
                                setFormData(prev => ({
                                  ...prev,
                                  academicBackground: {
                                    ...prev.academicBackground,
                                    schools: newSchools
                                  }
                                }));
                              }}
                              className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
                            >
                              전공 삭제
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 경력 사항 섹션 */}
  <section className="bg-white shadow-md rounded-lg p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            경력 사항
            <button
              type="button"
              onClick={React.useCallback((e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAdd('careers');
              }, [])}
              className="ml-4 px-3 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
            >
              + 추가
            </button>
          </h2>
          
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">NO</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">회사명</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">직급/직책</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">부서</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">주요업무</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">입사일</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">퇴사일</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">재직중</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">관리</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {formData.careers.map((career, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-center">{index + 1}</td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="text"
                        name="companyName"
                        value={career.companyName}
                        onChange={e => handleChange(e, setFormData, 'careers', index, 'companyName')}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                        placeholder="회사명"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="text"
                        name="position"
                        value={career.position}
                        onChange={e => handleChange(e, setFormData, 'careers', index, 'position')}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                        placeholder="직급/직책"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="text"
                        name="department"
                        value={career.department}
                        onChange={e => handleChange(e, setFormData, 'careers', index, 'department')}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                        placeholder="부서"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <textarea
                        name="description"
                        value={career.description}
                        onChange={e => handleChange(e, setFormData, 'careers', index, 'description')}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                        rows="2"
                        placeholder="주요업무를 입력하세요"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="date"
                        name="startDate"
                        value={formatDateForInput(career.startDate)}
                        onChange={e => {
                          const newDate = formatDateForSubmit(e.target.value);
                          const newCareers = [...formData.careers];
                          newCareers[index] = { ...newCareers[index], startDate: newDate };
                          setFormData(prev => ({
                            ...prev,
                            careers: newCareers
                          }));
                        }}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="date"
                        name="endDate"
                        value={formatDateForInput(career.endDate)}
                        onChange={e => {
                          const newDate = formatDateForSubmit(e.target.value);
                          const newCareers = [...formData.careers];
                          newCareers[index] = { ...newCareers[index], endDate: newDate };
                          setFormData(prev => ({
                            ...prev,
                            careers: newCareers
                          }));
                        }}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-purple-400"
                        disabled={career.currentlyEmployed}
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="checkbox"
                        name="currentlyEmployed"
                        checked={career.currentlyEmployed}
                        onChange={e => handleChange(e, setFormData, 'careers', index, 'currentlyEmployed')}
                        className="w-4 h-4 text-purple-600"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemove('careers', index)}
                          className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200 shadow"
                        >
                          삭제
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 교육/연구 이력 섹션 */}
  <section className="bg-white shadow-md rounded-lg p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">교육/연구 이력</h2>
          
          {/* 강의 이력 */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-700">강의 이력</h3>
              <button
                type="button"
                onClick={React.useCallback((e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAdd('teachingExperience', 'lectures');
                }, [])}
                className="px-3 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200 shadow"
              >
                + 추가
              </button>
            </div>
            <div className="w-full overflow-x-auto bg-white shadow-md rounded-lg  mb-8 ">
              <table className="min-w-full border-collapse shadow-md rounded-lg bg-white divide-y divide-gray-200 text-sm">
                <thead className="bg-purple-50">
                  <tr>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">NO</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">강의명</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">강의 기관</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">시작일</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">종료일</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">만족도</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">비고</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">관리</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {formData.teachingExperience.lectures.map((lecture, index) => (
                    <tr key={index} className="hover:bg-purple-50 transition-colors">
                      <td className="px-6 py-4 text-center font-semibold text-gray-700">{index + 1}</td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          name="name"
                          value={lecture.name}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                lectures: prev.teachingExperience.lectures.map((item, i) =>
                                  i === index ? { ...item, name: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400 shadow-sm"
                          placeholder="강의명"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          name="institution"
                          value={lecture.institution}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                lectures: prev.teachingExperience.lectures.map((item, i) =>
                                  i === index ? { ...item, institution: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400 shadow-sm"
                          placeholder="강의 기관"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="date"
                          name="startDate"
                          value={formatDateForInput(lecture.startDate)}
                          onChange={e => {
                            const newDate = formatDateForSubmit(e.target.value);
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                lectures: prev.teachingExperience.lectures.map((item, i) =>
                                  i === index ? { ...item, startDate: newDate } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400 shadow-sm"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="date"
                          name="endDate"
                          value={formatDateForInput(lecture.endDate)}
                          onChange={e => {
                            const newDate = formatDateForSubmit(e.target.value);
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                lectures: prev.teachingExperience.lectures.map((item, i) =>
                                  i === index ? { ...item, endDate: newDate } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400 shadow-sm"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="number"
                          name="satisfaction"
                          value={lecture.satisfaction}
                          onChange={e => {
                            const value = Math.min(5, Math.max(1, Number(e.target.value)));
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                lectures: prev.teachingExperience.lectures.map((item, i) =>
                                  i === index ? { ...item, satisfaction: value } : item
                                )
                              }
                            }));
                          }}
                          min="1"
                          max="5"
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400 shadow-sm"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <textarea
                          name="notes"
                          value={lecture.notes}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                lectures: prev.teachingExperience.lectures.map((item, i) =>
                                  i === index ? { ...item, notes: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400 shadow-sm"
                          rows="2"
                          placeholder="비고 사항"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemove('teachingExperience', index, 'lectures')}
                            className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 shadow"
                          >
                            삭제
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 자격증 */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-700">자격증</h3>
              <button
                type="button"
                onClick={() => handleAdd('teachingExperience', 'certificates')}
                className="px-3 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200 shadow"
              >
                + 추가
              </button>
            </div>
            <div className="w-full overflow-x-auto card-table">
              <table className="card-table min-w-full border border-gray-300 shadow-lg rounded-lg bg-white divide-y divide-gray-200 text-sm">
                <thead className="bg-purple-50">
                  <tr>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">NO</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">자격증명</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">발급 기관</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">취득일</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">발급 코드</th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-purple-700 uppercase tracking-wider">관리</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {formData.teachingExperience.certificates.map((cert, index) => (
                    <tr key={index} className="hover:bg-purple-50 transition-colors">
                      <td className="px-6 py-4 text-center font-semibold text-gray-700">{index + 1}</td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          name="name"
                          value={cert.name}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                certificates: prev.teachingExperience.certificates.map((item, i) =>
                                  i === index ? { ...item, name: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400"
                          placeholder="자격증명"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          name="issuer"
                          value={cert.issuer}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                certificates: prev.teachingExperience.certificates.map((item, i) =>
                                  i === index ? { ...item, issuer: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400"
                          placeholder="발급 기관"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="date"
                          name="issueDate"
                          value={formatDateForInput(cert.issueDate)}
                          onChange={e => {
                            const newDate = formatDateForSubmit(e.target.value);
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                certificates: prev.teachingExperience.certificates.map((item, i) =>
                                  i === index ? { ...item, issueDate: newDate } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="text"
                          name="certificationCode"
                          value={cert.certificationCode}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                certificates: prev.teachingExperience.certificates.map((item, i) =>
                                  i === index ? { ...item, certificationCode: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-400"
                          placeholder="발급 코드"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemove('teachingExperience', index, 'certificates')}
                            className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 shadow"
                          >
                            삭제
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 논문 */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-700">논문</h3>
              <button
                type="button"
                onClick={() => handleAdd('teachingExperience', 'papers')}
                className="px-3 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
              >
                + 추가
              </button>
            </div>
            
            <div className="w-full overflow-x-auto card-table">
              <table className="min-w-full border-collapse card-table">
                <thead>
                  <tr className="bg-purple-100">
                    <th className="px-4 py-2 text-left">NO</th>
                    <th className="px-4 py-2 text-left">논문명</th>
                    <th className="px-4 py-2 text-left">등재 기관</th>
                    <th className="px-4 py-2 text-left">등재일</th>
                    <th className="px-4 py-2 text-left">논문 코드</th>
                    <th className="px-4 py-2 text-center">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.teachingExperience.papers.map((paper, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-2">{index + 1}</td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          name="title"
                          value={paper.title}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                papers: prev.teachingExperience.papers.map((item, i) =>
                                  i === index ? { ...item, title: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                          placeholder="논문명"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          name="publisher"
                          value={paper.publisher}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                papers: prev.teachingExperience.papers.map((item, i) =>
                                  i === index ? { ...item, publisher: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                          placeholder="등재 기관"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="date"
                          name="publishDate"
                          value={formatDateForInput(paper.publishDate)}
                          onChange={e => {
                            const newDate = formatDateForSubmit(e.target.value);
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                papers: prev.teachingExperience.papers.map((item, i) =>
                                  i === index ? { ...item, publishDate: newDate } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          name="paperCode"
                          value={paper.paperCode}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                papers: prev.teachingExperience.papers.map((item, i) =>
                                  i === index ? { ...item, paperCode: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                          placeholder="논문 코드"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemove('teachingExperience', index, 'papers')}
                            className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
                          >
                            삭제
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 저서 */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-700">저서</h3>
              <button
                type="button"
                onClick={() => handleAdd('teachingExperience', 'books')}
                className="px-3 py-1 text-sm bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
              >
                + 추가
              </button>
            </div>
            
            <div className="w-full overflow-x-auto card-table">
              <table className="min-w-full border-collapse card-table">
                <thead>
                  <tr className="bg-purple-100">
                    <th className="px-4 py-2 text-left">NO</th>
                    <th className="px-4 py-2 text-left">저서명</th>
                    <th className="px-4 py-2 text-left">출판사</th>
                    <th className="px-4 py-2 text-left">출간일</th>
                    <th className="px-4 py-2 text-left">ISBN</th>
                    <th className="px-4 py-2 text-center">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.teachingExperience.books.map((book, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-2">{index + 1}</td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          name="title"
                          value={book.title}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                books: prev.teachingExperience.books.map((item, i) =>
                                  i === index ? { ...item, title: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                          placeholder="저서명"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          name="publisher"
                          value={book.publisher}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                books: prev.teachingExperience.books.map((item, i) =>
                                  i === index ? { ...item, publisher: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                          placeholder="출판사"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="date"
                          name="publishDate"
                          value={formatDateForInput(book.publishDate)}
                          onChange={e => {
                            const newDate = formatDateForSubmit(e.target.value);
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                books: prev.teachingExperience.books.map((item, i) =>
                                  i === index ? { ...item, publishDate: newDate } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          name="isbn"
                          value={book.isbn}
                          onChange={e => {
                            const { value } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              teachingExperience: {
                                ...prev.teachingExperience,
                                books: prev.teachingExperience.books.map((item, i) =>
                                  i === index ? { ...item, isbn: value } : item
                                )
                              }
                            }));
                          }}
                          className="w-full p-1 border rounded"
                          placeholder="ISBN"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemove('teachingExperience', index, 'books')}
                            className="px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
                          >
                            삭제
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 제출 버튼 */}
        <div className="flex justify-end gap-4">
          {/* 미리보기 버튼은 항상 표시 */}
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            미리보기
          </button>

          {/* DB에 내용이 없을 때만 표시되는 버튼들 */}
          {!id && (
            <>
              <button
                type="button"
                onClick={handleTempSave}
                className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                임시 저장(로컬)
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                프로필등록
              </button>
            </>
          )}

          {/* DB에 내용이 있을 때 표시되는 버튼 */}
          {id && (
            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              내용 업데이트
            </button>
          )}
        </div>
      </form>

      {/* 미리보기 모달 */}
      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        formData={formData}
      />
    </div>
  );
};

export default InstructorRegisterPage;
