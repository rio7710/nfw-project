import api from './axiosInstance';

// =============================================
// Lecture API Calls
// =============================================

export const fetchAllLectures = async () => {
  try {
    const response = await api.get('/lectures/withplan');
    return response.data.data;
  } catch (error) {
    console.error('Error fetching lectures:', error);
    throw error;
  }
};

export const fetchLectureById = async (id) => {
  try {
    const response = await api.get(`/lectures/${id}`);
    return response.data.data;
  } catch (error) {
    console.error(`Error fetching lecture ${id}:`, error);
    throw error;
  }
};

export const fetchLectureWithSessions = async (id) => {
  try {
    const [lectureResponse, planResponse] = await Promise.all([
      api.get(`/lectures/${id}`),
      api.get(`/lectures/${id}/plan`)
    ]);
    const lecture = lectureResponse.data.data;
    
    // 강의의 세션 정보가 이미 포함되어 있다고 가정
    return {
      lecture,
      sessions: lecture.sessions || []
    };
  } catch (error) {
    console.error(`Error fetching lecture ${id}:`, error);
    throw error;
  }
};

export const updateLecture = async (id, lectureData) => {
  try {
    const response = await api.put(`/lectures/${id}`, lectureData);
    return response.data.data;
  } catch (error) {
    console.error(`Error updating lecture ${id}:`, error);
    throw error;
  }
};

export const createLecture = async (lectureData) => {
  try {
    const response = await api.post('/lectures', lectureData);
    return response.data.data;
  } catch (error) {
    console.error('Error creating lecture:', error);
    throw error;
  }
};

export const createOrUpdateLecturePlan = async (lectureId, planData) => {
  try {
    const response = await api.post(`/lectures/${lectureId}/plan`, planData);
    return response.data.data;
  } catch (error) {
    console.error('Error updating lecture plan:', error);
    throw error;
  }
};

// =============================================
// Lecture Plan API Calls
// =============================================

export const fetchLecturePlan = async (lectureId) => {
  try {
    const response = await api.get(`/lectures/${lectureId}/plan`);
    return response.data.data;
  } catch (error) {
    // It's okay if a plan doesn't exist, so we can handle 404s gracefully
    if (error.response && error.response.status === 404) {
      return null;
    }
    console.error(`Error fetching lecture plan for ${lectureId}:`, error);
    throw error;
  }
};

export const saveLecturePlan = async (lectureId, planData) => {
  try {
    // 기본적인 데이터 검증
    if (!lectureId) {
      throw new Error('강의 ID가 필요합니다.');
    }

    if (!planData || typeof planData !== 'object') {
      throw new Error('올바른 강의 계획서 데이터가 필요합니다.');
    }

    const response = await api.post(`/lectures/${lectureId}/plan`, planData);
    
    if (!response.data || !response.data.data) {
      throw new Error('서버 응답이 올바르지 않습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error(`Error saving lecture plan for ${lectureId}:`, error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};
