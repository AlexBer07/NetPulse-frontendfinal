// =====================================================
// NetPulse//OS — app.js
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initApiFeed();
  initTaskChecklist();
  initScrollToTop();
});

// -----------------------------------------------------
// 1. MOBILE MENU TOGGLE
// -----------------------------------------------------
function initMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const mainNav = document.getElementById('mainNav');

  if (!burgerBtn || !mainNav) return;

  burgerBtn.addEventListener('click', () => {
    const isActive = mainNav.classList.toggle('active');
    burgerBtn.classList.toggle('active', isActive);
    burgerBtn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
  });

  // Close the mobile menu automatically when a nav link is clicked
  const navLinks = mainNav.querySelectorAll('.nav-link, .nav-cta');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('active');
      burgerBtn.classList.remove('active');
      burgerBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Close menu on outside click (mobile UX improvement)
  document.addEventListener('click', (event) => {
    const clickedInsideNav = mainNav.contains(event.target);
    const clickedBurger = burgerBtn.contains(event.target);

    if (!clickedInsideNav && !clickedBurger && mainNav.classList.contains('active')) {
      mainNav.classList.remove('active');
      burgerBtn.classList.remove('active');
      burgerBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// -----------------------------------------------------
// 2. LIVE API FEED — SYSTEM EVENT LOGS
// -----------------------------------------------------
async function initApiFeed() {
  const container = document.getElementById('api-container');
  if (!container) return;

  const API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=4';

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const posts = await response.json();
    renderEventLogs(container, posts);
  } catch (error) {
    renderApiError(container, error);
  }
}

function renderEventLogs(container, posts) {
  container.innerHTML = '';

  posts.forEach((post, index) => {
    const logCard = document.createElement('article');
    logCard.className = 'log-card';

    const timestamp = generateFakeTimestamp(index);

    logCard.innerHTML = `
      <div class="log-card-header">
        <span class="log-id">EVT-${String(post.id).padStart(4, '0')}</span>
        <span class="log-time">${timestamp}</span>
      </div>
      <h3 class="log-title">${escapeHtml(post.title)}</h3>
      <p class="log-body">${escapeHtml(post.body)}</p>
    `;

    container.appendChild(logCard);
  });
}

function renderApiError(container, error) {
  container.innerHTML = `
    <div class="api-error">
      Unable to reach the event stream endpoint. (${escapeHtml(error.message)})
    </div>
  `;
}

function generateFakeTimestamp(index) {
  const minutesAgoOptions = [2, 8, 15, 34];
  const minutesAgo = minutesAgoOptions[index] ?? (index + 1) * 5;
  return `${minutesAgo}m ago`;
}

function escapeHtml(unsafeString) {
  const div = document.createElement('div');
  div.textContent = unsafeString;
  return div.innerHTML;
}

// -----------------------------------------------------
// 3. LOCALSTORAGE TASK CHECKLIST
// -----------------------------------------------------
const TASKS_STORAGE_KEY = 'netpulse_admin_tasks';

function initTaskChecklist() {
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const taskEmptyState = document.getElementById('taskEmptyState');

  if (!taskForm || !taskInput || !taskList) return;

  let tasks = loadTasksFromStorage();
  renderTasks(tasks, taskList, taskEmptyState);

  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    const newTask = {
      id: Date.now(),
      text: taskText,
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasksToStorage(tasks);
    renderTasks(tasks, taskList, taskEmptyState);

    taskInput.value = '';
    taskInput.focus();
  });

  taskList.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('.task-delete-btn');
    if (!deleteBtn) return;

    const taskId = Number(deleteBtn.getAttribute('data-task-id'));
    tasks = tasks.filter((task) => task.id !== taskId);

    saveTasksToStorage(tasks);
    renderTasks(tasks, taskList, taskEmptyState);
  });
}

function renderTasks(tasks, taskList, taskEmptyState) {
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    if (taskEmptyState) taskEmptyState.style.display = 'block';
    return;
  }

  if (taskEmptyState) taskEmptyState.style.display = 'none';

  tasks.forEach((task) => {
    const listItem = document.createElement('li');
    listItem.className = 'task-item';

    listItem.innerHTML = `
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button type="button" class="task-delete-btn" data-task-id="${task.id}" aria-label="Delete task">✕</button>
    `;

    taskList.appendChild(listItem);
  });
}

function loadTasksFromStorage() {
  try {
    const rawData = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!rawData) return [];

    const parsedData = JSON.parse(rawData);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    return [];
  }
}

function saveTasksToStorage(tasks) {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
}

// -----------------------------------------------------
// 4. SCROLL-TO-TOP BUTTON
// -----------------------------------------------------
function initScrollToTop() {
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (!scrollTopBtn) return;

  const SCROLL_THRESHOLD = 320;

  window.addEventListener('scroll', () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}