(async () => {
  const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
  const base = 'http://localhost:5000/api';
  try {
    // 1) create user
    let res = await fetch(base + '/users', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ name: 'test user', email: 'test@example.com', password: 'pass123' })
    });
    console.log('create user', res.status);
    const created = await res.json().catch(()=>null);
    console.log(created);

    // 2) login
    res = await fetch(base + '/users/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email: 'test@example.com', password: 'pass123' }) });
    console.log('login', res.status);
    const login = await res.json();
    console.log(login);
    const token = login.token;
    if (!token) return console.log('no token, abort');

    // 3) create lecture
    res = await fetch(base + '/lectures', { method: 'POST', headers: {'Content-Type':'application/json', Authorization: 'Bearer ' + token}, body: JSON.stringify({ title: 'API Test Lecture', description: 'desc' }) });
    console.log('create lecture', res.status);
    const lecture = await res.json();
    console.log(lecture);
    const lectureId = lecture._id || lecture.data?._id || lecture.id;
    if (!lectureId) return console.log('no lecture id');

    // 4) save lecture plan with sessions (one with externalKey)
    const planPayload = {
      introduction: 'intro', objective: 'obj', weeklyPlans: [], sessions: [
        { externalKey: 'a1234567', number: 1, moduleGroup: 'module1', title: 'Session A', objectives: 'objA', content: 'contentA', durationMinutes: 45, category: 'lec' },
        { number: 2, moduleGroup: 'module1', title: 'Session B', objectives: 'objB', content: 'contentB', durationMinutes: 30, category: 'lec' }
      ], evaluation: '', textbook: ''
    };
    res = await fetch(base + `/lectures/${lectureId}/plan`, { method: 'POST', headers: {'Content-Type':'application/json', Authorization: 'Bearer ' + token}, body: JSON.stringify(planPayload) });
    console.log('save plan', res.status);
    const planRes = await res.json();
    console.log(JSON.stringify(planRes, null, 2));

    // 5) fetch plan
    res = await fetch(base + `/lectures/${lectureId}/plan`, { method: 'GET' });
    console.log('get plan', res.status);
    const fetched = await res.json();
    console.log(JSON.stringify(fetched, null, 2));
  } catch (err) {
    console.error(err);
  }
})();
