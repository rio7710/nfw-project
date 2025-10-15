/**
 * ISO 날짜 문자열을 YYYY-MM-DD 형식으로 변환합니다.
 * @param {string} isoDateString - ISO 형식의 날짜 문자열 (예: "2025-09-09T00:00:00.000Z")
 * @returns {string} YYYY-MM-DD 형식의 날짜 문자열
 */
export const formatDateForInput = (isoDateString) => {
  if (!isoDateString) return '';
  try {
    const date = new Date(isoDateString);
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.error('날짜 형식 변환 오류:', error);
    return '';
  }
};

/**
 * YYYY-MM-DD 형식의 날짜 문자열을 ISO 날짜 문자열로 변환합니다.
 * @param {string} dateString - YYYY-MM-DD 형식의 날짜 문자열
 * @returns {string} ISO 형식의 날짜 문자열
 */
export const formatDateForSubmit = (dateString) => {
  if (!dateString) return '';
  try {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toISOString();
  } catch (error) {
    console.error('날짜 형식 변환 오류:', error);
    return '';
  }
};
