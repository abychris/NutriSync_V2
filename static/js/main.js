/**
 * NutriSync — static/js/main.js
 * Handles: Tag inputs, recipe API search, Light/Dark theme switching, and User auth popup flows.
 */

'use strict';

/* ─── State ──────────────────────────────────────── */
let ingredients = [];
let isSearching = false;
let currentRecipesList = [];

/* ─── DOM Refs ───────────────────────────────────── */
const tagInput = document.getElementById('tagInput');
const tagArea = document.getElementById('tagArea');
const searchBtn = document.getElementById('searchBtn');
const recipeGrid = document.getElementById('recipeGrid');
const skeletonGrid = document.getElementById('skeletonGrid');
const initialState = document.getElementById('initialState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const noResultsState = document.getElementById('noResultsState');
const resultsHeader = document.getElementById('resultsHeader');
const resultsCount = document.getElementById('resultsCount');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

/* ─── Navigation Toggle ──────────────────────────── */
navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

/* ─── Ingredient Emojis ──────────────────────────── */
const EMOJI_MAP = {
  tomato: '🍅', onion: '🧅', garlic: '🧄', chicken: '🍗', beef: '🥩',
  fish: '🐟', salmon: '🐟', tuna: '🐟', egg: '🥚', eggs: '🥚',
  rice: '🍚', pasta: '🍝', noodles: '🍜', potato: '🥔', potatoes: '🥔',
  carrot: '🥕', corn: '🌽', broccoli: '🥦', spinach: '🥬', mushroom: '🍄',
  mushrooms: '🍄', cheese: '🧀', milk: '🥛', butter: '🧈', cream: '🥛',
  lemon: '🍋', lime: '🍋', orange: '🍊', apple: '🍎', banana: '🍌',
  bread: '🍞', flour: '🌾', sugar: '🍬', salt: '🧂', pepper: '🫙',
  oil: '🫒', vinegar: '🫙', soy: '🫙', ginger: '🫚', turmeric: '🫚',
  chili: '🌶️', beans: '🫘', lentils: '🫘', peas: '🟢', tofu: '🟨',
  shrimp: '🦐', prawn: '🦐', lamb: '🥩', pork: '🥩', bacon: '🥓',
  avocado: '🥑', cucumber: '🥒', lettuce: '🥬', pepper_bell: '🫑',
  default: '🍽️',
};

function getIngredientEmoji(name) {
  const key = name.toLowerCase().trim();
  return EMOJI_MAP[key] || EMOJI_MAP.default;
}

/* ─── Recipe Emoji Heuristic ─────────────────────── */
const RECIPE_EMOJIS = ['🥘', '🍲', '🥗', '🍜', '🫕', '🍛', '🥙', '🌮', '🍳', '🧆', '🥩', '🍝', '🥚', '🫔', '🍱'];
function recipeEmoji(name, index) {
  const n = name.toLowerCase();
  if (n.includes('salad')) return '🥗';
  if (n.includes('soup') || n.includes('stew')) return '🍲';
  if (n.includes('pasta') || n.includes('spaghet')) return '🍝';
  if (n.includes('rice') || n.includes('biryani') || n.includes('pilaf')) return '🍚';
  if (n.includes('noodle') || n.includes('ramen') || n.includes('pho')) return '🍜';
  if (n.includes('curry')) return '🍛';
  if (n.includes('wrap') || n.includes('burrito') || n.includes('taco')) return '🌮';
  if (n.includes('burger') || n.includes('sandwich')) return '🥪';
  if (n.includes('omelette') || n.includes('scramble') || n.includes('egg')) return '🍳';
  if (n.includes('steak') || n.includes('grill')) return '🥩';
  if (n.includes('pizza')) return '🍕';
  return RECIPE_EMOJIS[index % RECIPE_EMOJIS.length];
}

/* ─── Tag Management ─────────────────────────────── */
function renderTags() {
  Array.from(tagArea.querySelectorAll('.ingredient-tag')).forEach(el => el.remove());

  ingredients.forEach((ing, idx) => {
    const tag = document.createElement('span');
    tag.className = 'ingredient-tag';
    tag.setAttribute('role', 'listitem');
    tag.setAttribute('aria-label', `Ingredient: ${ing}. Press remove to delete.`);
    tag.innerHTML = `
      ${getIngredientEmoji(ing)} ${escapeHtml(ing)}
      <button class="remove-tag" data-index="${idx}" aria-label="Remove ${escapeHtml(ing)}" title="Remove">&times;</button>
    `;
    tagArea.insertBefore(tag, tagInput);
  });

  tagArea.querySelectorAll('.remove-tag').forEach(btn => {
    btn.addEventListener('click', () => removeIngredient(Number(btn.dataset.index)));
  });

  searchBtn.disabled = ingredients.length === 0;
}

function addIngredient(raw) {
  const val = raw.trim().replace(/,+$/, '').trim();
  if (!val) return;
  if (ingredients.some(i => i.toLowerCase() === val.toLowerCase())) {
    showToast(`"${val}" is already added`, 'error');
    return;
  }
  if (ingredients.length >= 15) {
    showToast('Maximum 15 ingredients allowed', 'error');
    return;
  }
  ingredients.push(val);
  renderTags();
  tagInput.value = '';
  tagInput.focus();
}

function removeIngredient(idx) {
  ingredients.splice(idx, 1);
  renderTags();
  tagInput.focus();
}

/* ─── Input Listeners ────────────────────────────── */
tagInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    addIngredient(tagInput.value);
  } else if (e.key === 'Backspace' && tagInput.value === '' && ingredients.length > 0) {
    removeIngredient(ingredients.length - 1);
  }
});

tagInput.addEventListener('paste', e => {
  e.preventDefault();
  const pasted = (e.clipboardData || window.clipboardData).getData('text');
  pasted.split(/[,\n]+/).forEach(part => addIngredient(part));
});

document.querySelectorAll('.suggestion-chip').forEach(chip => {
  chip.addEventListener('click', () => addIngredient(chip.dataset.ingredient));
});

searchBtn.addEventListener('click', handleSearch);
tagInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && tagInput.value === '' && ingredients.length > 0) searchBtn.click();
});

/* ─── Search ─────────────────────────────────────── */
async function handleSearch() {
  if (isSearching) return;
  if (ingredients.length === 0) {
    showToast('Please add at least one ingredient', 'error');
    tagInput.focus();
    return;
  }

  isSearching = true;
  setSearchLoading(true);
  showState('loading');

  // Grab logged in user_id if present to apply database medical filters
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const userId = currentUser ? currentUser.user_id : null;

  try {
    const response = await fetch('/api/search_recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        ingredients: [...ingredients],
        user_id: userId
      }),
    });

    if (!response.ok) {
      let errMsg = `Server error (${response.status})`;
      try {
        const errData = await response.json();
        errMsg = errData.message || errData.error || errMsg;
      } catch { }
      throw new Error(errMsg);
    }

    const data = await response.json();
    const recipes = Array.isArray(data) ? data : (data.recipes || []);
    currentRecipesList = recipes;
    renderRecipes(recipes);

  } catch (err) {
    console.error('[NutriSync] Search error:', err);
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      showState('error', 'Cannot reach the server. Make sure the Flask backend is running.');
    } else {
      showState('error', err.message || 'An unexpected error occurred. Please try again.');
    }
  } finally {
    isSearching = false;
    setSearchLoading(false);
  }
}

function setSearchLoading(loading) {
  if (loading) {
    searchBtn.classList.add('loading');
    searchBtn.setAttribute('aria-busy', 'true');
    searchBtn.querySelector('.btn-icon').textContent = '';
  } else {
    searchBtn.classList.remove('loading');
    searchBtn.setAttribute('aria-busy', 'false');
    const icon = searchBtn.querySelector('.btn-icon');
    if (icon) icon.textContent = '✦';
  }
}

/* ─── State Management ───────────────────────────── */
function showState(state, message = '') {
  initialState.style.display = 'none';
  skeletonGrid.style.display = 'none';
  errorState.style.display = 'none';
  noResultsState.style.display = 'none';
  recipeGrid.style.display = 'none';
  resultsHeader.style.display = 'none';

  if (state === 'initial') {
    initialState.style.display = 'block';
  } else if (state === 'loading') {
    skeletonGrid.style.display = 'grid';
    renderSkeletons(6);
  } else if (state === 'error') {
    errorState.style.display = 'block';
    errorMessage.textContent = message;
  } else if (state === 'empty') {
    noResultsState.style.display = 'block';
  } else if (state === 'results') {
    recipeGrid.style.display = 'grid';
    resultsHeader.style.display = 'flex';
  }
}

/* ─── Skeletons ──────────────────────────────────── */
function renderSkeletons(count) {
  skeletonGrid.innerHTML = Array.from({ length: count }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skel-line skel-emoji shimmer"></div>
      <div class="skel-line skel-title shimmer"></div>
      <div class="skel-line skel-meta shimmer"></div>
      <div class="skel-line skel-tag shimmer" style="margin-top:1.5rem"></div>
    </div>
  `).join('');
}

/* ─── Recipe Rendering ───────────────────────────── */
function renderRecipes(recipes) {
  if (!recipes || recipes.length === 0) {
    showState('empty');
    return;
  }

  showState('results');
  resultsCount.textContent = `${recipes.length} recipe${recipes.length !== 1 ? 's' : ''} found`;

  recipeGrid.innerHTML = recipes.map((recipe, idx) => buildRecipeCard(recipe, idx)).join('');

  recipeGrid.querySelectorAll('.recipe-card').forEach((card, i) => {
    card.style.animationDelay = `${i * 60}ms`;
  });

  showToast(`Found ${recipes.length} recipe${recipes.length !== 1 ? 's' : ''}!`, 'success');
}

function buildRecipeCard(recipe, idx) {
  const name = recipe.recipe_name || recipe.recipeName || recipe.name || `Recipe ${idx + 1}`;
  const calories = recipe.calories ?? recipe.kcal ?? null;
  const cookTime = recipe.prep_time_mins ? `${recipe.prep_time_mins} mins` : (recipe.cook_time || '20 mins');
  const servings = recipe.servings || 2;
  const matchPct = recipe.match_percent || recipe.matchPercent || null;

  const emoji = recipe.emoji || recipeEmoji(name, idx);
  const calDisplay = calories !== null ? `${Math.round(calories)} kcal` : 'N/A';
  const badge = matchPct ? `${Math.round(matchPct)}% match` : 'Comfort Food';

  const metaItems = [
    calories !== null ? `<span class="meta-item calories"><span class="meta-icon">🔥</span>${calDisplay}</span>` : '',
    cookTime ? `<span class="meta-item"><span class="meta-icon">⏱</span>${escapeHtml(String(cookTime))}</span>` : '',
    servings ? `<span class="meta-item"><span class="meta-icon">🍽</span>${escapeHtml(String(servings))} servings</span>` : '',
  ].filter(Boolean).join('');

  // Detect Cuisine
  let cuisine = 'Home-Style';
  const nameLower = name.toLowerCase();
  if (nameLower.includes('biryani') || nameLower.includes('chicken') && (nameLower.includes('butter') || nameLower.includes('tikka')) || nameLower.includes('paneer') || nameLower.includes('dal') || nameLower.includes('aloo') || nameLower.includes('chana') || nameLower.includes('bhurji') || nameLower.includes('jeera')) {
    cuisine = 'Indian';
  } else if (nameLower.includes('noodles') || nameLower.includes('fried rice') || nameLower.includes('tofu') || nameLower.includes('broccoli stir-fry') || nameLower.includes('soy')) {
    cuisine = 'Chinese';
  } else if (nameLower.includes('pie') || nameLower.includes('roast') || nameLower.includes('toast') || nameLower.includes('sandwich') || nameLower.includes('salmon') || nameLower.includes('oatmeal') || nameLower.includes('mashed potatoes')) {
    cuisine = 'Western';
  }

  const tags = [cuisine, 'Easy'].map(t => `<span class="card-tag">${escapeHtml(t)}</span>`).join('');

  return `
    <article class="recipe-card" role="listitem" aria-label="Recipe: ${escapeHtml(name)}" onclick="openRecipeDetailModal(${recipe.recipe_id})">
      <div class="card-header">
        <span class="card-emoji" aria-hidden="true">${emoji}</span>
        <span class="card-badge" aria-label="${escapeHtml(badge)}">${escapeHtml(badge)}</span>
        <h3 class="card-title">${escapeHtml(name)}</h3>
      </div>
      <div class="card-body">
        ${metaItems ? `<div class="card-meta">${metaItems}</div>` : ''}
         <div class="card-divider"></div>
        <div class="card-footer">
          <div class="card-tags">${tags}</div>
          <button class="btn-card" onclick="event.stopPropagation(); saveRecipe('${escapeHtml(name).replace(/'/g, "\\'")}')">+ Save</button>
        </div>
      </div>
    </article>
  `;
}

function saveRecipe(name) {
  showToast(`"${name}" saved to your collection! ✓`, 'success');
}

/* ─── Toast System ───────────────────────────────── */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <span class="toast-icon" aria-hidden="true">${type === 'success' ? '✓' : '⚠'}</span>
    <span>${escapeHtml(message)}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 320);
  }, 3200);
}

window.showToast = showToast;

/* ─── XSS Safety ─────────────────────────────────── */
function escapeHtml(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ─── Day/Night Theme toggler ────────────────────── */
const themeToggleBtn = document.getElementById('themeToggleBtn');
themeToggleBtn?.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  showToast(`Theme switched to ${isLight ? 'Light Mode ☀️' : 'Dark Mode 🌙'}`, 'success');
});

if (localStorage.getItem('theme') === 'light') {
  document.body.classList.add('light-theme');
}

/* ─── User Authentication overlay modal ──────────── */
const authBtn = document.getElementById('authBtn');
const authModal = document.getElementById('authModal');
const modalClose = document.getElementById('modalClose');
const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

authBtn?.addEventListener('click', () => {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  if (!currentUser) {
    authModal.classList.add('active');
  }
});

modalClose?.addEventListener('click', () => {
  authModal.classList.remove('active');
});

authModal?.addEventListener('click', e => {
  if (e.target === authModal) authModal.classList.remove('active');
});

tabLoginBtn?.addEventListener('click', () => {
  tabLoginBtn.classList.add('active');
  tabRegisterBtn.classList.remove('active');
  loginForm.style.display = 'block';
  registerForm.style.display = 'none';
});

tabRegisterBtn?.addEventListener('click', () => {
  tabRegisterBtn.classList.add('active');
  tabLoginBtn.classList.remove('active');
  registerForm.style.display = 'block';
  loginForm.style.display = 'none';
});

// Sync nav links username state and profile dropdown
function updateAuthState() {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const authBtnText = document.getElementById('authBtn');
  const userContainer = document.getElementById('userContainer');
  const dropdownName = document.getElementById('dropdownName');
  const dropdownEmail = document.getElementById('dropdownEmail');
  const dropdownConditions = document.getElementById('dropdownConditions');
  
  if (currentUser) {
    if (userContainer) {
      userContainer.classList.add('logged-in');
    }
    if (authBtnText) {
      authBtnText.textContent = `Hi, ${currentUser.username} 👤`;
      authBtnText.title = currentUser.username;
    }
    if (dropdownName) {
      dropdownName.textContent = currentUser.username;
    }
    if (dropdownEmail) {
      dropdownEmail.textContent = currentUser.email;
    }
    if (dropdownConditions) {
      const conditions = currentUser.conditions || [];
      if (conditions.length > 0) {
        dropdownConditions.innerHTML = conditions.map(cond => {
          let pretty = cond;
          if (cond === 'Hypertension') pretty = 'Low Sodium';
          if (cond === 'Diabetes') pretty = 'Diabetes Safe';
          if (cond === 'PCOS') pretty = 'PCOS Friendly';
          return `<span class="condition-badge">${pretty}</span>`;
        }).join('');
      } else {
        dropdownConditions.innerHTML = '<span style="font-size:0.76rem;color:var(--text-muted)">None</span>';
      }
    }
    window.userHealthProfile = window.userHealthProfile || {};
    window.userHealthProfile.user_id = currentUser.user_id;
  } else {
    if (userContainer) {
      userContainer.classList.remove('logged-in');
    }
    if (authBtnText) {
      authBtnText.textContent = "Sign In 👤";
      authBtnText.title = "Sign In / Register";
    }
    if (dropdownName) {
      dropdownName.textContent = "—";
    }
    if (dropdownEmail) {
      dropdownEmail.textContent = "—";
    }
    if (dropdownConditions) {
      dropdownConditions.innerHTML = "";
    }
    if (window.userHealthProfile) {
      window.userHealthProfile.user_id = null;
    }
  }
}

// Log out button listener
const logoutBtn = document.getElementById('logoutBtn');
logoutBtn?.addEventListener('click', () => {
  localStorage.removeItem('user');
  showToast('Logged out successfully! ✓', 'success');
  updateAuthState();
  
  // Refresh recipes list so filter is cleared
  if (ingredients.length > 0) handleSearch();
});

// Signup submission
registerForm?.addEventListener('submit', async e => {
  e.preventDefault();
  const username = document.getElementById('regUsername').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value.trim();
  
  const checkedBoxes = registerForm.querySelectorAll('input[name="conditions"]:checked');
  const conditions = Array.from(checkedBoxes).map(cb => cb.value);

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, conditions })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Registration failed');
    }

    const data = await response.json();
    localStorage.setItem('user', JSON.stringify(data.user));
    showToast(`Welcome, ${username}! Account created! ✓`, 'success');
    authModal.classList.remove('active');
    updateAuthState();
    registerForm.reset();

    if (data.user.onboarding_completed === false) {
      setTimeout(() => window.location.replace('/onboarding'), 1000);
      return;
    }
    
    // Re-search recipe if tags exist to apply conditions
    if (ingredients.length > 0) handleSearch();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// Login submission
loginForm?.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Login failed');
    }

    const data = await response.json();
    localStorage.setItem('user', JSON.stringify(data.user));
    showToast(`Welcome back, ${data.user.username}! ✓`, 'success');
    authModal.classList.remove('active');
    updateAuthState();
    loginForm.reset();

    if (data.user.onboarding_completed === false) {
      setTimeout(() => window.location.replace('/onboarding'), 1000);
      return;
    }
    
    // Re-search recipe if tags exist to apply conditions
    if (ingredients.length > 0) handleSearch();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

/* ─── AI Chat Panel Logic ───────────────────────── */
const aiFab = document.getElementById('aiFab');
const aiChatPanel = document.getElementById('aiChatPanel');
const aiChatClose = document.getElementById('aiChatClose');
const aiChatSend = document.getElementById('aiChatSend');
const aiChatInput = document.getElementById('aiChatInput');
const aiChatMessages = document.getElementById('aiChatMessages');

function formatMarkdown(text) {
  let html = escapeHtml(text);
  
  html = html.replace(/^###[ \t]+(.*$)/gim, '<h3>$1</h3>');
  
  let lines = html.split('\n');
  let inList = false;
  for (let i = 0; i < lines.length; i++) {
    let trimmed = lines[i].trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      let content = trimmed.substring(2);
      if (!inList) {
        lines[i] = '<ul><li>' + content + '</li>';
        inList = true;
      } else {
        lines[i] = '<li>' + content + '</li>';
      }
    } else {
      if (inList) {
        lines[i] = '</ul>' + lines[i];
        inList = false;
      }
    }
  }
  if (inList) {
    lines.push('</ul>');
  }
  html = lines.join('\n');
  
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  let paragraphs = html.split(/\n\n+/);
  return paragraphs.map(p => {
    p = p.trim();
    if (!p) return '';
    if (p.startsWith('<h') || p.startsWith('<ul') || p.startsWith('</ul') || p.startsWith('<li')) {
      return p;
    }
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).filter(Boolean).join('');
}

document.querySelectorAll('.msg-bubble.bot').forEach(bubble => {
  bubble.innerHTML = formatMarkdown(bubble.textContent.trim());
});

aiFab?.addEventListener('click', () => {
  const active = aiChatPanel.classList.toggle('active');
  if (active) {
    aiChatInput.focus();
    scrollToBottom();
  }
});

aiChatClose?.addEventListener('click', () => {
  aiChatPanel.classList.remove('active');
});

function scrollToBottom() {
  if (aiChatMessages) {
    aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
  }
}

async function sendUserMessage() {
  const text = aiChatInput.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  aiChatInput.value = '';
  scrollToBottom();

  const thinking = showThinking();
  scrollToBottom();

  const activeIngredients = window.ingredients || []; 
  const activeProfile = window.userHealthProfile || {}; 

  // Supplement user health profile with their custom logged in conditions to chatbot
  const currentUser = JSON.parse(localStorage.getItem('user'));
  if (currentUser) {
    activeProfile.username = currentUser.username;
    activeProfile.conditions = currentUser.conditions;
  }

  try {
    const response = await fetch('/api/ai_chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        ingredients: activeIngredients,
        profile: activeProfile
      })
    });

    thinking.remove();

    if (!response.ok) {
      throw new Error(`Server error (${response.status})`);
    }

    const data = await response.json();
    
    // Customize bot greeting if logged in
    let botResponse = data.response;
    if (currentUser && botResponse.includes('Hello! I am **NutriBot**')) {
      botResponse = botResponse.replace('Hello!', `Hello **${currentUser.username}**!`);
    }
    
    appendMessage(botResponse, 'bot');
  } catch (err) {
    console.error('[NutriSync AI] Error:', err);
    thinking.remove();
    appendMessage("⚠️ *Cannot reach NutriBot server. Please ensure the Flask app.py server is running.*", 'bot');
  } finally {
    scrollToBottom();
  }
}

function appendMessage(text, sender) {
  const bubble = document.createElement('div');
  bubble.className = `msg-bubble ${sender}`;
  if (sender === 'bot') {
    bubble.innerHTML = formatMarkdown(text);
  } else {
    bubble.textContent = text;
  }
  aiChatMessages.appendChild(bubble);
}

function showThinking() {
  const container = document.createElement('div');
  container.className = 'thinking';
  container.innerHTML = '<span></span><span></span><span></span>';
  aiChatMessages.appendChild(container);
  return container;
}

aiChatSend?.addEventListener('click', sendUserMessage);
aiChatInput?.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendUserMessage();
  }
});

/* ─── AI Insights Modal ─────────────────────────── */
const insightsBtn = document.getElementById('insightsBtn');
const insightsModal = document.getElementById('insightsModal');
const insightsClose = document.getElementById('insightsClose');
const insightsOkBtn = document.getElementById('insightsOkBtn');

insightsBtn?.addEventListener('click', e => {
  e.preventDefault();
  openInsightsModal();
});

insightsClose?.addEventListener('click', () => {
  insightsModal.classList.remove('active');
});

insightsOkBtn?.addEventListener('click', () => {
  insightsModal.classList.remove('active');
});

insightsModal?.addEventListener('click', e => {
  if (e.target === insightsModal) insightsModal.classList.remove('active');
});

function openInsightsModal() {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const profile = window.userHealthProfile || {};
  
  const alertText = document.getElementById('insightsAlertText');
  const insightsBMI = document.getElementById('insightsBMI');
  const insightsBMR = document.getElementById('insightsBMR');
  const insightsTDEE = document.getElementById('insightsTDEE');
  
  const insightsProteinText = document.getElementById('insightsProteinText');
  const insightsCarbText = document.getElementById('insightsCarbText');
  const insightsFatText = document.getElementById('insightsFatText');
  
  const insightsProteinBar = document.getElementById('insightsProteinBar');
  const insightsCarbBar = document.getElementById('insightsCarbBar');
  const insightsFatBar = document.getElementById('insightsFatBar');
  
  const insightsAIBulletin = document.getElementById('insightsAIBulletin');

  // 1. Sync User / Guest Banner
  if (currentUser) {
    let condList = currentUser.conditions || [];
    let prettyConds = condList.map(c => {
      if (c === 'Hypertension') return 'Low Sodium';
      if (c === 'Diabetes') return 'Diabetes Safe';
      if (c === 'PCOS') return 'PCOS Friendly';
      return c;
    }).join(', ');
    
    alertText.innerHTML = `Signed in as <strong>${escapeHtml(currentUser.username)}</strong> (${escapeHtml(currentUser.email)}). Active database profile filters: <strong>${prettyConds || 'None'}</strong>.`;
  } else {
    alertText.innerHTML = `Viewing as <strong>Guest</strong>. <a href="#" onclick="document.getElementById('insightsModal').classList.remove('active'); document.getElementById('authModal').classList.add('active'); return false;" style="color:var(--accent-primary);text-decoration:underline;">Sign In</a> to activate dynamic clinical profile filters.`;
  }

  // 2. Sync Metabolic Metrics
  const bmiVal = profile.bmi || null;
  const bmrVal = profile.bmr || null;
  const tdeeVal = profile.tdee || null;

  insightsBMI.textContent = bmiVal ? `${bmiVal}` : '—';
  insightsBMR.textContent = bmrVal ? `${bmrVal} kcal` : '—';
  insightsTDEE.textContent = tdeeVal ? `${tdeeVal} kcal` : '—';

  // 3. Compute and Render Macro Targets
  if (tdeeVal) {
    const weight = profile.weight_kg || 70.0;
    const proteinTarget = Math.round(weight * 2.0);
    const fatCal = tdeeVal * 0.25;
    const fatTarget = Math.round(fatCal / 9);
    const proteinCal = proteinTarget * 4;
    const carbCal = tdeeVal - proteinCal - fatCal;
    const carbTarget = Math.max(0, Math.round(carbCal / 4));

    insightsProteinText.textContent = `${proteinTarget}g`;
    insightsCarbText.textContent = `${carbTarget}g`;
    insightsFatText.textContent = `${fatTarget}g`;

    insightsProteinBar.style.width = '60%';
    insightsCarbBar.style.width = '75%';
    insightsFatBar.style.width = '45%';
  } else {
    insightsProteinText.textContent = '—';
    insightsCarbText.textContent = '—';
    insightsFatText.textContent = '—';

    insightsProteinBar.style.width = '0%';
    insightsCarbBar.style.width = '0%';
    insightsFatBar.style.width = '0%';
  }

  // 4. Sync AI Clinical Bulletin
  let bulletinHTML = '';
  if (currentUser) {
    const conditions = currentUser.conditions || [];
    if (conditions.includes('Diabetes') && conditions.includes('Hypertension')) {
      bulletinHTML = `✦ <strong>Dual-Risk Clinical Match:</strong> We detected both Diabetes and Hypertension filters on your account. Keep sodium under 1,500mg daily and balance carbs with proteins to slow glucose absorption. Your recipe results are strictly filtered!`;
    } else if (conditions.includes('Diabetes')) {
      bulletinHTML = `✦ <strong>Diabetic Safe Diet active:</strong> Focus on low-glycemic carbs like oats and greens. Pair carbs with healthy fats to buffer insulin response. The recipe board has excluded high-glycemic sugar glazes.`;
    } else if (conditions.includes('Hypertension')) {
      bulletinHTML = `✦ <strong>Low-Sodium Guidelines active:</strong> Excluded high-salt ingredients. Swap standard soy sauce and table salt for garlic powder, herbs, and lemon juice. Keep blood pressure in healthy range!`;
    } else if (conditions.includes('PCOS')) {
      bulletinHTML = `✦ <strong>Endocrine Support active:</strong> Focus on organic anti-inflammatory fats, leafy greens, walnuts, and wild-caught salmon to assist insulin sensitivity.`;
    } else {
      bulletinHTML = `✦ <strong>Standard Wellness Active:</strong> No active medical restrictions. Aim for 80% whole foods and keep hydrated with 3L+ water daily.`;
    }
  } else {
    bulletinHTML = `✦ <strong>Guest Analysis:</strong> No health profile loaded. Sign in or register to enable real-time database safety filters and receive specialized clinical advice.`;
  }
  
  if (tdeeVal === null) {
    bulletinHTML += `<br><br>💡 <em>Tip: Calculate your health metrics on the <strong><a href="/wellness#bmi" onclick="document.getElementById('insightsModal').classList.remove('active');" style="color:var(--accent-primary)">Wellness Dashboard</a></strong> to generate personalized macronutrient bars here!</em>`;
  }
  
  insightsAIBulletin.innerHTML = bulletinHTML;

  // Open Modal
  insightsModal.classList.add('active');
}

/* ─── Recipe Detail Modal Logic ─────────────────── */
function openRecipeDetailModal(recipeId) {
  const recipe = currentRecipesList.find(r => r.recipe_id === recipeId);
  if (!recipe) return;

  const recipeModal = document.getElementById('recipeModal');
  const recipeTitle = document.getElementById('recipeTitle');
  const recipeEmoji = document.getElementById('recipeEmoji');
  const recipeCuisineBadge = document.getElementById('recipeCuisineBadge');
  const recipeCookTime = document.getElementById('recipeCookTime');
  const recipeServings = document.getElementById('recipeServings');
  const recipeCalories = document.getElementById('recipeCalories');
  
  const recipeProtein = document.getElementById('recipeProtein');
  const recipeCarbs = document.getElementById('recipeCarbs');
  const recipeFats = document.getElementById('recipeFats');
  
  const recipeIngredientsList = document.getElementById('recipeIngredientsList');
  const recipeDirectionsList = document.getElementById('recipeDirectionsList');

  // Populate Text
  recipeTitle.textContent = recipe.recipe_name;
  recipeEmoji.textContent = recipe.emoji || '🥘';
  recipeCookTime.textContent = `${recipe.prep_time_mins || 20} mins`;
  recipeServings.textContent = `${recipe.servings || 2} servings`;
  recipeCalories.textContent = `${recipe.calories} kcal`;
  
  recipeProtein.textContent = `${recipe.protein_g}g`;
  recipeCarbs.textContent = `${recipe.carbs_g}g`;
  recipeFats.textContent = `${recipe.fats_g}g`;

  // Detect Cuisine
  let cuisine = 'Home-Style';
  const nameLower = recipe.recipe_name.toLowerCase();
  if (nameLower.includes('biryani') || nameLower.includes('chicken') && (nameLower.includes('butter') || nameLower.includes('tikka')) || nameLower.includes('paneer') || nameLower.includes('dal') || nameLower.includes('aloo') || nameLower.includes('chana') || nameLower.includes('bhurji') || nameLower.includes('jeera')) {
    cuisine = 'Indian';
  } else if (nameLower.includes('noodles') || nameLower.includes('fried rice') || nameLower.includes('tofu') || nameLower.includes('broccoli stir-fry') || nameLower.includes('soy')) {
    cuisine = 'Chinese';
  } else if (nameLower.includes('pie') || nameLower.includes('roast') || nameLower.includes('toast') || nameLower.includes('sandwich') || nameLower.includes('salmon') || nameLower.includes('oatmeal') || nameLower.includes('mashed potatoes')) {
    cuisine = 'Western';
  }
  recipeCuisineBadge.textContent = cuisine;

  // Populate Ingredients
  const ingList = (recipe.ingredients_text || '').split('\n').filter(Boolean);
  recipeIngredientsList.innerHTML = ingList.map(ing => `<li>${escapeHtml(ing)}</li>`).join('');

  // Populate Directions
  const dirList = (recipe.instructions || '').split('\n').filter(Boolean);
  recipeDirectionsList.innerHTML = dirList.map(step => `<li>${escapeHtml(step.replace(/^\d+\.\s*/, ''))}</li>`).join('');

  // Open Modal
  recipeModal.classList.add('active');
}

window.openRecipeDetailModal = openRecipeDetailModal;

// Bind closing event listeners
const recipeClose = document.getElementById('recipeClose');
const recipeOkBtn = document.getElementById('recipeOkBtn');
const recipeModal = document.getElementById('recipeModal');

recipeClose?.addEventListener('click', () => {
  recipeModal.classList.remove('active');
});

recipeOkBtn?.addEventListener('click', () => {
  recipeModal.classList.remove('active');
});

recipeModal?.addEventListener('click', e => {
  if (e.target === recipeModal) recipeModal.classList.remove('active');
});

/* ─── Init ───────────────────────────────────────── */
window.ingredients = ingredients; 
renderTags();
showState('initial');
updateAuthState();
