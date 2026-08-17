/**
 * Main Application Logic
 * Initializes UI interactions, theme switching, dynamic typing, skills matrix,
 * education timeline, certifications, contact form, and modals.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initTypingEffect();
  initNavigation();
  initSkills();
  initEducation();
  initCertifications();
  initContactForm();
  initModals();
  loadStats();
  setCurrentYear();
});

// ==========================================
// 1. THEME SWITCHER (Dark / Light)
// ==========================================
function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const currentTheme = localStorage.getItem('rp_theme') || 'dark';

  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('rp_theme', newTheme);
      updateThemeIcon(newTheme);
    });
  }

  function updateThemeIcon(theme) {
    if (!themeIcon) return;
    if (theme === 'light') {
      themeIcon.className = 'fas fa-sun';
    } else {
      themeIcon.className = 'fas fa-moon';
    }
  }
}

// ==========================================
// 2. DYNAMIC TYPING EFFECT
// ==========================================
function initTypingEffect() {
  const typingEl = document.getElementById('typing-text');
  if (!typingEl) return;

  const roles = [
    'Computer Science & Engineering Student',
    'Python & Machine Learning Developer',
    'Full-Stack Web Developer',
    'IoT & Smart Energy Framework Builder',
    'Passionate Problem Solver'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 80;

  function type() {
    const currentRole = roles[roleIdx];

    if (isDeleting) {
      typingEl.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 40;
    } else {
      typingEl.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 90;
    }

    if (!isDeleting && charIdx === currentRole.length) {
      isDeleting = true;
      typingSpeed = 1800; // Pause at end of word
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      typingSpeed = 400; // Pause before typing next word
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

// ==========================================
// 3. NAVIGATION & SCROLL HIGHLIGHT
// ==========================================
function initNavigation() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });

    // Close menu when link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.className = 'fas fa-bars';
        }
      });
    });
  }

  // Active link on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120;
      const sectionId = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(l => l.classList.remove('active'));
        if (link) link.classList.add('active');
      }
    });
  });
}

// ==========================================
// 4. SKILLS MATRIX
// ==========================================
let cachedSkills = [];

async function initSkills() {
  const skillsGrid = document.getElementById('skills-grid');
  const tabsContainer = document.getElementById('skills-tabs');
  if (!skillsGrid) return;

  try {
    const data = await api.getSkills();
    cachedSkills = data.all || [];
    renderSkills('All');

    if (tabsContainer) {
      tabsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (!btn) return;

        tabsContainer.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');

        const cat = btn.getAttribute('data-category');
        renderSkills(cat);
      });
    }
  } catch (err) {
    skillsGrid.innerHTML = `<div class="loading-state">Failed to load skills.</div>`;
  }
}

function renderSkills(category) {
  const skillsGrid = document.getElementById('skills-grid');
  if (!skillsGrid) return;

  const filtered = category === 'All' 
    ? cachedSkills 
    : cachedSkills.filter(s => s.category === category);

  if (filtered.length === 0) {
    skillsGrid.innerHTML = `<div class="loading-state">No skills found in this category.</div>`;
    return;
  }

  skillsGrid.innerHTML = filtered.map(skill => `
    <div class="skill-card">
      <div class="skill-header">
        <div class="skill-info">
          <i class="${skill.icon || 'fas fa-code'} skill-icon"></i>
          <span class="skill-name">${escapeHTML(skill.name)}</span>
        </div>
        <span class="skill-pct">${skill.level}%</span>
      </div>
      <div class="skill-progress-bar">
        <div class="skill-fill" style="width: ${skill.level}%"></div>
      </div>
    </div>
  `).join('');
}

// ==========================================
// 5. EDUCATION TIMELINE
// ==========================================
async function initEducation() {
  const timeline = document.getElementById('education-timeline');
  if (!timeline) return;

  try {
    const education = await api.getEducation();
    if (!education || education.length === 0) {
      timeline.innerHTML = `<div class="loading-state">No education records found.</div>`;
      return;
    }

    timeline.innerHTML = education.map(edu => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-card">
          <div class="timeline-header">
            <h3 class="institution-title">${escapeHTML(edu.institution)}</h3>
            <span class="timeline-duration">${escapeHTML(edu.duration)}</span>
          </div>
          <div class="degree-title">${escapeHTML(edu.degree)}</div>
          <div class="timeline-footer">
            <span class="score-badge"><i class="fas fa-award"></i> ${escapeHTML(edu.score)}</span>
            <span class="location-badge"><i class="fas fa-map-marker-alt"></i> ${escapeHTML(edu.location)}</span>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    timeline.innerHTML = `<div class="loading-state">Failed to load education.</div>`;
  }
}

// ==========================================
// 6. CERTIFICATIONS & ACHIEVEMENTS
// ==========================================
async function initCertifications() {
  const grid = document.getElementById('certifications-grid');
  if (!grid) return;

  try {
    const certs = await api.getCertifications();
    if (!certs || certs.length === 0) {
      grid.innerHTML = `<div class="loading-state">No certifications found.</div>`;
      return;
    }

    grid.innerHTML = certs.map(c => `
      <div class="cert-card">
        <div class="cert-top">
          <span class="cert-icon">${c.badge_icon || '📜'}</span>
          <div>
            <h3 class="cert-title">${escapeHTML(c.title)}</h3>
            <span class="cert-issuer">${escapeHTML(c.issuer)} &bull; ${escapeHTML(c.type)}</span>
          </div>
        </div>
        <p class="cert-desc">${escapeHTML(c.description)}</p>
      </div>
    `).join('');
  } catch (err) {
    grid.innerHTML = `<div class="loading-state">Failed to load certifications.</div>`;
  }
}

// ==========================================
// 7. CONTACT FORM SUBMISSION
// ==========================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = submitBtn?.querySelector('.btn-text');
  const btnLoader = submitBtn?.querySelector('.btn-loader');
  const feedback = document.getElementById('form-feedback');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !message) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    // Set loading state
    if (submitBtn) submitBtn.disabled = true;
    if (btnText) btnText.style.display = 'none';
    if (btnLoader) btnLoader.style.display = 'inline-block';
    if (feedback) feedback.style.display = 'none';

    try {
      const res = await api.sendContactMessage({ name, email, subject, message });
      
      // Success
      if (feedback) {
        feedback.className = 'form-feedback success';
        feedback.textContent = res.message || 'Message sent and stored in database successfully!';
        feedback.style.display = 'block';
      }
      showToast('Message sent successfully! Saved to SQLite database.', 'success');
      form.reset();
    } catch (err) {
      if (feedback) {
        feedback.className = 'form-feedback error';
        feedback.textContent = err.message || 'Failed to send message. Please try again.';
        feedback.style.display = 'block';
      }
      showToast(err.message || 'Submission failed', 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (btnText) btnText.style.display = 'inline-block';
      if (btnLoader) btnLoader.style.display = 'none';
    }
  });
}

// ==========================================
// 8. MODALS SETUP (Resume & Project Detail)
// ==========================================
function initModals() {
  // Resume Modal
  const resumeModal = document.getElementById('resume-modal');
  const openResumeBtns = [
    document.getElementById('open-resume-btn'),
    document.getElementById('hero-resume-btn')
  ].filter(Boolean);
  const resumeClose = document.getElementById('resume-close');
  const resumeBackdrop = document.getElementById('resume-backdrop');

  const openResume = () => {
    if (resumeModal) {
      resumeModal.classList.add('active');
      resumeModal.setAttribute('aria-hidden', 'false');
    }
  };

  const closeResume = () => {
    if (resumeModal) {
      resumeModal.classList.remove('active');
      resumeModal.setAttribute('aria-hidden', 'true');
    }
  };

  openResumeBtns.forEach(btn => btn.addEventListener('click', openResume));
  if (resumeClose) resumeClose.addEventListener('click', closeResume);
  if (resumeBackdrop) resumeBackdrop.addEventListener('click', closeResume);

  // Project Detail Modal Dismiss
  const projectModal = document.getElementById('project-modal');
  const projectClose = document.getElementById('modal-close');
  const projectDismiss = document.getElementById('modal-dismiss-btn');
  const projectBackdrop = document.getElementById('modal-backdrop');

  const closeProjectModal = () => {
    if (projectModal) {
      projectModal.classList.remove('active');
      projectModal.setAttribute('aria-hidden', 'true');
    }
  };

  if (projectClose) projectClose.addEventListener('click', closeProjectModal);
  if (projectDismiss) projectDismiss.addEventListener('click', closeProjectModal);
  if (projectBackdrop) projectBackdrop.addEventListener('click', closeProjectModal);

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeResume();
      closeProjectModal();
      const addModal = document.getElementById('add-project-modal');
      if (addModal) addModal.classList.remove('active');
    }
  });
}

// ==========================================
// 9. SUMMARY STATS
// ==========================================
async function loadStats() {
  try {
    const stats = await api.getStats();
    if (!stats) return;

    const pCount = document.getElementById('stats-projects-count');
    const cCount = document.getElementById('stats-certs-count');
    const sCount = document.getElementById('stats-skills-count');

    if (pCount && stats.projectsCount) pCount.textContent = `${stats.projectsCount}+`;
    if (cCount && stats.certificationsCount) cCount.textContent = `${stats.certificationsCount}`;
    if (sCount && stats.skillsCount) sCount.textContent = `${stats.skillsCount}+`;
  } catch (err) {
    console.error('Stats loading error:', err);
  }
}
window.loadStats = loadStats;

// ==========================================
// 10. TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = type === 'success' 
    ? 'fas fa-check-circle' 
    : type === 'error' 
      ? 'fas fa-exclamation-circle' 
      : 'fas fa-info-circle';

  toast.innerHTML = `
    <i class="${icon}" style="font-size: 1.2rem;"></i>
    <div>${escapeHTML(message)}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
window.showToast = showToast;

function setCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
