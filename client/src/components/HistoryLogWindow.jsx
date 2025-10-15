import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useCallback, useEffect, useState } from 'react';
import { fetchHistoryDetail, fetchHistoryLogs } from '../api/history';
import { useSocket } from '../utils/socket';

const HistoryLogWindow = ({ isVisible, onClose }) => {
  const [filterType, setFilterType] = useState('all');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState(() => ({
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    userId: '',
    actionType: ''
  }));
  
  // 컴포넌트가 처음 마운트될 때 초기 필터 설정
  useEffect(() => {
    setFilters({
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(new Date(), 'yyyy-MM-dd'),
      userId: '',
      actionType: ''
    });
  }, []);
  
  const { socket, isConnected } = useSocket();

  // 히스토리 데이터 가져오기
  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchHistoryLogs(filters);
      setLogs(data.logs || []);
    } catch (error) {
      console.error('히스토리 로그 가져오기 실패:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // 상세 정보 가져오기
  const handleLogClick = async (logId) => {
    if (!logId) {
      console.warn('유효하지 않은 로그 ID:', logId);
      return;
    }
    try {
      const detail = await fetchHistoryDetail(logId);
      if (!detail) {
        console.warn('로그 상세 정보가 없습니다:', logId);
        return;
      }
      setSelectedLog(detail);
    } catch (error) {
      console.error('히스토리 상세 정보 가져오기 실패:', error);
    }
  };

  // 실시간 업데이트 구독
  useEffect(() => {
    if (!socket || !isVisible) return;

    const handleHistoryUpdate = (newLog) => {
      console.log('History window received new log:', newLog);
      setLogs(prev => {
        // 중복 제거하면서 새로운 로그 추가
        const existingLog = prev.find(log => log.id === newLog.id);
        if (existingLog) {
          return prev.map(log => log.id === newLog.id ? newLog : log);
        }
        return [newLog, ...prev];
      });
    };

    socket.on('history:update', handleHistoryUpdate);

    return () => {
      socket.off('history:update', handleHistoryUpdate);
    };
  }, [socket, isVisible]);

  // 컴포넌트가 표시되거나 필터가 변경될 때 데이터 다시 가져오기
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (!isVisible) return;
      
      try {
        setLoading(true);
        console.log('Fetching history logs with filters:', filters);
        const data = await fetchHistoryLogs(filters);
        
        if (isMounted && isVisible) {
          console.log('Received history logs:', data);
          setLogs(data.logs || []);
        }
      } catch (error) {
        console.error('히스토리 로그 가져오기 실패:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
      if (!isVisible) {
        setLogs([]);
        setSelectedLog(null);
      }
    };
  }, [isVisible, filters]);

  // 필터 적용 함수
  const handleFilterChange = (type, value) => {
    setFilters(prev => ({
      ...prev,
      [type]: value
    }));
  };

  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 shadow-lg"
      style={{ height: '300px', userSelect: 'none' }}
    >
      <div className="h-full flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200">
          <div className="flex space-x-4">
            <h3 className="font-semibold">히스토리 로그</h3>
            <div className="flex items-center space-x-4">
              {/* 날짜 필터 */}
              <input
                type="date"
                className="text-sm border rounded px-2 py-1"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
              />
              <span className="text-sm">~</span>
              <input
                type="date"
                className="text-sm border rounded px-2 py-1"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
              />
              
              {/* 작업 유형 필터 */}
              <select
                className="text-sm border rounded px-2 py-1"
                value={filters.actionType}
                onChange={(e) => handleFilterChange('actionType', e.target.value)}
              >
                <option value="">모든 작업</option>
                <option value="create">생성</option>
                <option value="update">수정</option>
                <option value="delete">삭제</option>
              </select>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center space-x-1 px-3 py-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
          >
            <span className="text-sm">닫기</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* 로그 목록 */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-gray-500">로딩 중...</span>
            </div>
          ) : (
            logs.map(log => (
              <div
                key={log.id || log._id}
                className={`px-4 py-2 border-b border-gray-100 ${log.id || log._id ? 'hover:bg-gray-50 cursor-pointer' : ''}`}
                onClick={() => (log.id || log._id) && handleLogClick(log.id || log._id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-900">
                      {log.user}
                    </span>
                    <span className="text-sm text-gray-500">
                      {log.action}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm', { locale: ko })}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {log.details}
                </p>
              </div>
            ))
          )}
        </div>

        {/* 상세 정보 모달 */}
        {selectedLog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">상세 정보</h3>
                <button 
                  onClick={() => setSelectedLog(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-500">작업자</h4>
                  <p className="mt-1">{selectedLog.user}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">작업 시간</h4>
                  <p className="mt-1">
                    {format(new Date(selectedLog.timestamp), 'yyyy년 MM월 dd일 HH:mm:ss', { locale: ko })}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">작업 내용</h4>
                  <pre className="mt-1 p-3 bg-gray-50 rounded-md overflow-x-auto">
                    <code>{JSON.stringify(selectedLog.changes, null, 2)}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryLogWindow;
