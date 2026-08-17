const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'portfolio.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Initialize Tables and Seed Initial Data
function initDatabase() {
  db.serialize(() => {
    // 1. Profile Table
    db.run(`
      CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        title TEXT NOT NULL,
        headline TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        location TEXT NOT NULL,
        linkedin TEXT NOT NULL,
        github TEXT NOT NULL,
        summary TEXT NOT NULL,
        cgpa TEXT NOT NULL,
        college TEXT NOT NULL,
        degree TEXT NOT NULL,
        graduation_year TEXT NOT NULL
      )
    `);

    // 2. Projects Table
    db.run(`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        tags TEXT NOT NULL,
        description TEXT NOT NULL,
        bullets TEXT NOT NULL,
        github TEXT,
        demo TEXT,
        featured INTEGER DEFAULT 0,
        icon TEXT DEFAULT '💻',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Skills Table
    db.run(`
      CREATE TABLE IF NOT EXISTS skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        level INTEGER DEFAULT 80,
        icon TEXT
      )
    `);

    // 4. Education Table
    db.run(`
      CREATE TABLE IF NOT EXISTS education (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        institution TEXT NOT NULL,
        degree TEXT NOT NULL,
        duration TEXT NOT NULL,
        score TEXT NOT NULL,
        location TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 5. Certifications & Achievements Table
    db.run(`
      CREATE TABLE IF NOT EXISTS certifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        issuer TEXT NOT NULL,
        type TEXT NOT NULL,
        badge_icon TEXT,
        description TEXT
      )
    `);

    // 6. Contact Messages Table
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_read INTEGER DEFAULT 0
      )
    `);

    // Seed Data if empty
    db.get(`SELECT COUNT(*) as count FROM profile`, (err, row) => {
      if (err) return console.error(err);
      if (row.count === 0) {
        seedInitialData();
      }
    });
  });
}

function seedInitialData() {
  console.log('Seeding initial resume & portfolio data...');

  // Seed Profile
  const profileStmt = db.prepare(`
    INSERT INTO profile (name, title, headline, email, phone, location, linkedin, github, summary, cgpa, college, degree, graduation_year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  profileStmt.run(
    'Ritwik Patil',
    'Third-Year Computer Science & Engineering Student',
    'Passionate about Python, Machine Learning, IoT & Full-Stack Development',
    'rritwikpatil11@gmail.com',
    '+91 8310254186',
    'Karnataka, India',
    'https://linkedin.com/in/ritwikpatil',
    'https://github.com/ritwikpatil',
    'Third-year Computer Science and Engineering student with a strong foundation in Python, C, and C++, alongside hands-on experience with MySQL, Git, and object-oriented design. Passionate about building efficient, user-friendly software applications and eager to contribute to real-world software development projects as a fresher.',
    '7.8 / 10.0',
    'Tontadarya College of Engineering, Gadag',
    'Bachelor of Engineering in Computer Science & Engineering',
    '2023 - 2027'
  );
  profileStmt.finalize();

  // Seed Projects
  const projectStmt = db.prepare(`
    INSERT INTO projects (title, category, tags, description, bullets, github, demo, featured, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projects = [
    {
      title: 'Smart Energy Efficiency Framework with ML-Based Object Tracking',
      category: 'AI / ML & IoT',
      tags: 'Python, Machine Learning, IoT, Computer Vision, Energy Analytics',
      description: 'An autonomous smart energy optimization system that eliminates manual intervention in monitoring and managing appliance-level energy consumption using real-time ML-based object detection.',
      bullets: JSON.stringify([
        'Designed a fully autonomous system that eliminates manual intervention in monitoring and managing appliance-level energy consumption using real-time ML-based object detection.',
        'Implemented activity detection algorithms that improved recognition accuracy and significantly reduced false appliance-switching events, ensuring stable and reliable system operation.',
        'Integrated an automated notification and alert module that dispatches real-time alerts to the host upon detecting anomalous energy usage, enabling prompt corrective action.',
        'Developed a user-friendly web interface to visualize energy metrics and system activity, enhancing usability for non-technical users.'
      ]),
      github: 'https://github.com/ritwikpatil/smart-energy-ml-framework',
      demo: '#',
      featured: 1,
      icon: '⚡'
    },
    {
      title: 'Full-Stack Personal Portfolio & Project Hub',
      category: 'Full-Stack Web',
      tags: 'Node.js, Express.js, SQLite, JavaScript, HTML5, CSS3, REST API',
      description: 'A dynamic, high-performance personal portfolio built with Node.js and Express backend, featuring SQLite-driven project management, real-time contact inbox, and theme customization.',
      bullets: JSON.stringify([
        'Architected a responsive single-page full-stack web application with smooth glassmorphism aesthetics and dark/light mode.',
        'Engineered modular REST APIs in Express.js supporting dynamic project querying, skills retrieval, and contact form persistence.',
        'Integrated interactive modal dialogs for project deep-dives and an in-app interactive resume viewer.'
      ]),
      github: 'https://github.com/ritwikpatil',
      demo: '#',
      featured: 1,
      icon: '🌐'
    },
    {
      title: 'Hospital & Patient Management DBMS',
      category: 'DBMS & Software Dev',
      tags: 'Python, MySQL, Relational Database, OOP, CRUD',
      description: 'A database-driven application designed to streamline patient records, doctor scheduling, and automated billing calculation with normalized SQL schemas.',
      bullets: JSON.stringify([
        'Engineered normalized relational tables in MySQL enforcing referential integrity and optimized indexed queries.',
        'Implemented clean Object-Oriented business logic for appointment queuing, patient history logging, and invoice generation.',
        'Built administrative search and filtering mechanisms for swift record lookups.'
      ]),
      github: 'https://github.com/ritwikpatil',
      demo: '#',
      featured: 0,
      icon: '🏥'
    },
    {
      title: 'Algorithm & Data Structure Visualizer',
      category: 'Algorithms & Core CS',
      tags: 'C++, Python, DSA, Graph Traversal, Benchmarking',
      description: 'An educational benchmarking suite and algorithm simulator designed to visualize sorting algorithms, search trees, and graph traversals.',
      bullets: JSON.stringify([
        'Implemented visual step-by-step executions of Quick Sort, Merge Sort, Dijkstra’s Algorithm, and BFS/DFS.',
        'Analyzed and benchmarked time & space complexity over randomized data distributions.',
        'Built interactive control parameters to inspect algorithm states in real time.'
      ]),
      github: 'https://github.com/ritwikpatil',
      demo: '#',
      featured: 0,
      icon: '📊'
    }
  ];

  projects.forEach(p => {
    projectStmt.run(p.title, p.category, p.tags, p.description, p.bullets, p.github, p.demo, p.featured, p.icon);
  });
  projectStmt.finalize();

  // Seed Skills
  const skillStmt = db.prepare(`INSERT INTO skills (category, name, level, icon) VALUES (?, ?, ?, ?)`);
  const skills = [
    // Programming Languages
    { category: 'Programming Languages', name: 'Python', level: 92, icon: 'fab fa-python' },
    { category: 'Programming Languages', name: 'C', level: 80, icon: 'fas fa-code' },
    { category: 'Programming Languages', name: 'C++', level: 85, icon: 'fas fa-laptop-code' },
    { category: 'Programming Languages', name: 'JavaScript (ES6+)', level: 78, icon: 'fab fa-js-square' },

    // Frontend
    { category: 'Frontend', name: 'HTML5', level: 90, icon: 'fab fa-html5' },
    { category: 'Frontend', name: 'CSS3 / Modern Layouts', level: 85, icon: 'fab fa-css3-alt' },
    { category: 'Frontend', name: 'Responsive Web Design', level: 88, icon: 'fas fa-mobile-alt' },
    { category: 'Frontend', name: 'DOM Manipulation & Fetch API', level: 82, icon: 'fas fa-exchange-alt' },

    // Databases
    { category: 'Databases', name: 'MySQL', level: 85, icon: 'fas fa-database' },
    { category: 'Databases', name: 'SQLite', level: 85, icon: 'fas fa-server' },
    { category: 'Databases', name: 'Relational Schema Design', level: 82, icon: 'fas fa-project-diagram' },
    { category: 'Databases', name: 'SQL Query Optimization', level: 80, icon: 'fas fa-bolt' },

    // Tools & Technologies
    { category: 'Tools & Technologies', name: 'Git', level: 88, icon: 'fab fa-git-alt' },
    { category: 'Tools & Technologies', name: 'GitHub', level: 88, icon: 'fab fa-github' },
    { category: 'Tools & Technologies', name: 'VS Code', level: 92, icon: 'fas fa-terminal' },
    { category: 'Tools & Technologies', name: 'Node.js & Express', level: 75, icon: 'fab fa-node-js' },

    // Core Concepts
    { category: 'Core Concepts', name: 'Object-Oriented Programming (OOP)', level: 90, icon: 'fas fa-cubes' },
    { category: 'Core Concepts', name: 'Data Structures & Algorithms (DSA)', level: 85, icon: 'fas fa-network-wired' },
    { category: 'Core Concepts', name: 'Database Management Systems (DBMS)', level: 85, icon: 'fas fa-table' },
    { category: 'Core Concepts', name: 'Operating Systems', level: 80, icon: 'fas fa-microchip' }
  ];

  skills.forEach(s => {
    skillStmt.run(s.category, s.name, s.level, s.icon);
  });
  skillStmt.finalize();

  // Seed Education
  const eduStmt = db.prepare(`
    INSERT INTO education (institution, degree, duration, score, location, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const education = [
    {
      institution: 'Tontadarya College of Engineering, Gadag',
      degree: 'Bachelor of Engineering (BE) in Computer Science & Engineering',
      duration: '2023 – 2027',
      score: 'CGPA: 7.8 / 10.0',
      location: 'Gadag, Karnataka',
      sort_order: 1
    },
    {
      institution: 'Konnur Science PU College Yallatti',
      degree: 'Higher Secondary Certificate (HSC / 12th)',
      duration: '2022 – 2023',
      score: 'Percentage: 78%',
      location: 'Bagalkot, Karnataka',
      sort_order: 2
    },
    {
      institution: 'Hem Vem English Medium School, Lokapur',
      degree: 'Secondary School Leaving Certificate (SSLC / 10th)',
      duration: '2020 – 2021',
      score: 'Percentage: 68%',
      location: 'Lokapur, Karnataka',
      sort_order: 3
    }
  ];

  education.forEach(e => {
    eduStmt.run(e.institution, e.degree, e.duration, e.score, e.location, e.sort_order);
  });
  eduStmt.finalize();

  // Seed Certifications & Achievements
  const certStmt = db.prepare(`
    INSERT INTO certifications (title, issuer, type, badge_icon, description)
    VALUES (?, ?, ?, ?, ?)
  `);
  const certifications = [
    {
      title: 'Python Programming',
      issuer: 'AI for Techies',
      type: 'Certification',
      badge_icon: '🐍',
      description: 'Comprehensive certification covering Python fundamentals, OOP, scripting, data manipulation, and practical project development.'
    },
    {
      title: 'Data Structures & Algorithms',
      issuer: 'Infosys Springboard',
      type: 'Certification',
      badge_icon: '🌲',
      description: 'In-depth mastery of core algorithms, asymptotic analysis, arrays, linked lists, trees, graphs, sorting, and dynamic programming.'
    },
    {
      title: 'Be 10x AI Workshop',
      issuer: 'Be 10x',
      type: 'Certification & Workshop',
      badge_icon: '⚡',
      description: 'Hands-on practical training in generative AI tooling, prompt engineering, and modern AI productivity workflows.'
    },
    {
      title: 'College-Level Tech Competition',
      issuer: 'Tontadarya College of Engineering',
      type: 'Achievement',
      badge_icon: '🏆',
      description: 'Demonstrated advanced problem-solving, rapid algorithmic thinking, and technical aptitude in a competitive collegiate environment.'
    }
  ];

  certifications.forEach(c => {
    certStmt.run(c.title, c.issuer, c.type, c.badge_icon, c.description);
  });
  certStmt.finalize();

  console.log('Database initialized and seeded successfully!');
}

module.exports = {
  db,
  initDatabase
};
