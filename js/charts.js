/**
 * Lightweight, theme-aware inline SVG charts for Progress tab.
 * Uses CSS variables directly so light/dark and accent switches update instantly.
 */
(function () {
  function shortDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return `${m}/${d}`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function renderWeightLine(container, points) {
    if (!points.length) {
      container.innerHTML = '<div class="chart-empty">Log a weigh-in to see your trend line.</div>';
      return;
    }
    const w = 320;
    const h = 132;
    const padL = 38;
    const padR = 14;
    const padT = 16;
    const padB = 26;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const vals = points.map((p) => p.value);
    let min = Math.min(...vals);
    let max = Math.max(...vals);
    if (min === max) {
      min -= 2;
      max += 2;
    } else {
      const margin = (max - min) * 0.15;
      min = Math.floor((min - margin) * 10) / 10;
      max = Math.ceil((max + margin) * 10) / 10;
    }

    const xAt = (i) => points.length === 1 ? padL + innerW / 2 : padL + (i / (points.length - 1)) * innerW;
    const yAt = (v) => padT + innerH - ((v - min) / (max - min)) * innerH;

    const polyPoints = points.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(' ');
    const areaPoints = points.length > 1
      ? `${xAt(0).toFixed(1)},${(padT + innerH).toFixed(1)} ${polyPoints} ${xAt(points.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)}`
      : '';

    const labelIndices = new Set([0, points.length - 1]);
    if (points.length > 4) labelIndices.add(Math.floor((points.length - 1) / 2));

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Weight trend line chart in pounds">
        <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="var(--border)" stroke-dasharray="3 3" />
        <line x1="${padL}" y1="${padT + innerH / 2}" x2="${w - padR}" y2="${padT + innerH / 2}" stroke="var(--border)" stroke-dasharray="3 3" />
        <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" stroke="var(--border)" />
        <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="10" fill="var(--text-subtle)">${max.toFixed(1)}</text>
        <text x="${padL - 6}" y="${padT + innerH / 2 + 4}" text-anchor="end" font-size="10" fill="var(--text-subtle)">${((min + max) / 2).toFixed(1)}</text>
        <text x="${padL - 6}" y="${padT + innerH + 4}" text-anchor="end" font-size="10" fill="var(--text-subtle)">${min.toFixed(1)}</text>
        ${areaPoints ? `<polygon points="${areaPoints}" fill="var(--accent)" opacity="0.11" />` : ''}
        ${points.length > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${points.map((p, i) => `
          <g>
            <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(p.value).toFixed(1)}" r="${i === points.length - 1 ? 4.5 : 3.2}"
              fill="var(--accent)" stroke="var(--surface)" stroke-width="1.8">
              <title>${escapeHtml(p.date)}: ${p.value} lb</title>
            </circle>
            ${labelIndices.has(i) ? `<text x="${xAt(i).toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="10" fill="var(--text-subtle)">${escapeHtml(shortDate(p.date))}</text>` : ''}
          </g>
        `).join('')}
      </svg>
    `;
  }

  function renderBars(container, items, options = {}) {
    if (!items.length) {
      container.innerHTML = `<div class="chart-empty">${escapeHtml(options.emptyText || 'No data for this period yet.')}</div>`;
      return;
    }

    const w = 320;
    const h = 128;
    const padL = 28;
    const padR = 10;
    const padT = 14;
    const padB = 24;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const vals = items.map((d) => d.value);
    const goal = options.goal || 0;
    const maxVal = Math.max(options.minMax || 1, goal * 1.1, ...vals);
    const step = innerW / items.length;
    const barW = Math.max(4, Math.min(26, step * 0.62));

    const yAt = (v) => padT + innerH - (Math.max(0, v) / maxVal) * innerH;
    const goalY = goal > 0 ? yAt(goal) : null;
    const showEvery = items.length <= 8 ? 1 : Math.ceil(items.length / 6);

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeHtml(options.label || 'Bar chart')}">
        <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="var(--border)" stroke-dasharray="3 3" />
        <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" stroke="var(--border)" />
        <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="10" fill="var(--text-subtle)">${Math.round(maxVal * 10) / 10}</text>
        <text x="${padL - 6}" y="${padT + innerH + 4}" text-anchor="end" font-size="10" fill="var(--text-subtle)">0</text>
        ${items.map((item, i) => {
          const cx = padL + step * i + step / 2;
          const top = yAt(item.value);
          const bh = Math.max(item.value > 0 ? 3 : 0, padT + innerH - top);
          const fill = item.color || options.color || 'var(--accent)';
          const showLabel = i === 0 || i === items.length - 1 || (i % showEvery === 0 && i < items.length - 1);
          return `
            <g>
              <rect x="${(cx - barW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}">
                <title>${escapeHtml(item.date)}: ${item.value}${escapeHtml(options.unit || '')}</title>
              </rect>
              ${showLabel ? `<text x="${cx.toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="10" fill="var(--text-subtle)">${escapeHtml(shortDate(item.date))}</text>` : ''}
            </g>
          `;
        }).join('')}
        ${goalY !== null ? `
          <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${w - padR}" y2="${goalY.toFixed(1)}" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.8" />
          <text x="${w - padR}" y="${(goalY - 4).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="600" fill="var(--accent-text)">Goal ${goal}h</text>
        ` : ''}
      </svg>
    `;
  }

  window.TrackerCharts = {
    renderWeightLine,
    renderBars
  };
})();
