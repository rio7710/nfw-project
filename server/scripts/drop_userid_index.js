// 안전 경고: 실행 전에 DB 백업 권장
// 사용법: 프로젝트 루트에서 `node server/scripts/drop_userid_index.js`

const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  if (!process.env.MONGO_URI) {
    console.error('환경변수 MONGO_URI가 설정되어 있지 않습니다. .env 파일을 확인하세요.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    const coll = mongoose.connection.db.collection('instructors');

    console.log('현재 인덱스 목록:');
    console.log(await coll.indexes());

    // 인덱스 이름으로 삭제 시도
    try {
      await coll.dropIndex('userId_1');
      console.log('인덱스 userId_1 을(를) 삭제했습니다.');
    } catch (err) {
      console.warn('userId_1 인덱스 삭제 실패:', err.message);
      console.log('인덱스 목록을 다시 출력합니다:');
    }

    console.log('변경 후 인덱스 목록:');
    console.log(await coll.indexes());

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('오류:', err);
    process.exit(1);
  }
}

run();
