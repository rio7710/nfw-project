
const PreviewModal = ({ isOpen, onClose, formData, currentUser }) => {
  if (!isOpen) return null;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
  <div
    className="bg-white rounded-2xl shadow-2xl flex flex-col gap-8 p-8"
    style={{ width: '842px', height: '1191px', maxWidth: '100vw', maxHeight: '100vh', aspectRatio: '1/1.414', overflowY: 'auto' }}
  >
        {/* 문서 헤더 */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div className="flex-1 text-center">
            <h2 className="text-2xl font-bold text-gray-800">강사 등록 신청서</h2>
            <p className="text-sm text-gray-500 mt-1">미리보기</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2"
          >
            ✕
          </button>
        </div>

        {/* 문서 본문 */}
  <div className="grid grid-cols-1 gap-0 bg-white">
          {/* 문서 정보 */}
          <div className="text-right text-sm text-gray-500">
            <p>작성일자: {new Date().toLocaleDateString()}</p>
          </div>

          {/* 기본 정보 */}
          <section className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-800">
              기본 정보
            </h3>
            <div className="overflow-x-auto">
              <table className="card-table min-w-full border-collapse bg-white text-base">
                <thead>
                  <tr className="bg-gray-50">
                     <th className="border  text-left">이름</th>
                    <th className="border  text-left">전화번호</th>
                    <th className="border  text-left">생년월일</th>
                    <th className="border  text-left">성별</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr>
                    <td className="border ">{currentUser?.name || '-'}</td>
                    <td className="border ">{formData.phoneNumber || '-'}</td>
                    <td className="border ">{formatDate(formData.birthDate) || '-'}</td>
                    <td className="border ">
                      {formData.gender === 'male' ? '남성' :
                       formData.gender === 'female' ? '여성' :
                       formData.gender === 'other' ? '기타' : '-'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 학력 정보 */}
       <section className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-800">
              학력 정보
            </h3>
            <div className="overflow-x-auto">
              <table className="card-table min-w-full border-collapse bg-white text-base">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border  text-left w-1">No.</th>
                    <th className="border  text-left">학력</th>
                    <th className="border  text-left">학교명</th>
                    <th className="border  text-left">전공정보</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {formData.academicBackground.schools.map((school, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border ">{index + 1}</td>
                      <td className="border ">
                        {school.level === 'high' ? '고졸' :
                         school.level === 'college' ? '전문대졸' :
                         school.level === 'bachelor' ? '대졸' :
                         school.level === 'master' ? '대학원졸' : '-'}
                      </td>
                      <td className="border ">{school.schoolName || '-'}</td>
                      <td className="border ">
                        {school.majors.map((major, mIndex) => (
                          <span key={mIndex}>
                            {major.name} ({major.category})
                            {mIndex < school.majors.length - 1 && ' | '}
                          </span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <div className=" background-gray-50 p-4 rounded-lg shadow-md card-table-container">
            <h2 className="text-2xl font-semibold text-gray-800 pt-5 pb-5  border-gray-800">
              강의이력 및 기타 자격</h2>
            {/* 강의 이력 */}
            <section className="space-y-2">
              <h3 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-800">
              강의 이력
            </h3>
            <div className="overflow-x-auto">
              <table className="card-table min-w-full border-collapse bg-white text-base">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border  text-left w-1">No.</th>
                    <th className="border  text-left ">강의명</th>
                    <th className="border  text-left ">강의기관</th>
                    <th className="border  text-left w-5">기간</th>
                    <th className="border  text-left " style={{width: '80px'}}>만족도</th>
                    <th className="border  text-left w-6">비고</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {formData.teachingExperience.lectures.map((lecture, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border ">{index + 1}</td>
                      <td className="border ">{lecture.name || '-'}</td>
                      <td className="border ">{lecture.institution || '-'}</td>
                      <td className="border  text-center whitespace-nowrap text-sm">
                        {formatDate(lecture.startDate)} ~ {formatDate(lecture.endDate)}
                      </td>
                      <td className="border  text-center">{lecture.satisfaction || '-'}/5</td>
                      <td className="border  truncate" title={lecture.notes}>
                        {lecture.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 자격증 */}
          <section className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-800">
              자격증
            </h3>
            <div className="overflow-x-auto">
              <table className="card-table min-w-full border-collapse bg-white text-base">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border  text-left w-1">No.</th>
                    <th className="border  text-left">자격증명</th>
                    <th className="border  text-left">발급기관</th>
                    <th className="border  text-left w-3">취득일</th>
                    <th className="border  text-left w-15">발급코드</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {formData.teachingExperience.certificates.map((cert, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border ">{index + 1}</td>
                      <td className="border ">{cert.name || '-'}</td>
                      <td className="border ">{cert.issuer || '-'}</td>
                      <td className="border  text-center whitespace-nowrap text-sm">
                        {formatDate(cert.issueDate) || '-'}
                      </td>
                      <td className="border ">{cert.certificationCode || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 논문 */}
         <section className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-800">
              논문
            </h3>
            <div className="overflow-x-auto">
              <table className="  bg-white text-sm card-table">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border  text-left w-1">No.</th>
                    <th className="border  text-left ">논문명</th>
                    <th className="border  text-left ">등재기관</th>
                    <th className="border  text-left w-3">등재일</th>
                    <th className="border  text-left w-15">논문코드</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {formData.teachingExperience.papers.map((paper, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border ">{index + 1}</td>
                      <td className="border ">{paper.title || '-'}</td>
                      <td className="border ">{paper.publisher || '-'}</td>
                      <td className="border  text-center whitespace-nowrap text-sm">
                        {formatDate(paper.publishDate) || '-'}
                      </td>
                      <td className="border ">{paper.paperCode || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 저서 */}
          <section className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-800">
              저서
            </h3>
            <div className="overflow-x-auto">
              <table className="  bg-white text-sm card-table">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border  text-left w-1">No.</th>
                    <th className="border  text-left ">저서명</th>
                    <th className="border  text-left ">출판사</th>
                    <th className="border  text-left w-3">출간일</th>
                    <th className="border  text-left w-15">ISBN</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {formData.teachingExperience.books.map((book, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border ">{index + 1}</td>
                      <td className="border ">{book.title || '-'}</td>
                      <td className="border ">{book.publisher || '-'}</td>
                      <td className="border  text-center whitespace-nowrap text-sm">
                        {formatDate(book.publishDate) || '-'}
                      </td>
                      <td className="border ">{book.isbn || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
