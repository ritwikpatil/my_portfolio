/**
 * Projects Module
 * Handles dynamic project loading, filtering, search, modal details, and project creation
 */

let currentCategory = 'All';
let currentSearch = '';
let allLoadedProjects = [];

document.addEventListener('DOMContentLoaded', () => {
  initProjects();
  setupProjectControls();
  setupAddProjectForm();
});

async function initProjects() {
  await loadAndRenderProjects();
}

async function loadAndRenderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  grid.innerHTML = `
    <div class="loading-state">
      <i class="fas fa-spinner fa-spin"></i> Loading projects from database...
    </div>
  `;

  try {
    const projects = await api.getProjects(currentCategory, currentSearch);
    allLoadedProjects = projects;

    if (!projects || projects.length === 0) {
      grid.innerHTML = `
        <div class="loading-state">
          <i class="fas fa-folder-open" style="font-size: 2rem; margin-bottom: 0.5rem; display: block;"></i>
          No projects found matching the selected criteria.
        </div>
      `;
      return;
    }

    grid.innerHTML = projects.map(p => createProjectCardHTML(p)).join('');

    // Attach click listeners to cards & details buttons
    grid.querySelectorAll('.view-project-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        openProjectModal(id);
      });
    });

  } catch (err) {
    grid.innerHTML = `
      <div class="loading-state">
        <i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i>
        Failed to load projects from server. Please make sure the backend is running.
      </div>
    `;
  }
}

function createProjectCardHTML(project) {
  const tagsList = project.tags ? project.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
  const tagsHTML = tagsList.slice(0, 4).map(t => `<span class="project-tag">${escapeHTML(t)}</span>`).join('');

  const bullets = Array.isArray(project.bullets) ? project.bullets : [];
  const bulletsHTML = bullets.slice(0, 2).map(b => `<li>${escapeHTML(b)}</li>`).join('');

  return `
    <div class="project-card" data-id="${project.id}">
      <div class="project-card-top">
        <div class="project-meta-row">
          <span class="project-icon-badge">${project.icon || '💻'}</span>
          <div style="display: flex; gap: 0.4rem; align-items: center;">
            ${project.featured ? '<span class="project-category-badge featured-tag"><i class="fas fa-star"></i> Featured</span>' : ''}
            <span class="project-category-badge">${escapeHTML(project.category)}</span>
          </div>
        </div>

        <h3 class="project-title">${escapeHTML(project.title)}</h3>
        <p class="project-desc">${escapeHTML(project.description)}</p>

        ${bullets.length > 0 ? `<ul class="project-bullets-preview">${bulletsHTML}</ul>` : ''}
      </div>

      <div class="project-card-bottom">
        <div class="project-tags">
          ${tagsHTML}
          ${tagsList.length > 4 ? `<span class="project-tag">+${tagsList.length - 4} more</span>` : ''}
        </div>

        <div class="project-actions">
          <button class="btn btn-sm btn-primary view-project-btn" data-id="${project.id}">
            <i class="fas fa-info-circle"></i> Deep Dive
          </button>
          ${project.github ? `
            <a href="${escapeHTML(project.github)}" target="_blank" rel="noreferrer" class="btn btn-sm btn-outline">
              <i class="fab fa-github"></i> GitHub
            </a>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function setupProjectControls() {
  // Category Filter Chips
  const filterContainer = document.getElementById('project-filters');
  if (filterContainer) {
    filterContainer.addEventListener('click', (e) => {
      const target = e.target.closest('.chip-btn');
      if (!target) return;

      filterContainer.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
      target.classList.add('active');

      currentCategory = target.getAttribute('data-category') || 'All';
      loadAndRenderProjects();
    });
  }

  // Search Input with Debounce
  const searchInput = document.getElementById('project-search');
  const clearBtn = document.getElementById('clear-search');

  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      const val = e.target.value;
      if (clearBtn) clearBtn.style.display = val ? 'block' : 'none';

      debounceTimer = setTimeout(() => {
        currentSearch = val;
        loadAndRenderProjects();
      }, 300);
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        currentSearch = '';
        clearBtn.style.display = 'none';
        loadAndRenderProjects();
        searchInput.focus();
      });
    }
  }
}

// Open Single Project Details Modal
async function openProjectModal(id) {
  const modal = document.getElementById('project-modal');
  if (!modal) return;

  const project = allLoadedProjects.find(p => p.id == id) || await api.getProject(id);
  if (!project) return;

  document.getElementById('modal-project-icon').textContent = project.icon || '🚀';
  document.getElementById('modal-project-title').textContent = project.title;
  document.getElementById('modal-project-category').textContent = project.category;
  document.getElementById('modal-project-description').textContent = project.description;

  // Bullets
  const bulletsList = document.getElementById('modal-project-bullets');
  const bullets = Array.isArray(project.bullets) ? project.bullets : [];
  bulletsList.innerHTML = bullets.map(b => `<li>${escapeHTML(b)}</li>`).join('');

  // Tags
  const tagsContainer = document.getElementById('modal-project-tags');
  const tags = project.tags ? project.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
  tagsContainer.innerHTML = tags.map(t => `<span class="project-tag">${escapeHTML(t)}</span>`).join('');

  // GitHub Link
  const githubLink = document.getElementById('modal-project-github');
  if (project.github) {
    githubLink.href = project.github;
    githubLink.style.display = 'inline-flex';
  } else {
    githubLink.style.display = 'none';
  }

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
}

// Add Project Form Handling
function setupAddProjectForm() {
  const addModal = document.getElementById('add-project-modal');
  const openBtn = document.getElementById('open-add-project-btn');
  const closeBtn = document.getElementById('add-project-close');
  const backdrop = document.getElementById('add-project-backdrop');
  const form = document.getElementById('add-project-form');

  if (openBtn && addModal) {
    openBtn.addEventListener('click', () => {
      addModal.classList.add('active');
      addModal.setAttribute('aria-hidden', 'false');
    });
  }

  const closeAddModal = () => {
    if (addModal) {
      addModal.classList.remove('active');
      addModal.setAttribute('aria-hidden', 'true');
    }
  };

  if (closeBtn) closeBtn.addEventListener('click', closeAddModal);
  if (backdrop) backdrop.addEventListener('click', closeAddModal);

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('new-p-title').value.trim();
      const category = document.getElementById('new-p-category').value;
      const icon = document.getElementById('new-p-icon').value.trim() || '🚀';
      const tags = document.getElementById('new-p-tags').value.trim();
      const description = document.getElementById('new-p-desc').value.trim();
      const bulletsRaw = document.getElementById('new-p-bullets').value.trim();
      const github = document.getElementById('new-p-github').value.trim();

      const bullets = bulletsRaw.split('\n').map(b => b.trim()).filter(Boolean);

      try {
        await api.addProject({
          title,
          category,
          icon,
          tags,
          description,
          bullets,
          github,
          featured: 0
        });

        if (window.showToast) {
          window.showToast('Project added to database successfully!', 'success');
        }
        form.reset();
        closeAddModal();
        await loadAndRenderProjects();
        if (window.loadStats) window.loadStats();
      } catch (err) {
        if (window.showToast) {
          window.showToast(err.message || 'Failed to create project', 'error');
        }
      }
    });
  }
}

// Utility: Escape HTML
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
