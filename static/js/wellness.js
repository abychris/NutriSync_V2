/**
 * NutriSync — static/js/wellness.js
 * Handles: Tab navigation, slider UI, health metrics calculation, Day/Night theme mode, and Auth modal integrations.
 */

'use strict';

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

/* ─── Toast (works standalone) ──────────────────── */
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

/* ─── Navigation Toggle ──────────────────────────── */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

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
  } catch (err) {
    showToast(err.message, 'error');
  }
});

/* ═══════════════════════════════════════════════════
   TAB SYSTEM
   ═══════════════════════════════════════════════════ */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;

    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    tabPanels.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    const panel = document.getElementById(`panel-${target}`);
    if (panel) panel.classList.add('active');
  });
});

tabBtns.forEach((btn, idx) => {
  btn.addEventListener('keydown', e => {
    let next = null;
    if (e.key === 'ArrowRight') next = tabBtns[idx + 1] || tabBtns[0];
    if (e.key === 'ArrowLeft') next = tabBtns[idx - 1] || tabBtns[tabBtns.length - 1];
    if (next) { next.focus(); next.click(); }
  });
});

/* ═══════════════════════════════════════════════════
   SLIDER LOGIC
   ═══════════════════════════════════════════════════ */
function bindSlider(sliderId, valueId, unit, decimals = 0) {
  const slider = document.getElementById(sliderId);
  const valueEl = document.getElementById(valueId);
  if (!slider || !valueEl) return;

  function update() {
    const min = parseFloat(slider.min);
    const max = parseFloat(slider.max);
    const val = parseFloat(slider.value);
    const pct = ((val - min) / (max - min)) * 100;

    slider.style.setProperty('--slider-pct', `${pct}%`);
    valueEl.textContent = `${val.toFixed(decimals)}${unit}`;
    slider.setAttribute('aria-valuenow', val);
  }

  slider.addEventListener('input', update);
  update(); 
}

bindSlider('heightSlider', 'heightVal', ' cm');
bindSlider('weightSlider', 'weightVal', ' kg', 1);
bindSlider('ageSlider', 'ageVal', ' yrs');

/* ═══════════════════════════════════════════════════
   BMI CALCULATOR & API CALL
   ═══════════════════════════════════════════════════ */
const healthForm = document.getElementById('healthForm');
const calculateBtn = document.getElementById('calculateBtn');

const resultsPlaceholder = document.getElementById('resultsPlaceholder');
const resultsContent = document.getElementById('resultsContent');
const bmiText = document.getElementById('bmiText');
const bmiCategory = document.getElementById('bmiCategory');
const bmrValue = document.getElementById('bmrValue');
const tdeeValue = document.getElementById('tdeeValue');
const gaugeFill = document.getElementById('gaugeFill');
const tipCard = document.getElementById('tipCard');
const tipText = document.getElementById('tipText');

healthForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (calculateBtn.classList.contains('loading')) return;
  await calculateHealth();
});

async function calculateHealth() {
  const weight_kg = parseFloat(document.getElementById('weightSlider').value);
  const height_cm = parseFloat(document.getElementById('heightSlider').value);
  const age = parseInt(document.getElementById('ageSlider').value, 10);
  const activity_level = document.getElementById('activitySelect').value;
  const genderInput = healthForm.querySelector('input[name="gender"]:checked');
  const gender = genderInput ? genderInput.value : 'Male';

  const payload = { weight_kg, height_cm, age, gender, activity_level };

  setCalcLoading(true);

  // Read logged in user_id
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const userId = currentUser ? currentUser.user_id : null;

  try {
    const response = await fetch('/api/calculate_health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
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
    displayResults(data, payload);

    // Save metrics context globally for AI Chat assistant sync
    window.userHealthProfile = {
      user_id: userId,
      weight_kg,
      height_cm,
      age,
      gender,
      activity_level,
      bmi: data.bmi ?? data.BMI ?? null,
      bmr: data.bmr ?? data.BMR ?? null,
      tdee: data.tdee ?? data.TDEE ?? null
    };

  } catch (err) {
    console.error('[NutriSync] Health API error:', err);

    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      console.warn('[NutriSync] Backend unreachable — using client-side fallback calculation.');
      const fallback = calculateClientSide(payload);
      displayResults(fallback, payload);
      
      window.userHealthProfile = {
        user_id: userId,
        weight_kg,
        height_cm,
        age,
        gender,
        activity_level,
        bmi: fallback.bmi,
        bmr: fallback.bmr,
        tdee: fallback.tdee
      };
      
      showToast('Calculated locally (backend offline)', 'error');
    } else {
      showToast(err.message || 'Calculation failed. Please try again.', 'error');
    }
  } finally {
    setCalcLoading(false);
  }
}

function calculateClientSide({ weight_kg, height_cm, age, gender, activity_level }) {
  let bmr;
  if (gender === 'Male') {
    bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age) + 5;
  } else {
    bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age) - 161;
  }

  const ACTIVITY_MULTIPLIERS = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    super_active: 1.9,
  };

  const multiplier = ACTIVITY_MULTIPLIERS[activity_level] || 1.55;
  const tdee = bmr * multiplier;
  const bmi = weight_kg / Math.pow(height_cm / 100, 2);

  return {
    bmi: Math.round(bmi * 10) / 10,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
  };
}

function displayResults(data, payload) {
  const bmi = data.bmi ?? data.BMI ?? null;
  const bmr = data.bmr ?? data.BMR ?? null;
  const tdee = data.tdee ?? data.TDEE ?? null;

  if (bmi === null && bmr === null && tdee === null) {
    showToast('Received empty data from server', 'error');
    return;
  }

  resultsPlaceholder.style.display = 'none';
  resultsContent.classList.add('visible');

  if (bmi !== null) {
    const bmiRounded = parseFloat(bmi).toFixed(1);
    bmiText.textContent = bmiRounded;

    const ARC_LEN = 251.3;
    const clampedBMI = Math.min(Math.max(parseFloat(bmi), 10), 40);
    const pct = (clampedBMI - 10) / (40 - 10);
    const offset = ARC_LEN - (pct * ARC_LEN);

    setTimeout(() => {
      if (gaugeFill) gaugeFill.style.strokeDashoffset = offset;
    }, 100);

    const { label, color, emoji } = getBMICategory(parseFloat(bmi));
    if (gaugeFill) gaugeFill.style.stroke = color;
    bmiCategory.textContent = `${emoji} ${label}`;
    bmiCategory.style.background = `${color}1a`;
    bmiCategory.style.border = `1px solid ${color}40`;
    bmiCategory.style.color = color;

    tipText.innerHTML = getTipHTML(label, payload);

    // AI Dynamic Plan Recommendation Card Implementation
    const recommendationCard = document.getElementById('recommendationCard');
    const recommendationText = document.getElementById('recommendationText');
    const recGymBtn = document.getElementById('recGymBtn');
    const recDietBtn = document.getElementById('recDietBtn');

    if (recommendationCard && recommendationText && recGymBtn && recDietBtn) {
      let gymPlanId = '';
      let dietPlanId = '';
      let recMessage = '';

      if (bmi < 18.5) {
        gymPlanId = 'gym_full_body';
        dietPlanId = 'diet_bulk';
        recMessage = `Your BMI indicates you are <strong>Underweight</strong>. To build lean muscle mass, joint stability, and foundational strength safely, we highly recommend activating our <strong>Full Body Power</strong> compound resistance program combined with the caloric-rich <strong>Clean Bulk Protocol</strong> diet plan.`;
      } else if (bmi < 25) {
        gymPlanId = 'gym_calisthenics';
        dietPlanId = 'diet_mediterranean';
        recMessage = `Excellent health profile! You are in the <strong>Healthy Weight</strong> range. To maximize core stability, spatial agility, and cardiovascular longevity, we suggest utilizing the bodyweight <strong>Calisthenics Foundation</strong> program paired with the anti-inflammatory <strong>Mediterranean Lifestyle</strong> nutrition protocol.`;
      } else if (bmi < 30) {
        gymPlanId = 'gym_hiit';
        dietPlanId = 'diet_if';
        recMessage = `Your BMI indicates you are in the <strong>Overweight</strong> range. To accelerate fat loss, improve metabolic flexibility, and support cardiorespiratory health, we recommend our structured <strong>HIIT Fat Incinerator</strong> circuit program alongside the <strong>Intermittent Fasting 16:8</strong> time-restricted protocol.`;
      } else {
        gymPlanId = 'gym_hiit';
        dietPlanId = 'diet_keto';
        recMessage = `Your BMI indicates you are in the <strong>Obese</strong> category. To trigger metabolic adaptation, control circulating blood glucose, and shed body fat safely, we suggest our conditioning <strong>HIIT Fat Incinerator</strong> routine paired with the carbohydrate-restricted <strong>Ketogenic Fat Burner</strong> nutrition plan.`;
      }

      recommendationText.innerHTML = recMessage;
      recommendationCard.style.display = 'flex';

      // Bind listeners dynamically
      recGymBtn.onclick = () => openPlanModal(gymPlanId);
      recDietBtn.onclick = () => openPlanModal(dietPlanId);
    }
  }

  if (bmr !== null) {
    animateNumber(bmrValue, 0, Math.round(bmr), 900);
  }

  if (tdee !== null) {
    animateNumber(tdeeValue, 0, Math.round(tdee), 1100);
  }

  showToast('Health metrics calculated! ✓', 'success');

  if (window.innerWidth < 860) {
    resultsContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#3b82f6', emoji: '🔵' };
  if (bmi < 25) return { label: 'Healthy Weight', color: '#00e5c8', emoji: '🟢' };
  if (bmi < 30) return { label: 'Overweight', color: '#f59e0b', emoji: '🟡' };
  if (bmi < 35) return { label: 'Obese Class I', color: '#f97316', emoji: '🟠' };
  return { label: 'Obese Class II+', color: '#ef4444', emoji: '🔴' };
}

function getTipHTML(category, { tdee, activity_level }) {
  const tips = {
    'Underweight': `Your BMI suggests you may benefit from a <strong>caloric surplus</strong>. Aim for +300–500 kcal/day above your TDEE with protein-rich, nutrient-dense foods. Consider our <strong>Clean Bulk Protocol</strong>.`,
    'Healthy Weight': `Great shape! Maintain your weight by eating close to your TDEE. Focus on <strong>diet quality</strong> and consistent training. Explore our wellness plans to optimise performance.`,
    'Overweight': `A moderate <strong>caloric deficit of 300–500 kcal/day</strong> below your TDEE can help you reach a healthy weight sustainably. Combine with 150+ mins of moderate cardio weekly.`,
    'Obese Class I': `Focus on building sustainable habits: a <strong>500 kcal/day deficit</strong>, whole-food meals, and progressive exercise. Small, consistent changes produce lasting results.`,
    'Obese Class II+': `Prioritise consulting a <strong>healthcare professional</strong> for a personalised plan. Meaningful lifestyle changes in diet and activity can significantly improve your health markers.`,
  };
  return tips[category] || `Use your TDEE as your calorie target and adjust based on your goals.`;
}

function animateNumber(element, from, to, duration) {
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(from + (to - from) * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function setCalcLoading(loading) {
  if (loading) {
    calculateBtn.classList.add('loading');
    calculateBtn.setAttribute('aria-busy', 'true');
    calculateBtn.querySelector('.btn-calc-text').textContent = 'Calculating…';
  } else {
    calculateBtn.classList.remove('loading');
    calculateBtn.setAttribute('aria-busy', 'false');
    calculateBtn.querySelector('.btn-calc-text').textContent = '✦ Calculate My Metrics';
  }
}

/* ─── Check for deep-link to BMI tab ─────────────── */
if (window.location.hash === '#bmi') {
  const bmiTab = document.getElementById('tab-bmi');
  if (bmiTab) bmiTab.click();
}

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

/* ─── Interactive Plan Details Modal Logic ──────── */
const PLANS_DATA = {
  gym_full_body: {
    title: "Full Body Power",
    emoji: "⚡",
    type: "Strength / Beginner Focus",
    metaVals: ["8 Weeks", "3 Days/Week", "Foundational Strength"],
    scheduleHeader: "🏋️ Day-By-Day Compound Exercises",
    schedule: [
      {
        day: "Day 1: Squat & Upper-Body Push",
        items: [
          "<strong>Barbell Squat:</strong> 3 sets x 8-10 reps (Compound posterior load; rest 2.5 mins)",
          "<strong>Incline Dumbbell Chest Press:</strong> 3 sets x 10 reps (Pectoral hypertrophy focus; rest 90s)",
          "<strong>Wide-Grip Lat Pulldowns:</strong> 3 sets x 10-12 reps (Upper back width development; rest 90s)",
          "<strong>Forearm Plank Hold:</strong> 3 sets x 45-60 seconds (Transverse abdominal contraction; rest 60s)"
        ]
      },
      {
        day: "Day 2: Active Recovery & Joint Decompression",
        items: [
          "<strong>Low Intensity Zone-2 Cardio:</strong> 30-45 mins (Brisk walking, flat cycling, or swimming)",
          "<strong>Full-Body Dynamic Mobility routine:</strong> 15 mins (Hip flexor openers, cat-cow, thoracic rotations)"
        ]
      },
      {
        day: "Day 3: Deadlift & Upper-Body Pull",
        items: [
          "<strong>Conventional Barbell Deadlift:</strong> 3 sets x 6 reps (Full body posterior force; rest 3 mins)",
          "<strong>Standing Dumbbell Overhead Press:</strong> 3 sets x 8 reps (Anterior deltoids & overhead stabilization)",
          "<strong>Single-Arm Dumbbell Rows:</strong> 3 sets x 10 reps per side (Unilateral lat engagement; rest 90s)",
          "<strong>Hanging Knee Raises:</strong> 3 sets x 12 reps (Lower core muscle targeting; rest 60s)"
        ]
      }
    ],
    guidelines: [
      "Focus intensely on perfect movement patterns over heavy load in Weeks 1-2.",
      "<strong>Progressive Overload:</strong> Add 1.25kg - 2.5kg to your heavy compound barbell sets every week.",
      "Stay hydrated: consume 3L to 4L of plain water spaced out throughout the day.",
      "Prioritize central nervous recovery: ensure at least 7.5 to 8.5 hours of continuous night sleep."
    ]
  },
  gym_ppl: {
    title: "Hypertrophy PPL Split",
    emoji: "💪",
    type: "Muscle / Intermediate Focus",
    metaVals: ["12 Weeks", "6 Days/Week", "Mass Hypertrophy"],
    scheduleHeader: "🏋️ Push-Pull-Legs Target Circuit",
    schedule: [
      {
        day: "Day 1 & 4: Push Focus (Chest, Shoulders, Triceps)",
        items: [
          "<strong>Flat Barbell Bench Press:</strong> 4 sets x 8 reps (Horizontal press power; rest 2 mins)",
          "<strong>Seated Dumbbell Shoulder Press:</strong> 3 sets x 10 reps (Deltoid mass builder; rest 90s)",
          "<strong>Incline Dumbbell Flyes:</strong> 3 sets x 12 reps (Pectoral chest isolation; rest 75s)",
          "<strong>Overhead Cable Triceps Extensions:</strong> 3 sets x 12 reps (Triceps long-head extension)"
        ]
      },
      {
        day: "Day 2 & 5: Pull Focus (Back, Rear Delts, Biceps)",
        items: [
          "<strong>Barbell Bent-Over Rows:</strong> 4 sets x 8 reps (Mid-back structural thickness; rest 2 mins)",
          "<strong>Wide-Grip pull-ups (Bodyweight or Weighted):</strong> 3 sets x 8 reps (Vertical lat extension)",
          "<strong>Cable Face Pulls:</strong> 4 sets x 15 reps (Rear deltoids & rotator cuff protection; rest 60s)",
          "<strong>Incline Dumbbell Bicep Curls:</strong> 3 sets x 10-12 reps (Bicep long-head elongation; rest 75s)"
        ]
      },
      {
        day: "Day 3 & 6: Legs & Core Focus",
        items: [
          "<strong>Barbell Back Squats:</strong> 4 sets x 6-8 reps (Quadricep power; rest 2.5 mins)",
          "<strong>Romanian Deadlifts:</strong> 3 sets x 10 reps (Hamstring stretch & glutes hip-hinge; rest 2 mins)",
          "<strong>Standing Calf Raises on Block:</strong> 4 sets x 15 reps (Soleus and gastrocnemius contraction)",
          "<strong>Decline Bench Weighted Crunches:</strong> 3 sets x 15 reps (Abdominal wall overload; rest 60s)"
        ]
      }
    ],
    guidelines: [
      "Maintain an active RPE (Rate of Perceived Exertion) of 8-9 on all working isolation sets.",
      "Consume a solid carbohydrate and protein rich snack 60-90 minutes before your workout.",
      "<strong>Deload:</strong> Every 6th week, reduce total lifting volume by 50% to prevent fatigue overload."
    ]
  },
  gym_hiit: {
    title: "HIIT Fat Incinerator",
    emoji: "🔥",
    type: "Fat Loss / Intermediate",
    metaVals: ["6 Weeks", "4 Days/Week", "Caloric Oxidation"],
    scheduleHeader: "🏃 High-Intensity Interval Circuits",
    schedule: [
      {
        day: "Session A: High-Performance Metabolic Circuit",
        items: [
          "<strong>Kettlebell Swings:</strong> 45 seconds active work, 15 seconds rest x 4 rounds",
          "<strong>Dumbbell Thrusters (Squat to Press):</strong> 45 seconds active work, 15 seconds rest x 4 rounds",
          "<strong>Mountain Climbers:</strong> 45 seconds active work, 15 seconds rest x 4 rounds",
          "<strong>Full Burpees:</strong> 45 seconds active work, 15 seconds rest x 4 rounds"
        ]
      },
      {
        day: "Session B: Deep Stretch & Fascial Decompression",
        items: [
          "<strong>Dynamic Foam Rolling:</strong> 15 mins (Targeting quads, lats, thoracic spine, and calves)",
          "<strong>Static Yoga Alignment Stretches:</strong> 20 mins (Pigeon pose, cobra stretch, lizard lunges)"
        ]
      },
      {
        day: "Session C: Tabata Sprint & Core Stabilization",
        items: [
          "<strong>Rowing or Treadmill Sprint:</strong> 20 seconds max effort sprint, 10 seconds rest x 8 rounds (Tabata style)",
          "<strong>Russian Twists:</strong> 45 seconds active work, 15 seconds rest x 4 rounds",
          "<strong>Bicycle Crunches:</strong> 45 seconds active work, 15 seconds rest x 4 rounds",
          "<strong>Hollow Body Hold:</strong> 3 sets x 30-45 seconds (Full core lock; rest 60s)"
        ]
      }
    ],
    guidelines: [
      "Aim to push your heart rate to 85-95% of maximum capacity during active high-intensity work sets.",
      "Allow at least 24-48 hours between HIIT sessions to prevent structural connective tissue fatigue.",
      "Sip electrolyte-supplemented water during and after intervals to counteract mineral losses."
    ]
  },
  gym_powerlifting: {
    title: "Elite Powerlifting",
    emoji: "🏆",
    type: "Max Strength / Advanced Focus",
    metaVals: ["16 Weeks", "4 Days/Week", "Power Competency"],
    scheduleHeader: "🏋️ The Big 3 Heavy Compounds",
    schedule: [
      {
        day: "Day 1: Squat Performance Intensity",
        items: [
          "<strong>Competition Barbell Low-Bar Squat:</strong> 5 sets x 3 reps (Heavy compound force; rest 3-5 mins)",
          "<strong>Leg Press (Quadricep hypertrophy accessory):</strong> 3 sets x 10 reps (Rest 90s)",
          "<strong>Lying Hamstring Curls (Knee stabilizers):</strong> 3 sets x 12 reps (Rest 75s)",
          "<strong>Ab Wheel Rollouts:</strong> 3 sets x 10 reps (Spinal extension stabilization)"
        ]
      },
      {
        day: "Day 2: Bench Press Intensity",
        items: [
          "<strong>Competition Barbell Bench Press:</strong> 5 sets x 3 reps (Horizontal power; rest 3-5 mins)",
          "<strong>Close-Grip Bench Press (Triceps support compound):</strong> 3 sets x 6 reps (Rest 2 mins)",
          "<strong>Dumbbell Chest Flyes:</strong> 3 sets x 12 reps (Pectoral chest expansion; rest 75s)",
          "<strong>Barbell Rows (Heavy horizontal pull balance):</strong> 4 sets x 8 reps (Mid-back strength; rest 2 mins)"
        ]
      },
      {
        day: "Day 3: Deadlift Posterior Power",
        items: [
          "<strong>Competition Conventional Deadlift:</strong> 4 sets x 2 reps (Heavy posterior load; rest 3-5 mins)",
          "<strong>Romanian Deadlifts (Hamstring eccentric overload):</strong> 3 sets x 8 reps (Rest 2 mins)",
          "<strong>Strict Chin-ups (Bodyweight vertical pull):</strong> 3 sets x maximum reps (Rest 90s)",
          "<strong>Weighted Plank with Plate:</strong> 3 sets x 60 seconds (Core bracing stability; rest 60s)"
        ]
      }
    ],
    guidelines: [
      "Incorporate precise Valsalva breathing patterns to maximize core intra-abdominal pressure.",
      "Adjust training parameters downward and peak intensity upward in Weeks 12-16.",
      "Deload immediately if joint pain or central nervous system exhaustion is detected."
    ]
  },
  gym_calisthenics: {
    title: "Calisthenics Foundation",
    emoji: "🤸",
    type: "Mobility / Beginner Focus",
    metaVals: ["10 Weeks", "4 Days/Week", "Body Control"],
    scheduleHeader: "🏋️ Bodyweight Progression Schedule",
    schedule: [
      {
        day: "Day 1: Upper-Body Push Progression",
        items: [
          "<strong>Standard Push-ups:</strong> 4 sets x 10-15 reps (Perfect straight-back form; rest 60s)",
          "<strong>Decline Push-ups (Elevated feet):</strong> 3 sets x 10 reps (Upper pectoral focus; rest 75s)",
          "<strong>Parallel Bar Dips:</strong> 3 sets x 8 reps (Triceps and lower chest compound; rest 90s)",
          "<strong>Pike Push-ups (On floor):</strong> 3 sets x 8 reps (Shoulder strength progression; rest 90s)"
        ]
      },
      {
        day: "Day 2: Upper-Body Pull Progression",
        items: [
          "<strong>Australian Bodyweight Rows (Under bar):</strong> 4 sets x 10 reps (Upper back pull; rest 75s)",
          "<strong>Dead Hang from Bar:</strong> 3 sets x 45-60 seconds (Spinal decompression & forearm grip strength)",
          "<strong>Chin-ups (Underhand grip):</strong> 3 sets x 6-8 reps (Vertical pull and biceps; rest 90s)",
          "<strong>Scapular Pull-ups:</strong> 3 sets x 12 reps (Lower traps activation; rest 60s)"
        ]
      },
      {
        day: "Day 3: Core Lock & Body Control",
        items: [
          "<strong>L-Sit Progression (on floor or parallel bars):</strong> 4 sets x 10-15 seconds (Lower abs & hip flexor strength)",
          "<strong>Tucked Dragon Flags:</strong> 3 sets x 6-8 reps (Posterior and core absolute control; rest 90s)",
          "<strong>Hollow Body Rocks:</strong> 3 sets x 45 seconds (Full core brace; rest 60s)",
          "<strong>Handstand Practice against wall:</strong> 10 minutes total (Shoulder stability training)"
        ]
      }
    ],
    guidelines: [
      "Ensure full scapular retraction and depression before executing any pulling movement.",
      "If bodyweight moves feel too intense, use assistance resistance bands to scale load dynamically.",
      "Dedicate at least 5-10 minutes to shoulder joint rotations prior to launching Dip movements."
    ]
  },
  gym_athlete: {
    title: "Athlete Conditioning",
    emoji: "🎯",
    type: "Performance / Advanced",
    metaVals: ["12 Weeks", "5 Days/Week", "Elite Athleticism"],
    scheduleHeader: "🏋️ Power & Performance Circuity",
    schedule: [
      {
        day: "Day 1: Explosive Power & Speed Focus",
        items: [
          "<strong>Hang Cleans:</strong> 4 sets x 5 reps (Explosive triple extension power; rest 2.5 mins)",
          "<strong>Plyometric Box Jumps:</strong> 4 sets x 6 reps (Explosive vertical force development; rest 90s)",
          "<strong>Agility Ladder Footwork drills:</strong> 15 mins (Speed, multi-planar coordination)",
          "<strong>Unilateral Lateral Bounds (Heiden jumps):</strong> 3 sets x 10 reps per leg (Rest 75s)"
        ]
      },
      {
        day: "Day 2: Strength-Endurance Circuit",
        items: [
          "<strong>Barbell Kettlebell Thrusters:</strong> 3 sets x 12 reps (Full body metabolic burn; rest 60s)",
          "<strong>Dumbbell Renegade Rows:</strong> 3 sets x 10 reps per side (Anti-rotational core pull)",
          "<strong>Heavy Kettlebell Farmers Walks:</strong> 3 sets x 50 meters (Posterior chain & grip carry)",
          "<strong>Hanging Toes-To-Bar:</strong> 3 sets x 12 reps (Dynamic abdominal strength; rest 60s)"
        ]
      },
      {
        day: "Day 3: Aerobic Capacity Conditioning",
        items: [
          "<strong>Fartlek Running:</strong> 35-45 mins (Alternate 2-min fast run with 1-min easy jog)",
          "<strong>Plank-to-Pushup shifts:</strong> 3 sets x 15 reps (Dynamic upper body core stability)",
          "<strong>Dynamic Kettlebell Halos:</strong> 3 sets x 12 reps per direction (Rotator shoulder mobility)"
        ]
      }
    ],
    guidelines: [
      "Concentrate on explosive concentric force and slow, steady eccentric control.",
      "Execute functional warmups focusing on ankle and hip mobility before power lifting.",
      "Keep rest periods strictly under 90 seconds during conditioning circuits."
    ]
  },
  diet_bulk: {
    title: "Clean Bulk Protocol",
    emoji: "🍗",
    type: "Moderate / Muscle Focus",
    metaVals: ["+300–500 kcal/day", "2.0g Protein/kg", "5 Meals/Day"],
    scheduleHeader: "🥦 Meal Plan & Nutrient Intake",
    schedule: [
      {
        day: "Meal 1: Breakfast",
        items: [
          "<strong>High-Protein Oatmeal Bowl:</strong> 100g Oats boiled in 300ml Soy Milk/Dairy Milk.",
          "Stir in 1 scoop Whey/Plant protein, 1 sliced banana, and 20g organic almond pieces.",
          "<strong>Macros:</strong> ~680 kcal | 42g Protein | 82g Carbs | 18g Fats"
        ]
      },
      {
        day: "Meal 2: Mid-Morning Snack",
        items: [
          "<strong>Scrambled Egg Toast:</strong> 3 large whole eggs scrambled in 1 tsp grass-fed butter.",
          "Layer onto 2 toasted slices of whole wheat bread, topped with 1/2 mashed avocado.",
          "<strong>Macros:</strong> ~510 kcal | 26g Protein | 34g Carbs | 28g Fats"
        ]
      },
      {
        day: "Meal 3: Caloric-Dense Lunch",
        items: [
          "<strong>Lean Chicken & Rice Bowl:</strong> 200g Grilled Chicken Breast cubes.",
          "Serve with 1.5 cups boiled Basmati Rice and steamed broccoli florets drizzled with 1 tbsp olive oil.",
          "<strong>Macros:</strong> ~710 kcal | 62g Protein | 78g Carbs | 16g Fats"
        ]
      },
      {
        day: "Meal 4: Pre-Workout Nutrient Fuel",
        items: [
          "<strong>Greek Yogurt Berry Bowl:</strong> 200g Plain Greek Yogurt.",
          "Top with 100g organic blueberries/raspberries, 1 tbsp organic honey, and 30g oats powder.",
          "<strong>Macros:</strong> ~380 kcal | 24g Protein | 46g Carbs | 8g Fats"
        ]
      },
      {
        day: "Meal 5: Muscle-Recovery Dinner",
        items: [
          "<strong>Atlantic Salmon & Sweet Potato:</strong> 200g Pan-Seared Salmon Fillet.",
          "Serve alongside 200g mashed Sweet Potato and sautéed fresh spinach with minced garlic.",
          "<strong>Macros:</strong> ~620 kcal | 44g Protein | 52g Carbs | 22g Fats"
        ]
      }
    ],
    guidelines: [
      "Maintain a steady caloric surplus of 300-500 calories above maintenance to minimize fat storage.",
      "Stay hydrated: consume 3.5L to 4.5L of water daily to support muscle glycogen storage.",
      "Do not skip the pre-workout meal; it provides essential muscle protection during resistance training."
    ]
  },
  diet_keto: {
    title: "Ketogenic Fat Burner",
    emoji: "🥑",
    type: "Strict / Fat Loss Focus",
    metaVals: ["<20g Net Carbs/day", "70% Fats Split", "25% Protein Split"],
    scheduleHeader: "🥦 Ketogenic Structured Meals",
    schedule: [
      {
        day: "Meal 1: Breakfast",
        items: [
          "<strong>Spinach Cheddar Omelette:</strong> 3 large organic eggs whisked.",
          "Cook in 1 tbsp grass-fed butter, folded with 50g fresh baby spinach and 30g grated sharp cheddar cheese.",
          "<strong>Macros:</strong> ~490 kcal | 28g Protein | 3g Carbs | 40g Fats"
        ]
      },
      {
        day: "Meal 2: Lunch",
        items: [
          "<strong>Keto Avocado Salmon Salad:</strong> 200g Grilled Atlantic Salmon fillet.",
          "Serve on a bed of romaine lettuce, with 1 whole diced avocado, cucumber, and 1.5 tbsp extra virgin olive oil.",
          "<strong>Macros:</strong> ~680 kcal | 42g Protein | 6g Net Carbs | 54g Fats"
        ]
      },
      {
        day: "Meal 3: Snack",
        items: [
          "<strong>High-Fat Keto Nut Mix:</strong> 30g raw walnuts, macadamia nuts, and pecans.",
          "Serve alongside unsweetened green tea.",
          "<strong>Macros:</strong> ~210 kcal | 4g Protein | 2g Net Carbs | 20g Fats"
        ]
      },
      {
        day: "Meal 4: Dinner",
        items: [
          "<strong>Butter Garlic Chicken & Cauliflower Mash:</strong> 200g Seared Chicken Breast.",
          "Serve with cauliflower mash (200g steamed cauliflower blended with 1 tbsp butter and 1 tbsp heavy cream) and asparagus.",
          "<strong>Macros:</strong> ~560 kcal | 58g Protein | 5g Net Carbs | 32g Fats"
        ]
      }
    ],
    guidelines: [
      "Keep carbohydrates strictly below 20 grams of net carbs daily to maintain cellular ketosis.",
      "Boost sodium and magnesium intake (via high-quality bone broths) in Week 1 to eliminate Keto-Flu.",
      "Strictly avoid all forms of sugar, grain-based flours, processed seed oils, and high-carb fruits."
    ]
  },
  diet_mediterranean: {
    title: "Mediterranean Lifestyle",
    emoji: "🫒",
    type: "Flexible / Longevity",
    metaVals: ["Maintenance TDEE", "High Olive Oil", "3 Meals/Day"],
    scheduleHeader: "🥦 Anti-Inflammatory Meal Plan",
    schedule: [
      {
        day: "Meal 1: Breakfast",
        items: [
          "<strong>Mediterranean Yogurt Parfait:</strong> 200g plain unsweetened Greek Yogurt.",
          "Top with 1/2 cup fresh organic blueberries, 30g raw walnut halves, 1 tbsp chia seeds, and a light drizzle of raw honey.",
          "<strong>Macros:</strong> ~420 kcal | 22g Protein | 38g Carbs | 20g Fats"
        ]
      },
      {
        day: "Meal 2: Lunch",
        items: [
          "<strong>Feta Quinoa Chickpea Bowl:</strong> 1 cup cooked Quinoa tossed with 1/2 cup boiled Chickpeas.",
          "Add diced tomatoes, kalamata olives, cucumber, red onions, 40g crumbled feta cheese, and 1.5 tbsp extra virgin olive oil.",
          "<strong>Macros:</strong> ~580 kcal | 18g Protein | 62g Carbs | 26g Fats"
        ]
      },
      {
        day: "Meal 3: Dinner",
        items: [
          "<strong>Baked Lemon Herb Cod:</strong> 200g fresh Cod or Halibut baked with lemon slices, garlic, and thyme.",
          "Serve with roasted baby potatoes (150g) and sautéed bell peppers in olive oil.",
          "<strong>Macros:</strong> ~490 kcal | 42g Protein | 42g Carbs | 16g Fats"
        ]
      }
    ],
    guidelines: [
      "Prioritize extra virgin olive oil (EVOO) as your absolute main dietary lipid source.",
      "Limit red meat intake to 1-2 times per month; focus heavily on wild fish, lean poultry, and legumes.",
      "Season meals using antioxidant-rich herbs, garlic, ginger, and citrus instead of excess table salt."
    ]
  },
  diet_if: {
    title: "Intermittent Fasting 16:8",
    emoji: "⏱️",
    type: "Structured / Fat Loss",
    metaVals: ["16h Fasting", "8h Eating Window", "2-3 Meals/Day"],
    scheduleHeader: "🥦 Time-Restricted Eating Plan",
    schedule: [
      {
        day: "Fasting Phase: 8:00 AM to 12:00 PM",
        items: [
          "<strong>Zero Calorie Fluid Intake:</strong> Hydrate with clean filtered water.",
          "You may consume organic unsweetened black coffee or organic green tea (no sugar, no milk allowed)."
        ]
      },
      {
        day: "Meal 1 (Break Fast): 12:00 PM",
        items: [
          "<strong>High-Protein Salad Bowl:</strong> 150g Grilled Chicken Breast or grilled organic Tofu.",
          "Serve with 1 cup cooked brown rice, romaine lettuce, cucumber, tomatoes, and 1 tbsp olive oil dressing.",
          "<strong>Macros:</strong> ~590 kcal | 48g Protein | 54g Carbs | 18g Fats"
        ]
      },
      {
        day: "Meal 2 (Snack): 3:30 PM",
        items: [
          "<strong>Nut & Protein Power Fuel:</strong> 30g dry roasted raw almonds.",
          "Serve with 1 slice of whole wheat toast topped with 1 tbsp organic sugar-free peanut butter.",
          "<strong>Macros:</strong> ~310 kcal | 12g Protein | 20g Carbs | 22g Fats"
        ]
      },
      {
        day: "Meal 3 (Final Meal): 7:30 PM",
        items: [
          "<strong>Pan-Seared White Fish & Sweets:</strong> 200g Snapper or Haddock fillet seared in 1 tsp butter.",
          "Serve with 150g baked sweet potato and steamed green beans.",
          "<strong>Macros:</strong> ~510 kcal | 42g Protein | 38g Carbs | 14g Fats",
          "<em>Eating window closes strictly at 8:00 PM. No further calories until 12:00 PM next day.</em>"
        ]
      }
    ],
    guidelines: [
      "Do not consume any caloric liquids or solids during the 16-hour fasting phase.",
      "Maintain a calorie deficit target during the 8-hour window; do not overcompensate by binging.",
      "Drink plenty of water in the morning fasting window to naturally manage hunger spikes."
    ]
  },
  diet_plant: {
    title: "Plant-Based Power",
    emoji: "🌱",
    type: "Flexible / Vegan",
    metaVals: ["Healthy Maintenance", "1.8g Protein/kg", "4 Meals/Day"],
    scheduleHeader: "🥦 Plant-Based Nutritional Meals",
    schedule: [
      {
        day: "Meal 1: Breakfast",
        items: [
          "<strong>Plant Protein Berry Smoothie:</strong> Blend 1 ripe banana, 1 cup frozen blueberries.",
          "Add 1 scoop Pea Protein isolate, 2 tbsp ground flaxseeds, and 300ml unsweetened soy milk.",
          "<strong>Macros:</strong> ~460 kcal | 34g Protein | 56g Carbs | 12g Fats"
        ]
      },
      {
        day: "Meal 2: Lunch",
        items: [
          "<strong>Coconut Chickpea & Lentil Curry:</strong> 1 cup lentils and 1/2 cup chickpeas cooked in light coconut milk.",
          "Serve over 1 cup cooked brown rice alongside raw baby spinach greens.",
          "<strong>Macros:</strong> ~610 kcal | 24g Protein | 84g Carbs | 16g Fats"
        ]
      },
      {
        day: "Meal 3: Snack",
        items: [
          "<strong>Hummus Veggie Crunch:</strong> 4 tbsp organic hummus.",
          "Serve with raw carrot sticks, bell pepper slices, and 20g raw pumpkin seeds.",
          "<strong>Macros:</strong> ~260 kcal | 8g Protein | 22g Carbs | 16g Fats"
        ]
      },
      {
        day: "Meal 4: Dinner",
        items: [
          "<strong>Ginger Soy Tofu & Noodles:</strong> 200g firm organic Tofu cubes pan-seared.",
          "Sauté with minced garlic, ginger, broccoli florets, and soy sauce, served over 120g whole wheat noodles.",
          "<strong>Macros:</strong> ~530 kcal | 32g Protein | 64g Carbs | 14g Fats"
        ]
      }
    ],
    guidelines: [
      "Combine grain sources (rice, wheat) with legume sources (lentils, beans) to consume complete protein profiles.",
      "Ensure daily supplementation of Vitamin B12 and Omega-3 algae oils for neurological support.",
      "Stay away from heavily refined vegan processed products; emphasize single-ingredient plant foods."
    ]
  },
  diet_carb: {
    title: "Carb Cycling Protocol",
    emoji: "🔄",
    type: "Advanced / Body Recomp",
    metaVals: ["3 High-Carb Days", "4 Low-Carb Days", "Body Recomposition"],
    scheduleHeader: "🥦 High & Low Carb Alternations",
    schedule: [
      {
        day: "High-Carb Day Schedule (Align with Heavy Lifting Days)",
        items: [
          "<strong>Meal 1:</strong> 100g Oats boiled in water, topped with 1 banana and 1 tbsp honey + 3 boiled egg whites.",
          "<strong>Meal 2:</strong> 200g Grilled Chicken Breast served with 2 cups of steamed white rice and broccoli.",
          "<strong>Meal 3:</strong> 150g baked sweet potato with 150g grilled turkey breast slices.",
          "<strong>Meal 4:</strong> 200g seared white fish with a large bed of white rice (1.5 cups) and asparagus."
        ]
      },
      {
        day: "Low-Carb Day Schedule (Align with Cardio or Recovery Days)",
        items: [
          "<strong>Meal 1:</strong> 3 eggs scrambled in 1 tbsp butter, layered with 50g fresh spinach.",
          "<strong>Meal 2:</strong> 200g Grilled Chicken Breast salad loaded with cucumber, 1 avocado, and olive oil.",
          "<strong>Meal 3:</strong> 30g raw almond pieces + 1 cup organic green tea.",
          "<strong>Meal 4:</strong> 200g baked salmon fillet served alongside sautéed asparagus and broccoli spears."
        ]
      }
    ],
    guidelines: [
      "Ensure your High-Carb days coincide exactly with your heaviest lifting routines (Squat/Deadlift days).",
      "Keep protein intake elevated and identical on both days to avoid catabolic muscle breakdown.",
      "Consume minimal fats on High-Carb days, and substitute with high healthy fats on Low-Carb days."
    ]
  }
};

function openPlanModal(planId) {
  const plan = PLANS_DATA[planId];
  if (!plan) return;

  const planModal = document.getElementById('planModal');
  const planModalTitle = document.getElementById('planModalTitle');
  const planModalEmoji = document.getElementById('planModalEmoji');
  const planModalTypeBadge = document.getElementById('planModalTypeBadge');
  
  const planMetaVal1 = document.getElementById('planMetaVal1');
  const planMetaVal2 = document.getElementById('planMetaVal2');
  const planMetaVal3 = document.getElementById('planMetaVal3');
  
  const planMainSectionHeader = document.getElementById('planMainSectionHeader');
  const planMainContentList = document.getElementById('planMainContentList');
  const planGuidelinesList = document.getElementById('planGuidelinesList');
  const planActivateBtn = document.getElementById('planActivateBtn');

  // Populate Text
  planModalTitle.textContent = plan.title;
  planModalEmoji.textContent = plan.emoji || '🏋️';
  planModalTypeBadge.textContent = plan.type;
  
  planMetaVal1.textContent = plan.metaVals[0];
  planMetaVal2.textContent = plan.metaVals[1];
  planMetaVal3.textContent = plan.metaVals[2];
  
  planMainSectionHeader.textContent = plan.scheduleHeader;

  // Build Schedule Day-by-Day blocks
  let scheduleHTML = '';
  plan.schedule.forEach(block => {
    scheduleHTML += `
      <div style="background:var(--bg-elevated); padding:0.8rem; border-radius:var(--radius-sm); border:1px solid var(--border-subtle); margin-bottom:0.5rem;">
        <h5 style="margin:0 0 0.4rem; font-family:var(--font-display); font-size:0.8rem; font-weight:700; color:var(--accent-primary);">${escapeHtml(block.day)}</h5>
        <ul style="list-style:disc; padding-left:1.1rem; font-size:0.78rem; color:var(--text-secondary); display:flex; flex-direction:column; gap:0.3rem;">
          ${block.items.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    `;
  });
  planMainContentList.innerHTML = scheduleHTML;

  // Build Guidelines
  planGuidelinesList.innerHTML = plan.guidelines.map(g => `
    <li style="position:relative; padding-left:0.9rem; font-size:0.76rem; color:var(--text-secondary); line-height:1.5;">
      <span style="position:absolute; left:0; color:var(--accent-primary);">✦</span> ${g}
    </li>
  `).join('');

  // Bind active plan saving mechanism
  planActivateBtn.onclick = () => {
    localStorage.setItem('active_plan_id', planId);
    showToast(`"${plan.title}" activated as your dynamic coaching plan! ✓`, 'success');
    planModal.classList.remove('active');
  };

  // Open Modal
  planModal.classList.add('active');
}

window.openPlanModal = openPlanModal;

// Bind plan modal closing triggers
const planModalClose = document.getElementById('planModalClose');
const planModalOkBtn = document.getElementById('planModalOkBtn');
const planModal = document.getElementById('planModal');

planModalClose?.addEventListener('click', () => {
  planModal.classList.remove('active');
});

planModalOkBtn?.addEventListener('click', () => {
  planModal.classList.remove('active');
});

planModal?.addEventListener('click', e => {
  if (e.target === planModal) planModal.classList.remove('active');
});

/* ─── Init ───────────────────────────────────────── */
updateAuthState();

// Load calculated metrics if present in localStorage to pre-fill BMR/TDEE panels
(function() {
  const storedMetrics = JSON.parse(localStorage.getItem('calculated_metrics'));
  if (storedMetrics) {
    window.userHealthProfile = storedMetrics;
    
    // Set slider values
    const heightSlider = document.getElementById('heightSlider');
    const weightSlider = document.getElementById('weightSlider');
    const ageSlider = document.getElementById('ageSlider');
    const activitySelect = document.getElementById('activitySelect');
    const genderMaleRadio = document.getElementById('genderMaleRadio');
    const genderFemaleRadio = document.getElementById('genderFemaleRadio');
    const genderMaleBtn = document.getElementById('genderMaleBtn');
    const genderFemaleBtn = document.getElementById('genderFemaleBtn');

    if (heightSlider) { heightSlider.value = storedMetrics.height_cm; heightSlider.dispatchEvent(new Event('input')); }
    if (weightSlider) { weightSlider.value = storedMetrics.weight_kg; weightSlider.dispatchEvent(new Event('input')); }
    if (ageSlider) { ageSlider.value = storedMetrics.age; ageSlider.dispatchEvent(new Event('input')); }
    if (activitySelect) { activitySelect.value = storedMetrics.activity_level; }
    
    if (storedMetrics.gender === 'Male') {
      if (genderMaleRadio) genderMaleRadio.checked = true;
      if (genderMaleBtn) { genderMaleBtn.classList.add('selected'); genderFemaleBtn?.classList.remove('selected'); }
    } else {
      if (genderFemaleRadio) genderFemaleRadio.checked = true;
      if (genderFemaleBtn) { genderFemaleBtn.classList.add('selected'); genderMaleBtn?.classList.remove('selected'); }
    }

    displayResults({
      bmi: storedMetrics.bmi,
      bmr: storedMetrics.bmr,
      tdee: storedMetrics.tdee
    }, storedMetrics);
  }
})();
