const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const color = document.getElementById('color');
const width = document.getElementById('width');
let tool = 'pencil', drawing = false, start, snapshot;

// White background so erasing and saved images look right
function clearCanvas() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Convert screen position to canvas position (works when resized)
function position(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * canvas.width / r.width,
    y: (e.clientY - r.top) * canvas.height / r.height
  };
}

function draw(e) {
  if (!drawing) return;
  const p = position(e);
  const freehand = tool === 'pencil' || tool === 'eraser';
  if (!freehand) ctx.putImageData(snapshot, 0, 0); // live shape preview
  ctx.beginPath();
  if (tool === 'rect') {
    ctx.rect(start.x, start.y, p.x - start.x, p.y - start.y);
  } else if (tool === 'circle') {
    ctx.arc(start.x, start.y, Math.hypot(p.x - start.x, p.y - start.y), 0, Math.PI * 2);
  } else {
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  if (freehand) start = p;
}

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  drawing = true;
  start = position(e);
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = tool === 'eraser' ? '#fff' : color.value;
  ctx.lineWidth = width.value;
  ctx.lineCap = ctx.lineJoin = 'round';
  if (tool === 'pencil' || tool === 'eraser') draw(e);
});
canvas.addEventListener('pointermove', draw);
canvas.addEventListener('pointerup', e => { draw(e); drawing = false; });
canvas.addEventListener('pointercancel', () => drawing = false);

document.querySelectorAll('[data-tool]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.active').classList.remove('active');
    button.classList.add('active');
    tool = button.dataset.tool;
  });
});
width.addEventListener('input', () => document.getElementById('size').value = width.value);
document.getElementById('clear').addEventListener('click', clearCanvas);
document.getElementById('save').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'drawing.png';
  link.href = canvas.toDataURL();
  link.click();
});
clearCanvas();
