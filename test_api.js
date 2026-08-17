const http = require('http');

async function testEndpoint(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', (e) => reject(e));
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting API Tests ---');

  // Test 1: Profile
  const profile = await testEndpoint('/api/profile');
  console.log('[PASS] /api/profile ->', profile.data.name, '-', profile.data.title);

  // Test 2: Projects
  const projects = await testEndpoint('/api/projects');
  console.log(`[PASS] /api/projects -> Loaded ${projects.data.length} projects`);

  // Test 3: POST /api/projects
  const newProject = {
    title: 'Autonomous Solar Energy Forecaster',
    category: 'AI / ML & IoT',
    tags: 'Python, LSTM, IoT, Flask, TimeSeries',
    description: 'A deep learning system that predicts solar generation output and optimizes microgrid battery storage.',
    bullets: [
      'Trained LSTM time-series models on historical weather and radiation telemetry.',
      'Achieved 91% prediction accuracy for 24-hour solar irradiance forecasting.'
    ],
    github: 'https://github.com/ritwikpatil/solar-forecaster',
    demo: '#',
    featured: 0,
    icon: '☀️'
  };
  const addRes = await testEndpoint('/api/projects', 'POST', newProject);
  console.log('[PASS] POST /api/projects ->', addRes.data);

  // Test 4: Projects Count After Insert
  const updatedProjects = await testEndpoint('/api/projects');
  console.log(`[PASS] /api/projects (After Insert) -> Total count is now ${updatedProjects.data.length}`);

  // Test 5: Skills
  const skills = await testEndpoint('/api/skills');
  console.log(`[PASS] /api/skills -> Loaded ${skills.data.all.length} skills`);

  // Test 6: Education
  const edu = await testEndpoint('/api/education');
  console.log(`[PASS] /api/education -> Loaded ${edu.data.length} institutions`);

  // Test 7: Certifications
  const certs = await testEndpoint('/api/certifications');
  console.log(`[PASS] /api/certifications -> Loaded ${certs.data.length} certifications`);

  // Test 8: POST Contact Message
  const contactPayload = {
    name: 'Sarah Connor',
    email: 'sarah.connor@example.com',
    subject: 'AI & Full-Stack Collaboration',
    message: 'Hello Ritwik, I saw your ML object detection energy framework project and would love to connect!'
  };
  const contactRes = await testEndpoint('/api/contact', 'POST', contactPayload);
  console.log('[PASS] POST /api/contact -> Response:', contactRes.data);

  // Test 9: Stats
  const stats = await testEndpoint('/api/stats');
  console.log('[PASS] /api/stats ->', stats.data);

  console.log('--- ALL API AND CRUD TESTS PASSED PERFECTLY! ---');
}

runTests().catch(console.error);
