import axiosInstance from './axiosInstance';

export const fetchHistoryLogs = async (filters = {}) => {
  const { startDate, endDate, userId, actionType } = filters;
  const params = new URLSearchParams();
  
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (userId) params.append('userId', userId);
  if (actionType) params.append('actionType', actionType);

  const response = await axiosInstance.get(`/history?${params.toString()}`);
  return response.data;
};

export const fetchHistoryDetail = async (historyId) => {
  const response = await axiosInstance.get(`/history/${historyId}/detail`);
  return response.data;
};

export const subscribeToHistoryUpdates = (socket) => {
  socket.on('history:update', (data) => {
    console.log('History update received:', data);
    return data;
  });
};
