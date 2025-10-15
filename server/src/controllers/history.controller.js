const History = require('../models/History');
const { success, error } = require('../utils/response.helper');

// 테스트용 더미 데이터 생성
exports.createDummyLogs = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return error(res, '사용자 정보를 찾을 수 없습니다.');
    }

    console.log('Creating dummy data for user:', req.user._id);

    const dummyData = [
      {
        userId: req.user._id,
        actionType: 'create',
        details: '새 강의 생성: "웹 프로그래밍 기초"',
        timestamp: new Date(),
        relatedModel: 'Lecture',
        changes: {
          title: '웹 프로그래밍 기초',
          description: '웹 개발의 기초를 배우는 강의입니다.'
        }
      },
      {
        userId: req.user._id,
        actionType: 'update',
        details: '강의계획서 수정: "알고리즘의 이해"',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30분 전
        relatedModel: 'Lecture',
        changes: {
          oldValue: { week: 3, content: '정렬 알고리즘' },
          newValue: { week: 3, content: '정렬 알고리즘과 실습' }
        }
      },
      {
        userId: req.user._id,
        actionType: 'delete',
        details: '세션 삭제: "3주차 실습"',
        timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1시간 전
        relatedModel: 'Session',
        changes: {
          deletedSession: { title: '3주차 실습', type: 'practical' }
        }
      }
    ];

    console.log('Inserting dummy data...');
    const logs = await History.insertMany(dummyData);
    console.log('Inserted logs:', logs);
    
    // WebSocket으로 실시간 알림 전송
    if (global.io) {
      console.log('Broadcasting via WebSocket...');
      for (const log of logs) {
        const populatedLog = await log.populate('userId', 'name email role');
        const eventData = {
          _id: log._id,
          id: log._id,
          user: populatedLog.userId?.name || 'Unknown User',
          userId: populatedLog.userId,
          action: log.actionType,
          actionType: log.actionType,
          details: log.details,
          timestamp: log.timestamp,
          changes: log.changes
        };
        console.log('Emitting history:update event with data:', eventData);
        global.io.emit('history:update', eventData);
      }
    } else {
      console.warn('WebSocket (io) not initialized');
    }

    return success(res, { message: '더미 데이터가 생성되었습니다.', logs });
  } catch (err) {
    return error(res, err.message);
  }
};

// 히스토리 로그 조회
exports.getLogs = async (req, res) => {
  try {
    const { startDate, endDate, userId, actionType } = req.query;
    console.log('Fetching history logs with params:', { startDate, endDate, userId, actionType });
    const query = {};

    if (startDate && endDate) {
      query.timestamp = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59.999Z')
      };
    }

    if (userId) {
      query.userId = userId;
    }

    if (actionType) {
      query.actionType = actionType;
    }

    console.log('Executing query:', query);
    const logs = await History.find(query)
      .sort({ timestamp: -1 })
      .populate('userId', 'name email role')
      .limit(100);
    
    // 로그 데이터 포맷팅
    const formattedLogs = logs.map(log => ({
      ...log.toObject(),
      id: log._id,
      user: log.userId?.name || 'Unknown User'
    }));

    console.log(`Found ${logs.length} logs`);
    return success(res, { logs: formattedLogs });
  } catch (err) {
    return error(res, err.message);
  }
};

// 히스토리 상세 정보 조회
exports.getLogDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const log = await History.findById(id)
      .populate('userId', 'username')
      .populate('relatedId');

    if (!log) {
      return error(res, '히스토리 로그를 찾을 수 없습니다.', 404);
    }

    return success(res, { log });
  } catch (err) {
    return error(res, err.message);
  }
};

// 히스토리 로그 생성 (내부 함수)
exports.createHistoryLog = async (userId, actionType, details, relatedId = null, changes = null) => {
  try {
    const log = new History({
      userId,
      actionType,
      details,
      relatedId,
      changes,
      timestamp: new Date()
    });

    await log.save();

    // 사용자 정보 가져오기
    const populatedLog = await log.populate('userId', 'name email role');
    
    // WebSocket을 통한 실시간 알림
    global.io.emit('history:update', {
      id: log._id,
      user: populatedLog.userId?.name || 'Unknown User',
      userId: populatedLog.userId,
      action: actionType,
      details,
      timestamp: log.timestamp,
      changes
    });

    return log;
  } catch (err) {
    console.error('히스토리 로그 생성 실패:', err);
    throw err;
  }
};
