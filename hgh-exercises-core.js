// hgh-exercises-core.js

async function isUserRegistered() {
  if (!window.__profileSupabase) return false;
  try {
    const { data: { session } } = await window.__profileSupabase.auth.getSession();
    return !!session;
  } catch (e) {
    return false;
  }
}

async function hghExercicesToggleAnswer(answerId, button) {
  const answerDiv = document.getElementById(answerId);
  if (!answerDiv) return;

  if (answerDiv.classList.contains('visible')) {
    answerDiv.classList.remove('visible');
    return;
  }

  const registered = await isUserRegistered();
  if (!registered) {
    const t = window.t || (k => k);
    alert(t('alertNotSigned') || 'You must sign in to view answers.');
    return;
  }

  answerDiv.classList.add('visible');
}
			
			/**
 * Build a histogram (bar chart) inside a container element.
 *
 * @param {Object} options
 * @param {string} options.containerId   – ID of the empty <div> to fill
 * @param {string} options.title         – chart title (i18n key or text)
 * @param {Array}  options.data          – array of { label, value, labelKey?, valueFormatted? }
 * @param {number} options.maxValue      – value corresponding to 200px bar height (y-axis max)
 * @param {Array}  options.ySteps        – e.g. [50,40,30,20,10,0] for axis labels
 * @param {string} options.source        – source text (i18n key or text)
 * @param {string} options.scale         – scale description (i18n key or text)
 * @param {string} options.keyLabel      – "Key:" label (i18n key or text)
 */
function hghExercicesType3BuildHistogram(options) {
  const container = document.getElementById(options.containerId);
  if (!container) return;
  const t = window.t || (k => k);   // translation function
  // Clear container
  container.innerHTML = '';
  // ---- Title ----
  const titleEl = document.createElement('h4');
  titleEl.className = 'hgh-exercices-type3-tabToHistogram-chart-title';
  titleEl.textContent = t(options.title);
  container.appendChild(titleEl);
  // ---- Chart ----
  const chartDiv = document.createElement('div');
  chartDiv.className = 'hgh-exercices-type3-tabToHistogram-chart';
  // Y-axis scale
  const yAxis = document.createElement('div');
  yAxis.className = 'hgh-exercices-type3-tabToHistogram-y-axis';
  options.ySteps.forEach(val => {
    const span = document.createElement('span');
    span.textContent = val;
    yAxis.appendChild(span);
  });
  chartDiv.appendChild(yAxis);
  // Bars
  const maxBarHeight = 200; // px
  options.data.forEach((item, index) => {
    const col = document.createElement('div');
    col.className = 'hgh-exercices-type3-tabToHistogram-col';
    // Value above bar
    const valSpan = document.createElement('span');
    valSpan.className = 'hgh-exercices-type3-tabToHistogram-col-value';
    valSpan.textContent = item.valueFormatted !== undefined ? item.valueFormatted : item.value;
    col.appendChild(valSpan);
    // Bar
    const bar = document.createElement('div');
    const heightPx = Math.round((item.value / options.maxValue) * maxBarHeight);
    bar.className = 'hgh-exercices-type3-tabToHistogram-bar';
    bar.classList.add('hgh-exercices-type3-tabToHistogram-bar--data' + (index + 1));
    bar.style.height = heightPx + 'px';
    col.appendChild(bar);
    // Label
    const labelSpan = document.createElement('span');
    labelSpan.className = 'hgh-exercices-type3-tabToHistogram-col-name';
    labelSpan.textContent = item.labelKey ? t(item.labelKey) : item.label;
    col.appendChild(labelSpan);
    chartDiv.appendChild(col);
  });
  container.appendChild(chartDiv);
  // ---- Source ----
  if (options.source) {
    const src = document.createElement('p');
    src.className = 'hgh-exercices-type3-tabToHistogram-source';
    src.textContent = t(options.source);
    container.appendChild(src);
  }
  // ---- Scale ----
  if (options.scale) {
    const scale = document.createElement('p');
    scale.className = 'hgh-exercices-type3-tabToHistogram-scale';
    scale.textContent = t(options.scale);
    container.appendChild(scale);
  }
  // ---- Legend ----
  if (options.keyLabel) {
    const keyDiv = document.createElement('div');
    keyDiv.className = 'hgh-exercices-type3-tabToHistogram-key';
    const keyLabelSpan = document.createElement('span');
    keyLabelSpan.className = 'hgh-exercices-type3-tabToHistogram-key-label';
    keyLabelSpan.textContent = t(options.keyLabel);
    keyDiv.appendChild(keyLabelSpan);
    options.data.forEach((item, index) => {
      const wrapper = document.createElement('span');
      const swatch = document.createElement('span');
      swatch.className = 'hgh-exercices-type3-tabToHistogram-swatch hgh-exercices-type3-tabToHistogram-swatch--data' + (index + 1);
      wrapper.appendChild(swatch);
      const textSpan = document.createElement('span');
      textSpan.textContent = item.labelKey ? t(item.labelKey) : item.label;
      wrapper.appendChild(textSpan);
      keyDiv.appendChild(wrapper);
    });
    container.appendChild(keyDiv);
  }
}
async function hghExercicesType3ToggleAnswer(button, answerId, containerId, chartOptions) {
  const answerDiv = document.getElementById(answerId);
  if (!answerDiv) return;

if (answerDiv.classList.contains('visible')) {
    answerDiv.classList.remove('visible');
    return;
  }

  const registered = await isUserRegistered();
  if (!registered) {
    const t = window.t || (k => k);
    alert(t('alertNotSigned') || 'You must sign in to view answers.');
    return;
  }

  answerDiv.classList.add('visible');

  // Build histogram only once
  if (!document.getElementById(containerId).hasChildNodes()) {
    hghExercicesType3BuildHistogram({ containerId, ...chartOptions });
  }
}
/**
 * Draw a modular timeline on a canvas.
 *
 * @param {Object} config
 * @param {string} config.containerId   – ID of the canvas element
 * @param {string} config.titleKey      – i18n key for the timeline title
 * @param {Array}  config.events       – array of { year, labelKey, subKey }
 * @param {number} config.startYear    – timeline start year
 * @param {number} config.endYear      – timeline end year
 * @param {Array}  config.scaleYears   – array of years to show on scale (e.g. [1945,1950,1955,1960])
 */
function hghExercicesType6DrawTimeline(config) {
  const canvas = document.getElementById(config.containerId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const t = window.t || ((k) => k);
  // ---- Prepare canvas for high DPI ----
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    requestAnimationFrame(() => hghExercicesType6DrawTimeline(config));
    return;
  }
  const dpr = window.devicePixelRatio || 1;
  const displayWidth = rect.width;
  const displayHeight = rect.height || 320;   // slightly taller for scale bar
  if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = displayWidth + 'px';
    canvas.style.height = displayHeight + 'px';
  }
  ctx.clearRect(0, 0, displayWidth, displayHeight);
  // ---- Theme colours ----
  const style = getComputedStyle(document.documentElement);
  const textColor = style.getPropertyValue('--ED-General-color-text-primary').trim() || '#1e293b';
  const secondaryColor = style.getPropertyValue('--ED-General-color-text-secondary').trim() || '#5a6c7d';
  const accentColor = style.getPropertyValue('--ED-General-color-accent-default').trim() || '#4a7fd9';
  // Allow caller to override background (e.g., for print)
  const bgColor = config.forceWhiteBg ? '#ffffff' 
      : (style.getPropertyValue('--ED-General-color-surface').trim() || '#ffffff');
  // ---- RTL detection ----
  const isRTL = getComputedStyle(document.documentElement).direction === 'rtl';
  // ---- Layout constants ----
  const margin = { top: 60, right: 60, bottom: 90, left: 60 };   // increased bottom for scale bar
  const arrowY = margin.top + 20;
  const arrowThickness = 30;
  const arrowHeadLength = 30;
const arrowHeadHalfWidth = 30;
  const tickSize = 8;
  let shaftStartX = margin.left;
  let shaftEndX = displayWidth - margin.right - arrowHeadLength;
  if (isRTL) {
    shaftStartX = displayWidth - margin.right;
    shaftEndX = margin.left + arrowHeadLength;
  }
  const totalShaftWidth = Math.abs(shaftEndX - shaftStartX);
  const yearSpan = config.endYear - config.startYear;
  // ---- Background ----
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, displayWidth, displayHeight);
  // ---- Thin arrow shaft ----
  ctx.beginPath();
  ctx.moveTo(shaftStartX, arrowY);
  ctx.lineTo(shaftEndX, arrowY);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = arrowThickness;
  ctx.stroke();
  // ---- Arrow head ----
  const headTipX = isRTL ? shaftEndX - arrowHeadLength : shaftEndX + arrowHeadLength;
  const headBaseX = shaftEndX;
  ctx.beginPath();
  ctx.moveTo(headTipX, arrowY);
  ctx.lineTo(headBaseX, arrowY - arrowHeadHalfWidth);
  ctx.lineTo(headBaseX, arrowY + arrowHeadHalfWidth);
  ctx.closePath();
  ctx.fillStyle = accentColor;
  ctx.fill();
  // ---- Event ticks & labels ----
  const events = config.events;
  events.forEach(ev => {
    const ratio = (ev.year - config.startYear) / yearSpan;
    const x = isRTL ? (shaftStartX - ratio * totalShaftWidth) : (shaftStartX + ratio * totalShaftWidth);
    ctx.beginPath();
    ctx.moveTo(x, arrowY - tickSize);
    ctx.lineTo(x, arrowY + tickSize);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, arrowY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = accentColor;
    ctx.fill();
    const fontSizeYear = Math.max(11, 12 * displayWidth / 850);
    ctx.font = `bold ${fontSizeYear}px var(--ED-General-font-stack, sans-serif)`;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.fillText(ev.year, x, arrowY - tickSize - 6);
    ctx.save();
    ctx.translate(x, arrowY - tickSize - 18);
    const angle = isRTL ? 0.35 : -0.35;
    ctx.rotate(angle);
    const fontSizeLabel = Math.max(9, 10 * displayWidth / 850);
    ctx.font = `${fontSizeLabel}px var(--ED-General-font-stack, sans-serif)`;
    ctx.fillStyle = secondaryColor;
    ctx.textAlign = isRTL ? 'left' : 'right';
    ctx.fillText(t(ev.labelKey), 0, 0);
    ctx.restore();
    const fontSizeSub = Math.max(8, 9 * displayWidth / 850);
    ctx.font = `${fontSizeSub}px var(--ED-General-font-stack, sans-serif)`;
    ctx.fillStyle = secondaryColor;
    ctx.textAlign = 'center';
    ctx.fillText(t(ev.subKey), x, arrowY + tickSize + 14);
  });
  // ---- SCALE BAR (n years / segment) ----
  // Choose a nice round number of years that gives a bar length between 80-140px
  let bestYears = 5;
  for (const years of [1, 2, 5, 10, 20, 50]) {
    const pix = (years / yearSpan) * totalShaftWidth;
    if (pix >= 60 && pix <= 160) {
      bestYears = years;
      break;
    }
  }
  const barWidth = (bestYears / yearSpan) * totalShaftWidth;
  const scaleY = arrowY + 65;                          // vertical position of scale bar
  const scaleBarHeight = 4;                            // thickness of the bar
  const scaleTickHeight = 8;
  // Draw a horizontal line from shaftStartX to shaftStartX + barWidth (adjust for RTL)
  let scaleStartX = shaftStartX;
  let scaleEndX = isRTL ? shaftStartX - barWidth : shaftStartX + barWidth;
  // Draw the scale bar (filled rectangle)
  ctx.fillStyle = secondaryColor;
  ctx.fillRect(scaleStartX, scaleY - scaleBarHeight/2, barWidth, scaleBarHeight);
  // Draw end ticks
  ctx.beginPath();
  ctx.moveTo(scaleStartX, scaleY - scaleTickHeight/2);
  ctx.lineTo(scaleStartX, scaleY + scaleTickHeight/2);
  ctx.strokeStyle = secondaryColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(scaleEndX, scaleY - scaleTickHeight/2);
  ctx.lineTo(scaleEndX, scaleY + scaleTickHeight/2);
  ctx.stroke();
  // Label "0" at start
  const fontSizeScale = Math.max(9, 10 * displayWidth / 850);
  ctx.font = `${fontSizeScale}px var(--ED-General-font-stack, sans-serif)`;
  ctx.fillStyle = secondaryColor;
  ctx.textAlign = 'center';
  ctx.fillText('0', scaleStartX, scaleY - 10);
  // Label with the number of years at the end
  ctx.fillText(bestYears + ' ' + t('years'), scaleEndX, scaleY - 10);
  // Optional "Scale" label next to the bar
  // We'll place it to the left of the scaleStartX (or right if RTL)
  const scaleLabelX = isRTL ? scaleEndX - 40 : scaleStartX - 40;
  ctx.font = `italic ${fontSizeScale}px var(--ED-General-font-stack, sans-serif)`;
  ctx.fillStyle = secondaryColor;
  ctx.textAlign = isRTL ? 'left' : 'right';
  ctx.fillText(t('scale') + ':', scaleLabelX, scaleY + 4);
  // ---- Title ----
  const fontSizeTitle = Math.max(14, 16 * displayWidth / 850);
  ctx.font = `bold ${fontSizeTitle}px var(--ED-General-font-stack, sans-serif)`;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.fillText(t(config.titleKey), displayWidth / 2, margin.top - 30);
}
async function hghExercicesType6ToggleAnswer(button, answerId, canvasId, timelineConfig) {
  const answerDiv = document.getElementById(answerId);
  if (!answerDiv) return;

  if (answerDiv.classList.contains('visible')) {
    answerDiv.classList.remove('visible');
    return;
  }

  const registered = await isUserRegistered();
  if (!registered) {
    const t = window.t || (k => k);
    alert(t('alertNotSigned') || 'You must sign in to view answers.');
    return;
  }

  answerDiv.classList.add('visible');

  const canvas = document.getElementById(canvasId);
  if (canvas && !canvas.__timelineDrawn) {
    hghExercicesType6DrawTimeline({ containerId: canvasId, ...timelineConfig });
    canvas.__timelineDrawn = true;
  }
}
// ── Print modal (generic, uses global IDs) ──
let printModal, confirmBtn, cancelBtn, radioQuestionsOnly, radioWithAnswers, authWarning;

document.addEventListener('DOMContentLoaded', function() {
  printModal = document.getElementById('print-modal');
  confirmBtn = document.getElementById('print-modal-confirm');
  cancelBtn = document.getElementById('print-modal-cancel');
  radioQuestionsOnly = document.querySelector('input[name="printOption"][value="questions-only"]');
  radioWithAnswers = document.querySelector('input[name="printOption"][value="with-answers"]');
  authWarning = document.getElementById('auth-warning');
  const optionWithAnswersLabel = document.getElementById('option-with-answers');

  if (confirmBtn) confirmBtn.addEventListener('click', hghExercicesHandlePrintWithOptions);
  if (cancelBtn) cancelBtn.addEventListener('click', hghExercicesClosePrintModal);
  if (printModal) {
    printModal.addEventListener('click', function(e) {
      if (e.target === printModal) hghExercicesClosePrintModal();
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && printModal && printModal.style.display === 'flex') {
      hghExercicesClosePrintModal();
    }
  });

  window.hghExercicesOpenPrintModal = async function() {
    if (!printModal) return;
    const registered = await isUserRegistered();
    if (radioQuestionsOnly) radioQuestionsOnly.checked = true;
    if (radioWithAnswers) radioWithAnswers.checked = false;
    const t = window.t || (k => k);
    if (registered) {
      optionWithAnswersLabel.classList.remove('disabled-option');
      authWarning.style.display = 'none';
    } else {
      optionWithAnswersLabel.classList.add('disabled-option');
      authWarning.style.display = 'block';
      authWarning.textContent = '⚠️ ' + t('authWarningPrint');
    }
    printModal.style.display = 'flex';
    printModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => { if (confirmBtn) confirmBtn.focus(); }, 100);
  };
});

function hghExercicesClosePrintModal() {
  if (printModal) {
    printModal.style.display = 'none';
    printModal.setAttribute('aria-hidden', 'true');
  }
}

async function hghExercicesHandlePrintWithOptions() {
  const printWithAnswers = radioWithAnswers ? radioWithAnswers.checked : false;
  const registered = await isUserRegistered();
  if (printWithAnswers && !registered) {
    const t = window.t || (k => k);
    alert(t('alertNotSigned') || 'You must sign in to print with answers.');
    return;
  }

  const allAnswers = document.querySelectorAll('[id$="answer"]');
  const previouslyVisible = new Set();
  allAnswers.forEach(a => { if (a.classList.contains('visible')) previouslyVisible.add(a.id); });

  if (printWithAnswers) {
    allAnswers.forEach(a => a.classList.add('visible'));
  } else {
    allAnswers.forEach(a => a.classList.remove('visible'));
  }

  hghExercicesClosePrintModal();

  setTimeout(() => {
    window.print();
    const restore = () => {
      allAnswers.forEach(a => {
        if (previouslyVisible.has(a.id)) a.classList.add('visible');
        else a.classList.remove('visible');
      });
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    setTimeout(restore, 2000); // fallback
  }, 200);
}

