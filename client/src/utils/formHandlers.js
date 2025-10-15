/**
 * 폼 입력값 변경을 처리하는 핸들러 함수
 * @param {Object} e - 이벤트 객체
 * @param {Function} setFormData - 폼 데이터를 업데이트하는 setState 함수
 * @param {string} section - 폼 데이터의 섹션 이름 (예: 'careers', 'teachingExperience')
 * @param {number} index - 배열 내 항목의 인덱스
 * @param {string} field - 중첩된 객체의 필드 이름
 */
export const handleChange = (e, setFormData, section, index, field) => {
  const { name, value, type, checked } = e.target;
  
  setFormData(prev => {
    const newData = { ...prev };

    if (section) {
      if (Array.isArray(newData[section])) {
        // 배열 형태의 데이터 처리 (careers 등)
        newData[section][index] = {
          ...newData[section][index],
          [field]: type === 'checkbox' ? checked : value
        };
      } else if (field) {
        // 중첩된 객체의 배열 처리 (teachingExperience.lectures 등)
        newData[section][field][index] = {
          ...newData[section][field][index],
          [name]: type === 'checkbox' ? checked : value
        };
      } else {
        // 단순 객체 처리
        newData[section] = {
          ...newData[section],
          [name]: value
        };
      }
    } else {
      // 최상위 필드 처리
      newData[name] = value;
    }

    return newData;
  });
};
