export const chartScript = String.raw`
(() => {
  const section = document.currentScript.closest('section');
  const all = JSON.parse(section.querySelector('.series').textContent);
  const plot = section.querySelector('.plot');
  const canvas = plot.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const tip = plot.querySelector('.tip');
  const ranges = section.querySelectorAll('.ranges button');
  const accent = '#ff874c';
  let points = all;
  let selected = null;
  let positions = [];

  function dateLabel(point, long = false) {
    const date = Date.parse(point.end_date?.slice(0, 10));
    if (!Number.isFinite(date)) return point.code;
    const year = points[0].end_date?.slice(0, 4) !== points.at(-1).end_date?.slice(0, 4);
    const format = long ? { day: 'numeric', month: 'short', year: 'numeric' } :
      year ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' };
    return new Intl.DateTimeFormat('en-GB', { ...format, timeZone: 'UTC' }).format(date);
  }

  function tooltip(width, height) {
    tip.hidden = selected === null;
    if (tip.hidden) return;
    const item = points[selected];
    const pos = positions[selected];
    const delta = item.delta === null ? '' : ' (' + (item.delta > 0 ? '+' : '') + item.delta + ')';
    tip.textContent = [item.name || item.code, dateLabel(item, true),
      'Rating ' + item.rating + delta, item.rank ? 'Rank #' + item.rank.toLocaleString('en-US') : '']
      .filter(Boolean).join('\n');
    const left = pos.x > width / 2 ? pos.x - tip.offsetWidth - 14 : pos.x + 14;
    tip.style.left = Math.max(0, Math.min(left, width - tip.offsetWidth)) + 'px';
    tip.style.top = Math.max(0, Math.min(pos.y - 40, height - tip.offsetHeight)) + 'px';
  }

  function draw() {
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = width * scale;
      canvas.height = height * scale;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const left = 42, right = width - 12, top = 18, bottom = height - 33;
    const ratings = points.map(p => p.rating);
    const peak = Math.max(...ratings);
    const low = Math.min(...ratings);
    const pad = Math.max(10, (peak - low) * .06);
    const step = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find(n => n * 5 >= peak - low + pad * 2) || 2000;
    const min = Math.max(0, Math.floor((low - pad) / step) * step);
    const max = Math.ceil((peak + pad) / step) * step;
    const y = rating => bottom - (rating - min) * (bottom - top) / (max - min);
    positions = points.map((point, index) => ({
      x: points.length === 1 ? (left + right) / 2 : left + index * (right - left) / (points.length - 1),
      y: y(point.rating),
    }));

    ctx.font = '12px "Segoe UI", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#a1a6b4';
    ctx.strokeStyle = '#34373f';
    ctx.setLineDash([4, 5]);
    for (let value = min; value <= max; value += step) {
      ctx.fillText(value, left - 11, y(value));
      ctx.beginPath();
      ctx.moveTo(left, y(value));
      ctx.lineTo(right, y(value));
      ctx.stroke();
    }
    const count = Math.min(points.length, Math.max(2, Math.floor((right - left) / 86) + 1));
    for (let i = 0; i < count; i++) {
      const index = count === 1 ? 0 : Math.round(i * (points.length - 1) / (count - 1));
      ctx.textAlign = count === 1 ? 'center' : i === 0 ? 'left' : i === count - 1 ? 'right' : 'center';
      ctx.fillText(dateLabel(points[index]), positions[index].x, height - 10, 76);
    }
    ctx.setLineDash([]);
    const line = new Path2D();
    positions.forEach(({ x, y }) => line.lineTo(x, y));
    const area = new Path2D(line);
    area.lineTo(right, bottom);
    area.lineTo(left, bottom);
    area.closePath();
    const fill = ctx.createLinearGradient(0, top, 0, bottom);
    fill.addColorStop(0, '#ff864b54');
    fill.addColorStop(1, '#ff864b03');
    ctx.fillStyle = fill;
    if (points.length > 1) ctx.fill(area);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke(line);

    if (selected !== null) {
      ctx.strokeStyle = '#ffac7c88';
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(positions[selected].x, top);
      ctx.lineTo(positions[selected].x, bottom);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const peakIndex = ratings.indexOf(peak);
    positions.forEach(({ x, y }, i) => {
      const highlight = i === selected || (selected === null && i === positions.length - 1);
      if (positions.length > 36 && !highlight && i !== peakIndex) return;
      if (highlight) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#ff874c38';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(x, y, highlight ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = highlight ? accent : '#17191e';
      ctx.fill();
      ctx.strokeStyle = highlight ? '#ffe0cf' : accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    });
    if (selected === null) {
      ctx.fillStyle = '#ffab7e';
      ctx.font = '600 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(peak.toLocaleString('en-US'), Math.min(right - 12, positions[peakIndex].x),
        positions[peakIndex].y - 14);
    }
    tooltip(width, height);
  }

  function select(index) {
    if (selected === index) return;
    selected = index;
    draw();
  }
  function inspect(event) {
    if (!positions.length) return;
    const x = event.clientX - canvas.getBoundingClientRect().left;
    const distance = positions.at(-1).x - positions[0].x;
    const index = distance ? Math.round((x - positions[0].x) / distance * (points.length - 1)) : 0;
    select(Math.max(0, Math.min(points.length - 1, index)));
  }

  canvas.addEventListener('pointermove', inspect);
  canvas.addEventListener('pointerdown', inspect);
  canvas.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') select(null);
  });
  canvas.addEventListener('blur', () => select(null));
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Escape') select(null);
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      const next = selected === null ? (step < 0 ? points.length - 1 : 0) : selected + step;
      select(Math.max(0, Math.min(points.length - 1, next)));
    }
  });
  ranges.forEach(button => button.addEventListener('click', () => {
    ranges.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    points = all.slice(-Number(button.dataset.count));
    selected = null;
    draw();
  }));
  new ResizeObserver(draw).observe(plot);
  draw();
})();
`;
