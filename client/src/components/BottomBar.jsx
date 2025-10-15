import React from 'react';
import { useSocket } from '../utils/socket';
import HistoryLogWindow from './HistoryLogWindow';

const BottomBar = () => {
  // 히스토리 로그 창 표시 상태
  const [showHistory, setShowHistory] = React.useState(false);

  // 현재 작업 중인 사용자 정보 상태
  const [currentUser, setCurrentUser] = React.useState({
    image: '',
    name: '',
    status: ''
  });

  // 최근 활동 로그 상태
  const [recentActivities, setRecentActivities] = React.useState([]);
  
  // 실시간 업데이트 구독
  const { socket, isConnected } = useSocket();
  
  React.useEffect(() => {
    if (!socket) return;

    const handleHistoryUpdate = (newLog) => {
      console.log('New history log received:', newLog);
      setRecentActivities(prev => {
        const updated = [newLog, ...prev].slice(0, 3);
        return updated;
      });
    };
    
    socket.on('history:update', handleHistoryUpdate);

    return () => {
      socket.off('history:update', handleHistoryUpdate);
    };
  }, [socket]);

  // 시스템 상태
  const [systemStatus, setSystemStatus] = React.useState({
    isSaved: true,
    isSynced: true,
    isOnline: true
  });

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-screen-xl mx-auto px-4 h-full flex items-center justify-between">
        {/* 현재 사용자 정보 */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
            {currentUser.image && (
              <img 
                src={currentUser.image} 
                alt={currentUser.name} 
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div>
            <p className="text-sm font-medium">{currentUser.name || '사용자 없음'}</p>
            <p className="text-xs text-gray-500">{currentUser.status || '대기 중'}</p>
          </div>
        </div>

        {/* 최근 활동 미니 로그 */}
        <div className="flex-1 max-w-md mx-8">
          <div className="flex items-center space-x-2">
            <div className="flex-1">
              {recentActivities.slice(0, 3).map((activity, index) => (
                <p key={activity._id || index} className="text-xs truncate text-gray-600">
                  <span className="font-medium text-gray-900">{activity.user}</span>
                  <span className="mx-1">님이</span>
                  <span className="text-gray-700">{activity.details}</span>
                  <span className="ml-1 text-gray-400">
                    {new Date(activity.timestamp).toLocaleTimeString('ko-KR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </p>
              ))}
            </div>
            <button 
              className="text-xs text-blue-600 hover:text-blue-800"
              onClick={() => setShowHistory(!showHistory)}
            >
              {showHistory ? '숨기기' : '더보기'}
            </button>
          </div>
        </div>

        {/* 빠른 작업 메뉴 */}
        <div className="flex items-center space-x-4">
          <button className="text-sm px-3 py-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100">
            새 세션
          </button>
          <button className="text-sm px-3 py-1 rounded-md bg-green-50 text-green-600 hover:bg-green-100">
            CSV 가져오기
          </button>
          <button className="text-sm px-3 py-1 rounded-md bg-purple-50 text-purple-600 hover:bg-purple-100">
            내보내기
          </button>
        </div>

        {/* 시스템 상태 표시 */}
        <div className="flex items-center space-x-3 ml-4">
          <div className={`w-2 h-2 rounded-full ${systemStatus.isSaved ? 'bg-green-400' : 'bg-yellow-400'}`} 
               title={systemStatus.isSaved ? '저장됨' : '저장 중'} />
          <div className={`w-2 h-2 rounded-full ${systemStatus.isSynced ? 'bg-green-400' : 'bg-yellow-400'}`}
               title={systemStatus.isSynced ? '동기화됨' : '동기화 중'} />
          <div className={`w-2 h-2 rounded-full ${systemStatus.isOnline ? 'bg-green-400' : 'bg-red-400'}`}
               title={systemStatus.isOnline ? '온라인' : '오프라인'} />
        </div>
      </div>
      <HistoryLogWindow 
        isVisible={showHistory} 
        onClose={() => setShowHistory(false)} 
      />
    </div>
  );
};

export default BottomBar;
