// State
let logoDataUrl = '';

const qrCode = new QRCodeStyling({
  width: 240,
  height: 240,
  type: 'canvas',
  data: 'https://antigravity.google',
  image: '',
  dotsOptions: {
    color: '#a855f7',
    type: 'rounded'
  },
  backgroundOptions: {
    color: '#ffffff'
  },
  imageOptions: {
    crossOrigin: 'anonymous',
    margin: 6,
    imageSize: 0.35
  },
  cornersSquareOptions: {
    type: 'extra-rounded'
  },
  cornersDotOptions: {
    type: 'dot'
  }
});

// Mount QR
const qrCanvasContainer = document.getElementById('qrCanvas');
qrCode.append(qrCanvasContainer);

// Elements
const themeToggle = document.getElementById('themeToggle');
const navItems = document.querySelectorAll('.nav-item');
const tabPanes = document.querySelectorAll('.tab-pane');

const qrDataInput = document.getElementById('qrData');
const dotStyleSelect = document.getElementById('dotStyle');

const uploadBox = document.getElementById('uploadBox');
const logoInput = document.getElementById('logoInput');
const uploadLabel = document.getElementById('uploadLabel');
const removeLogoBtn = document.getElementById('removeLogoBtn');
const logoSizeInput = document.getElementById('logoSize');
const logoSizeVal = document.getElementById('logoSizeVal');

const bubblePositionSelect = document.getElementById('bubblePosition');
const topTextGroup = document.getElementById('topTextGroup');
const bottomTextGroup = document.getElementById('bottomTextGroup');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const topBubble = document.getElementById('topBubble');
const bottomBubble = document.getElementById('bottomBubble');
const topBubbleText = document.getElementById('topBubbleText');
const bottomBubbleText = document.getElementById('bottomBubbleText');

const qrColorInput = document.getElementById('qrColor');
const qrBgColorInput = document.getElementById('qrBgColor');
const bubbleColorInput = document.getElementById('bubbleColor');
const textColorInput = document.getElementById('textColor');
const qrWrapper = document.getElementById('qrWrapper');
const downloadBtn = document.getElementById('downloadBtn');

// Theme Toggle
themeToggle.addEventListener('click', () => {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
});

// Sidebar Tabs
navItems.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    navItems.forEach((b) => b.classList.remove('active'));
    tabPanes.forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${target}`).classList.add('active');
  });
});

// Helper: Hex to RGBA
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Update QR
function updateQR() {
  qrCode.update({
    data: qrDataInput.value.trim() || 'https://antigravity.google',
    image: logoDataUrl,
    dotsOptions: {
      color: qrColorInput.value,
      type: dotStyleSelect.value
    },
    backgroundOptions: {
      color: qrBgColorInput.value
    },
    imageOptions: {
      crossOrigin: 'anonymous',
      margin: 6,
      imageSize: parseInt(logoSizeInput.value, 10) / 100
    }
  });
  qrWrapper.style.background = qrBgColorInput.value;
}

qrDataInput.addEventListener('input', updateQR);
dotStyleSelect.addEventListener('change', updateQR);

// Logo Upload
uploadBox.addEventListener('click', () => logoInput.click());

logoInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    logoDataUrl = reader.result;
    uploadLabel.textContent = file.name;
    removeLogoBtn.classList.remove('hidden');
    updateQR();
  };
  reader.readAsDataURL(file);
});

removeLogoBtn.addEventListener('click', () => {
  logoDataUrl = '';
  logoInput.value = '';
  uploadLabel.textContent = 'Pilih gambar logo...';
  removeLogoBtn.classList.add('hidden');
  updateQR();
});

logoSizeInput.addEventListener('input', () => {
  logoSizeVal.textContent = `${logoSizeInput.value}%`;
  updateQR();
});

// Bubble Liquid Glass Controls
function updateBubbles() {
  const pos = bubblePositionSelect.value;
  const showTop = pos === 'both' || pos === 'top';
  const showBottom = pos === 'both' || pos === 'bottom';

  topBubble.classList.toggle('hidden', !showTop);
  topTextGroup.classList.toggle('hidden', !showTop);

  bottomBubble.classList.toggle('hidden', !showBottom);
  bottomTextGroup.classList.toggle('hidden', !showBottom);

  topBubbleText.textContent = topTextInput.value || 'SCAN ME';
  bottomBubbleText.textContent = bottomTextInput.value || 'Kunjungi Website Kami';

  const bubbleBg = hexToRgba(bubbleColorInput.value, 0.42);
  const txtColor = textColorInput.value;

  [topBubble, bottomBubble].forEach((el) => {
    el.style.background = bubbleBg;
    el.style.color = txtColor;
  });
}

bubblePositionSelect.addEventListener('change', updateBubbles);
topTextInput.addEventListener('input', updateBubbles);
bottomTextInput.addEventListener('input', updateBubbles);

// Color Pickers
[
  [qrColorInput, 'qrColorHex', updateQR],
  [qrBgColorInput, 'qrBgColorHex', updateQR],
  [bubbleColorInput, 'bubbleColorHex', updateBubbles],
  [textColorInput, 'textColorHex', updateBubbles]
].forEach(([input, hexId, handler]) => {
  input.addEventListener('input', () => {
    document.getElementById(hexId).textContent = input.value;
    handler();
  });
});

// Download Composite PNG (QR + Liquid Glass Bubbles)
downloadBtn.addEventListener('click', () => {
  const qrCanvas = qrCanvasContainer.querySelector('canvas');
  if (!qrCanvas) return;

  const pos = bubblePositionSelect.value;
  const showTop = pos === 'both' || pos === 'top';
  const showBottom = pos === 'both' || pos === 'bottom';

  const padding = 32;
  const bubbleH = 44;
  const gap = 18;
  const qrBoxSize = qrCanvas.width + 28;

  const totalW = Math.max(qrBoxSize + padding * 2, 340);
  let totalH = padding * 2 + qrBoxSize;
  if (showTop) totalH += bubbleH + gap;
  if (showBottom) totalH += bubbleH + gap;

  const out = document.createElement('canvas');
  out.width = totalW;
  out.height = totalH;
  const ctx = out.getContext('2d');

  // Background matching current theme
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  ctx.fillStyle = isDark ? '#120e22' : '#eef0fb';
  ctx.fillRect(0, 0, totalW, totalH);

  let y = padding;

  const drawBubble = (text, centerY) => {
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    const textW = ctx.measureText(text).width;
    const bw = Math.min(Math.max(textW + 48, 120), totalW - 40);
    const bx = (totalW - bw) / 2;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, centerY, bw, bubbleH, 22);
    ctx.fillStyle = hexToRgba(bubbleColorInput.value, 0.55);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.stroke();

    ctx.fillStyle = textColorInput.value;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, totalW / 2, centerY + bubbleH / 2);
    ctx.restore();
  };

  if (showTop) {
    drawBubble(topBubbleText.textContent, y);
    y += bubbleH + gap;
  }

  // QR Container
  const qx = (totalW - qrBoxSize) / 2;
  ctx.beginPath();
  ctx.roundRect(qx, y, qrBoxSize, qrBoxSize, 22);
  ctx.fillStyle = qrBgColorInput.value;
  ctx.fill();
  ctx.drawImage(qrCanvas, qx + 14, y + 14);
  y += qrBoxSize + gap;

  if (showBottom) {
    drawBubble(bottomBubbleText.textContent, y);
  }

  const link = document.createElement('a');
  link.download = 'qr-liquid-glass.png';
  link.href = out.toDataURL('image/png');
  link.click();
});

// Initialize
updateBubbles();
