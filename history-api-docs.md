# 히스토리 로그 시스템 API 문서

작성일: 2025년 9월 5일

## 1. 서버 API

### 1.1 히스토리 로그 조회

```javascript
GET /history
```

#### Query Parameters

- `startDate`: 시작 날짜 (YYYY-MM-DD)
- `endDate`: 종료 날짜 (YYYY-MM-DD)
- `userId`: 사용자 ID
- `actionType`: 작업 유형 ('create', 'update', 'delete')

#### 응답 형식

```javascript
{
  logs: [
    {
      id: String,
      userId: {
        _id: String,
        name: String,
        email: String,
        role: String
      },
      actionType: String,
      details: String,
      timestamp: Date,
      changes: Object
    }
  ]
}
```

### 1.2 히스토리 로그 상세 정보

```javascript
GET /history/:id/detail
```

#### 응답 데이터

```javascript
{
  log: {
    id: String,
    userId: {
      _id: String,
      name: String,
      email: String,
      role: String
    },
    actionType: String,
    details: String,
    timestamp: Date,
    changes: Object,
    relatedId: String,
    relatedModel: String
  }
}
```

## 2. WebSocket 이벤트

### 2.1 실시간 히스토리 업데이트

```javascript
socket.on('history:update', data)
```

#### 이벤트 데이터

```javascript
{
  id: String,
  user: String,
  userId: {
    _id: String,
    name: String,
    email: String,
    role: String
  },
  action: String,
  details: String,
  timestamp: Date,
  changes: Object
}
```

## 3. 클라이언트 구현

### 3.1 컴포넌트 구조

- `BottomBar.jsx`: 하단 바와 최근 활동 표시
- `HistoryLogWindow.jsx`: 히스토리 로그 창
- `HistoryLogFilter.jsx`: 히스토리 필터링 컴포넌트

### 3.2 주요 기능

#### 히스토리 로그 창 상태 관리

```javascript
const [logs, setLogs] = useState([]);
const [filters, setFilters] = useState({
  startDate: format(new Date(), 'yyyy-MM-dd'),
  endDate: format(new Date(), 'yyyy-MM-dd'),
  userId: '',
  actionType: ''
});
```

#### 실시간 업데이트 처리

```javascript
useEffect(() => {
  if (!socket || !isVisible) return;

  const handleHistoryUpdate = (newLog) => {
    setLogs(prev => {
      const existingLog = prev.find(log => log.id === newLog.id);
      if (existingLog) {
        return prev.map(log => log.id === newLog.id ? newLog : log);
      }
      return [newLog, ...prev];
    });
  };

  socket.on('history:update', handleHistoryUpdate);
  return () => socket.off('history:update', handleHistoryUpdate);
}, [socket, isVisible]);
```

### 3.3 데이터 가져오기

```javascript
const fetchLogs = async () => {
  try {
    setLoading(true);
    const data = await fetchHistoryLogs(filters);
    setLogs(data.logs || []);
  } catch (error) {
    console.error('히스토리 로그 가져오기 실패:', error);
  } finally {
    setLoading(false);
  }
};
```

## 4. 데이터베이스 스키마

### 4.1 History 모델

```javascript
const historySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  actionType: {
    type: String,
    enum: ['create', 'update', 'delete'],
    required: true
  },
  details: {
    type: String,
    required: true
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'relatedModel'
  },
  relatedModel: {
    type: String,
    enum: ['Lecture', 'Session', 'User']
  },
  changes: {
    type: Object
  }
});
```

## 5. 주의사항 및 개선사항

### 5.1 현재 알려진 문제

- 창을 닫았다가 다시 열 때 데이터 상태 관리 주의 필요
- 실시간 업데이트 시 중복 데이터 처리 확인

### 5.2 성능 최적화

- 대량의 로그 데이터 처리 시 페이지네이션 구현 필요
- 실시간 업데이트 시 불필요한 리렌더링 방지

### 5.3 보안

- 사용자 권한에 따른 로그 접근 제어
- 민감한 정보 필터링

## 6. 향후 개선 계획

1. 로그 데이터 필터링 기능 강화
2. 로그 내보내기 기능 추가 (CSV, JSON 형식)
3. 로그 검색 기능 개선
4. 사용자별 로그 뷰 커스터마이징
5. 로그 보존 기간 정책 수립
