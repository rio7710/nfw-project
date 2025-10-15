const http = require('http');

const baseHost = 'localhost';
const basePort = 5000;

function req(path, method='GET', body=null, token=null) {
  const options = {
    hostname: baseHost,
    port: basePort,
    path,
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };
  if (token) options.headers['Authorization'] = 'Bearer ' + token;

  return new Promise((resolve, reject) => {
    const r = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(data); } catch (e) { parsed = data; }
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    r.on('error', reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

(async () => {
  try {
    const timestamp = Date.now();
    const email = `apitest${timestamp}@example.com`;
    const password = 'pass123';
    const name = '자동테스트사용자';

    console.log('Creating user', email);
    let r = await req('/api/users', 'POST', { name, email, password });
    console.log('user create', r.status, r.body && r.body.error ? r.body.error : 'ok');

    console.log('Logging in');
    r = await req('/api/users/login', 'POST', { email, password });
    console.log('login', r.status);
    if (!r.body || !r.body.token) return console.error('login failed', r.body);
    const token = r.body.token;

    for (let i=1;i<=5;i++) {
      console.log(`\n--- create lecture ${i}`);
      const lectureData = { title: `테스트강의 ${i}`, description: `자동 생성된 테스트 강의 ${i}` };
      let lr = await req('/api/lectures', 'POST', lectureData, token);
      console.log('create lecture', lr.status);
      console.log(JSON.stringify(lr.body));
      const lectureId = lr.body && lr.body.data && lr.body.data._id;
      if (!lectureId) continue;

      const planPayload = {
        introduction: `자동 생성된 강의 ${i} 소개`,
        objective: `목표 ${i}`,
        weeklyPlans: [],
        sessions: [
          { number: 1, moduleGroup: '모듈1', title: `세션 ${i}-1`, objectives: '목표1', content: '내용1', durationMinutes: 45, category: 'lecture' },
          { number: 2, moduleGroup: '모듈2', title: `세션 ${i}-2`, objectives: '목표2', content: '내용2', durationMinutes: 30, category: 'lecture' }
        ],
        evaluation: {},
        textbook: ''
      };

      const pr = await req(`/api/lectures/${lectureId}/plan`, 'POST', planPayload, token);
      console.log('save plan', pr.status);
      console.log(JSON.stringify(pr.body, null, 2));
    }

    console.log('\nDone');
  } catch (err) {
    console.error('err', err);
  }
})();
