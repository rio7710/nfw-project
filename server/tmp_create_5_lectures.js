(async () => {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;
  const base = 'http://localhost:5000/api';
  try {
    const timestamp = Date.now();
    const email = `testuser${timestamp}@example.com`;
    const password = 'pass123';
    const name = '자동테스트사용자';

    console.log('1) create user', email);
    let res = await fetch(base + '/users', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ name, email, password })
    });
    console.log('create user status', res.status);
    let created = await res.json().catch(()=>null);
    console.log(created);

    console.log('2) login');
    res = await fetch(base + '/users/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email, password }) });
    const login = await res.json();
    console.log('login status', res.status, login.error ? login.error : 'ok');
    const token = login.token;
    if (!token) return console.error('로그인 실패, 토큰 없음');

    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token };

    for (let i = 1; i <= 5; i++) {
      const lectureData = { title: `테스트강의 ${i}`, description: `자동 생성된 테스트 강의 ${i}` };
      console.log(`\n--- Creating lecture ${i}`);
      res = await fetch(base + '/lectures', { method: 'POST', headers, body: JSON.stringify(lectureData) });
      const lectureRes = await res.json();
      console.log('create lecture status', res.status);
      console.log(JSON.stringify(lectureRes, null, 2));
      const lectureId = lectureRes.data?._id || lectureRes._id;
      if (!lectureId) continue;

      // create a simple plan with 2 sessions
      const planPayload = {
        introduction: `이것은 테스트 강의 ${i}의 소개입니다.`,
        objective: `학습 목표 ${i}`,
        weeklyPlans: [],
        sessions: [
          { number: 1, moduleGroup: '모듈1', title: `세션 ${i}-1`, objectives: '목표1', content: '내용1', durationMinutes: 45, category: 'lecture' },
          { number: 2, moduleGroup: '모듈2', title: `세션 ${i}-2`, objectives: '목표2', content: '내용2', durationMinutes: 30, category: 'lecture' }
        ],
        evaluation: {},
        textbook: ''
      };

      res = await fetch(`${base}/lectures/${lectureId}/plan`, { method: 'POST', headers, body: JSON.stringify(planPayload) });
      const planRes = await res.json().catch(()=>null);
      console.log('save plan status', res.status);
      console.log(JSON.stringify(planRes, null, 2));
    }

    console.log('\nAll done');
  } catch (err) {
    console.error('Error', err);
  }
})();
