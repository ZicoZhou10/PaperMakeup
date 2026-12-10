/**
 * project-page-components.js — Zero-dependency interactive runtime for top-tier-project-page (v1.0)
 * Works cleanly over both http://localhost and file:// with zero external CDN dependencies.
 *
 * Components initialized automatically via data-* attributes:
 *  1. Before/After Wipe Comparison Slider ([data-compare-slider]) — drag, pointer, keyboard, video sync
 *  2. Multi-View Benchmark Switcher ([data-benchmark]) — Sortable Table w/ CI bars, Interactive SVG Pareto, Bars
 *  3. Scenario / Prompt Showcase Tabs ([data-scenario-group]) — synced panels + lazy video playback control
 *  4. Collapsible Trace / Ablation Drawers ([data-drawer-group]) — expand/collapse all helpers
 *  5. Sticky Left TOC Scroll-Spy ([data-toc]) — IntersectionObserver active state
 *  6. One-Click BibTeX / CLI Copy Buttons ([data-copy-target] / [data-copy-text]) — Clipboard API + fallback
 *  7. Theme Toggle ([data-theme-toggle]) + Diagram Figure Lightbox ([data-figure-zoom])
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
   * 1. Before / After Comparison Slider
   * ------------------------------------------------------------------------ */
  function initCompareSliders() {
    document.querySelectorAll('[data-compare-slider]').forEach((root) => {
      const stage = root.querySelector('.compare-stage');
      const handle = root.querySelector('.compare-handle');
      const readout = root.querySelector('[data-compare-readout]');
      const videos = Array.from(root.querySelectorAll('video'));
      if (!stage) return;

      let pos = Number(root.getAttribute('data-initial') || 52);
      let dragging = false;

      const setPos = (pct) => {
        pos = Math.max(4, Math.min(96, pct));
        root.style.setProperty('--pos', `${pos.toFixed(1)}%`);
        if (handle) handle.setAttribute('aria-valuenow', String(Math.round(pos)));
        if (readout) readout.textContent = `${Math.round(pos)}% / ${100 - Math.round(pos)}%`;
      };

      const updateFromClientX = (clientX) => {
        const rect = stage.getBoundingClientRect();
        if (rect.width <= 0) return;
        setPos(((clientX - rect.left) / rect.width) * 100);
      };

      stage.addEventListener('pointerdown', (e) => {
        dragging = true;
        stage.setPointerCapture?.(e.pointerId);
        updateFromClientX(e.clientX);
      });
      stage.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        updateFromClientX(e.clientX);
      });
      const stop = () => { dragging = false; };
      stage.addEventListener('pointerup', stop);
      stage.addEventListener('pointercancel', stop);

      if (handle) {
        handle.addEventListener('keydown', (e) => {
          const step = e.shiftKey ? 10 : 3;
          if (e.key === 'ArrowLeft') { e.preventDefault(); setPos(pos - step); }
          else if (e.key === 'ArrowRight') { e.preventDefault(); setPos(pos + step); }
          else if (e.key === 'Home') { e.preventDefault(); setPos(10); }
          else if (e.key === 'End') { e.preventDefault(); setPos(90); }
        });
      }

      root.querySelectorAll('[data-compare-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setPos(Number(btn.getAttribute('data-compare-preset')));
        });
      });

      // Keep dual <video> layers frame-locked when mounted
      if (videos.length === 2) {
        const [vA, vB] = videos;
        vA.addEventListener('timeupdate', () => {
          if (Math.abs(vA.currentTime - vB.currentTime) > 0.08) {
            try { vB.currentTime = vA.currentTime; } catch {}
          }
        });
      }

      setPos(pos);
    });
  }

  /* ------------------------------------------------------------------------
   * 2. Multi-View Benchmark Switcher (TABLE / PARETO / BARS)
   * ------------------------------------------------------------------------ */
  function initBenchmarks() {
    document.querySelectorAll('[data-benchmark]').forEach((panel) => {
      const dataScript = panel.querySelector('script[type="application/json"]');
      if (!dataScript) return;
      let spec;
      try {
        spec = JSON.parse(dataScript.textContent || '{}');
      } catch {
        return;
      }

      const rows = Array.isArray(spec.rows) ? spec.rows : [];
      const columns = Array.isArray(spec.columns) ? spec.columns : [];
      const primaryKey = spec.primaryMetric || columns[1]?.key;
      const xKey = spec.paretoX || 'latency';
      const xLabel = spec.paretoXLabel || 'Latency / Cost (lower is better)';
      const yLabel = spec.paretoYLabel || 'Score (%)';
      const xLowerBetter = spec.paretoXLowerBetter !== false;

      let sortKey = primaryKey;
      let sortDir = 'desc';
      let activeCategory = 'all';
      let activeView = 'table';

      const tableHost = panel.querySelector('[data-bench-view="table"]');
      const paretoHost = panel.querySelector('[data-bench-view="pareto"]');
      const barsHost = panel.querySelector('[data-bench-view="bars"]');

      const getFiltered = () => {
        const base = activeCategory === 'all'
          ? rows
          : rows.filter((r) => (r.category || '').toLowerCase() === activeCategory);
        return [...base].sort((a, b) => {
          const av = a[sortKey];
          const bv = b[sortKey];
          if (typeof av === 'number' && typeof bv === 'number') {
            return sortDir === 'asc' ? av - bv : bv - av;
          }
          return sortDir === 'asc'
            ? String(av ?? '').localeCompare(String(bv ?? ''))
            : String(bv ?? '').localeCompare(String(av ?? ''));
        });
      };

      const renderTable = () => {
        if (!tableHost) return;
        const list = getFiltered();
        const maxPrimary = Math.max(100, ...rows.map((r) => Number(r[primaryKey] || 0)));

        const thead = columns.map((col) => {
          const isSorted = sortKey === col.key;
          const arrow = isSorted ? (sortDir === 'desc' ? ' ↓' : ' ↑') : '';
          return `<th class="${col.numeric ? 'is-num' : ''} ${isSorted ? 'is-sorted' : ''}" data-sort-key="${col.key}" scope="col">${col.label}${arrow}</th>`;
        }).join('');

        const tbody = list.map((r) => {
          const tds = columns.map((col) => {
            const val = r[col.key];
            if (col.key === 'model') {
              const badge = r.ours ? '<span class="bench-model-tag">OURS</span>' : '';
              return `<td>${escapeHtml(val)}${badge}</td>`;
            }
            if (col.ciKey && typeof val === 'number') {
              const ci = Number(r[col.ciKey] || 0);
              const pct = Math.max(2, Math.min(100, (val / maxPrimary) * 100));
              const lo = Math.max(0, ((val - ci) / maxPrimary) * 100);
              const hi = Math.min(100, ((val + ci) / maxPrimary) * 100);
              const w = Math.max(1.5, hi - lo);
              return `<td class="is-num"><div class="ci-cell"><div class="ci-track"><div class="ci-fill" style="width:${pct.toFixed(1)}%"></div><div class="ci-whisker" style="left:${lo.toFixed(1)}%;width:${w.toFixed(1)}%"></div></div><span class="ci-val">${val.toFixed(1)}<span class="ci-err"> ±${ci.toFixed(1)}</span></span></div></td>`;
            }
            if (col.numeric && typeof val === 'number') {
              const unit = col.unit || '';
              return `<td class="is-num">${val.toFixed(col.decimals ?? 1)}${unit}</td>`;
            }
            return `<td>${escapeHtml(val ?? '—')}</td>`;
          }).join('');
          return `<tr class="${r.ours ? 'is-ours' : ''}">${tds}</tr>`;
        }).join('');

        tableHost.innerHTML = `<div class="bench-table-wrap"><table class="bench-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`;
        tableHost.querySelectorAll('th[data-sort-key]').forEach((th) => {
          th.addEventListener('click', () => {
            const k = th.getAttribute('data-sort-key');
            const col = columns.find((c) => c.key === k);
            if (sortKey === k) {
              sortDir = sortDir === 'desc' ? 'asc' : 'desc';
            } else {
              sortKey = k;
              sortDir = col?.lowerBetter ? 'asc' : 'desc';
            }
            renderTable();
          });
        });
      };

      const renderPareto = () => {
        if (!paretoHost) return;
        const list = getFiltered().filter((r) => typeof r[xKey] === 'number' && typeof r[primaryKey] === 'number');
        if (!list.length) return;

        const W = 760, H = 330;
        const pad = { top: 24, right: 32, bottom: 48, left: 62 };
        const innerW = W - pad.left - pad.right;
        const innerH = H - pad.top - pad.bottom;

        const xs = list.map((r) => r[xKey]);
        const ys = list.map((r) => r[primaryKey]);
        const minX = Math.min(...xs) * 0.85;
        const maxX = Math.max(...xs) * 1.1;
        const minY = Math.max(0, Math.floor((Math.min(...ys) - 6) / 5) * 5);
        const maxY = Math.min(100, Math.ceil((Math.max(...ys) + 4) / 5) * 5);

        const sx = (v) => pad.left + ((v - minX) / Math.max(1e-6, maxX - minX)) * innerW;
        const sy = (v) => pad.top + innerH - ((v - minY) / Math.max(1e-6, maxY - minY)) * innerH;

        // Compute non-dominated Pareto frontier
        const sortedX = [...list].sort((a, b) => (xLowerBetter ? a[xKey] - b[xKey] : b[xKey] - a[xKey]));
        const frontier = [];
        let bestY = -Infinity;
        for (const pt of sortedX) {
          if (pt[primaryKey] > bestY) {
            frontier.push(pt);
            bestY = pt[primaryKey];
          }
        }
        const frontierPath = frontier.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt[xKey]).toFixed(1)},${sy(pt[primaryKey]).toFixed(1)}`).join(' ');

        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minY + t * (maxY - minY));
        const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minX + t * (maxX - minX));

        const gridLines = yTicks.map((yv) => {
          const y = sy(yv).toFixed(1);
          return `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--page-border)" stroke-width="1" stroke-dasharray="3 3" />
                  <text x="${pad.left - 10}" y="${Number(y) + 4}" text-anchor="end" font-family="var(--font-mono)" font-size="11" fill="var(--page-ink-muted)">${yv.toFixed(0)}</text>`;
        }).join('');

        const xTickMarks = xTicks.map((xv) => {
          const x = sx(xv).toFixed(1);
          return `<line x1="${x}" y1="${H - pad.bottom}" x2="${x}" y2="${H - pad.bottom + 5}" stroke="var(--page-border-strong)" stroke-width="1" />
                  <text x="${x}" y="${H - pad.bottom + 20}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--page-ink-muted)">${xv.toFixed(1)}</text>`;
        }).join('');

        const dots = list.map((pt, idx) => {
          const cx = sx(pt[xKey]).toFixed(1);
          const cy = sy(pt[primaryKey]).toFixed(1);
          const fill = pt.ours ? 'var(--page-accent)' : 'var(--page-ink-muted)';
          const r = pt.ours ? 7 : 5.2;
          const labelOffset = Number(cx) > W - 150 ? -10 : 10;
          const anchor = labelOffset < 0 ? 'end' : 'start';
          return `<g class="pareto-point" data-pt-idx="${idx}" style="cursor:pointer;">
            ${pt.ours ? `<circle cx="${cx}" cy="${cy}" r="13" fill="var(--page-accent)" fill-opacity="0.16" />` : ''}
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="var(--page-surface-hi)" stroke-width="1.5" />
            <text x="${Number(cx) + labelOffset}" y="${Number(cy) + 4}" text-anchor="${anchor}" font-family="var(--font-sans)" font-size="11.5" font-weight="${pt.ours ? '700' : '500'}" fill="${pt.ours ? 'var(--page-ink)' : 'var(--page-ink-muted)'}">${escapeHtml(pt.short || pt.model)}</text>
          </g>`;
        }).join('');

        paretoHost.innerHTML = `<div class="bench-chart-pad">
          <svg class="pareto-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pareto frontier comparison">
            ${gridLines}
            <line x1="${pad.left}" y1="${H - pad.bottom}" x2="${W - pad.right}" y2="${H - pad.bottom}" stroke="var(--page-border-strong)" stroke-width="1.2" />
            <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${H - pad.bottom}" stroke="var(--page-border-strong)" stroke-width="1.2" />
            ${xTickMarks}
            <text x="${pad.left + innerW / 2}" y="${H - 8}" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" fill="var(--page-ink-muted)">${escapeHtml(xLabel)}</text>
            <text x="16" y="${pad.top + innerH / 2}" text-anchor="middle" transform="rotate(-90 16 ${pad.top + innerH / 2})" font-family="var(--font-mono)" font-size="11.5" fill="var(--page-ink-muted)">${escapeHtml(yLabel)}</text>
            ${frontier.length >= 2 ? `<path d="${frontierPath}" fill="none" stroke="var(--page-accent)" stroke-width="1.8" stroke-dasharray="5 4" />` : ''}
            ${dots}
          </svg>
          <div class="pareto-tooltip" hidden></div>
        </div>`;

        const tip = paretoHost.querySelector('.pareto-tooltip');
        const padEl = paretoHost.querySelector('.bench-chart-pad');
        paretoHost.querySelectorAll('.pareto-point').forEach((g) => {
          const idx = Number(g.getAttribute('data-pt-idx'));
          const pt = list[idx];
          g.addEventListener('pointerenter', (e) => {
            if (!tip || !padEl) return;
            const rect = padEl.getBoundingClientRect();
            tip.innerHTML = `<strong>${escapeHtml(pt.model)}</strong><br>${escapeHtml(yLabel)}: ${pt[primaryKey]}%<br>${escapeHtml(xLabel)}: ${pt[xKey]}`;
            tip.hidden = false;
            const left = Math.min(rect.width - 180, Math.max(8, e.clientX - rect.left + 12));
            const top = Math.max(8, e.clientY - rect.top - 52);
            tip.style.left = `${left}px`;
            tip.style.top = `${top}px`;
          });
          g.addEventListener('pointerleave', () => { if (tip) tip.hidden = true; });
        });
      };

      const renderBars = () => {
        if (!barsHost) return;
        const list = getFiltered();
        const maxVal = Math.max(100, ...rows.map((r) => Number(r[primaryKey] || 0)));
        const html = list.map((r) => {
          const v = Number(r[primaryKey] || 0);
          const w = Math.max(3, (v / maxVal) * 100);
          const ci = r.ci ? ` ±${r.ci}` : '';
          return `<div class="bar-row ${r.ours ? 'is-ours' : ''}">
            <div class="bar-name">${escapeHtml(r.model)}${r.ours ? ' <span class="bench-model-tag">OURS</span>' : ''}</div>
            <div class="bar-track"><div class="bar-fill" style="width:${w.toFixed(1)}%"></div></div>
            <div class="bar-score">${v.toFixed(1)}%<span class="ci-err">${ci}</span></div>
          </div>`;
        }).join('');
        barsHost.innerHTML = `<div class="bench-chart-pad"><div class="bars-list">${html}</div></div>`;
      };

      const syncViews = () => {
        if (tableHost) tableHost.hidden = activeView !== 'table';
        if (paretoHost) paretoHost.hidden = activeView !== 'pareto';
        if (barsHost) barsHost.hidden = activeView !== 'bars';
        if (activeView === 'table') renderTable();
        if (activeView === 'pareto') renderPareto();
        if (activeView === 'bars') renderBars();
      };

      panel.querySelectorAll('[data-view-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeView = btn.getAttribute('data-view-btn');
          panel.querySelectorAll('[data-view-btn]').forEach((b) => {
            b.setAttribute('aria-selected', String(b === btn));
          });
          syncViews();
        });
      });

      panel.querySelectorAll('[data-cat-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = (btn.getAttribute('data-cat-btn') || 'all').toLowerCase();
          panel.querySelectorAll('[data-cat-btn]').forEach((b) => {
            b.setAttribute('aria-selected', String(b === btn));
          });
          syncViews();
        });
      });

      syncViews();
    });
  }

  /* ------------------------------------------------------------------------
   * 3. Scenario / Prompt Selector Tabs + Lazy Video Observer
   * ------------------------------------------------------------------------ */
  function initScenarioGroups() {
    document.querySelectorAll('[data-scenario-group]').forEach((group) => {
      const tabs = Array.from(group.querySelectorAll('[data-scenario-tab]'));
      const panels = Array.from(group.querySelectorAll('[data-scenario-panel]'));
      if (!tabs.length) return;

      const activate = (id) => {
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t.getAttribute('data-scenario-tab') === id)));
        panels.forEach((p) => {
          const match = p.getAttribute('data-scenario-panel') === id;
          p.hidden = !match;
          p.querySelectorAll('video').forEach((v) => {
            if (match) v.play?.().catch(() => {});
            else v.pause?.();
          });
        });
      };

      tabs.forEach((tab) => {
        tab.addEventListener('click', () => activate(tab.getAttribute('data-scenario-tab')));
      });
    });

    // Global lazy IntersectionObserver for any offscreen <video data-lazy-video>
    const lazyVideos = Array.from(document.querySelectorAll('video[data-lazy-video], video[preload="none"]'));
    if (lazyVideos.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const v = entry.target;
          if (entry.isIntersecting) {
            if (v.dataset.src && !v.src) {
              v.src = v.dataset.src;
              v.load();
            }
            v.play?.().catch(() => {});
          } else {
            v.pause?.();
          }
        }
      }, { threshold: 0.25 });
      lazyVideos.forEach((v) => io.observe(v));
    }
  }

  /* ------------------------------------------------------------------------
   * 4. Collapsible Drawer Group Controls
   * ------------------------------------------------------------------------ */
  function initDrawerGroups() {
    document.querySelectorAll('[data-drawer-group]').forEach((group) => {
      const drawers = Array.from(group.querySelectorAll('details.trace-drawer'));
      group.querySelector('[data-expand-all]')?.addEventListener('click', () => {
        drawers.forEach((d) => { d.open = true; });
      });
      group.querySelector('[data-collapse-all]')?.addEventListener('click', () => {
        drawers.forEach((d) => { d.open = false; });
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 5. Sticky Left TOC Active-Section Scroll-Spy
   * ------------------------------------------------------------------------ */
  function initTocScrollSpy() {
    const toc = document.querySelector('[data-toc]');
    if (!toc) return;
    const links = Array.from(toc.querySelectorAll('a[href^="#"]'));
    const targets = links
      .map((a) => ({ a, el: document.querySelector(a.getAttribute('href')) }))
      .filter((x) => x.el);
    if (!targets.length) return;

    const setActive = (id) => {
      for (const { a, el } of targets) {
        a.classList.toggle('is-active', el.id === id);
      }
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActive(visible[0].target.id);
      }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
      targets.forEach(({ el }) => io.observe(el));
    }
    setActive(targets[0].el.id);
  }

  /* ------------------------------------------------------------------------
   * 6. One-Click BibTeX / CLI Copy with Offline Fallback
   * ------------------------------------------------------------------------ */
  function copyTextRobust(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy-target], [data-copy-text]').forEach((btn) => {
      const origLabel = btn.textContent.trim();
      btn.addEventListener('click', () => {
        let text = btn.getAttribute('data-copy-text');
        if (!text) {
          const sel = btn.getAttribute('data-copy-target');
          const el = sel ? document.querySelector(sel) : null;
          text = el ? el.textContent.trim() : '';
        }
        if (!text) return;
        copyTextRobust(text).then(() => {
          btn.textContent = 'Copied ✓';
          btn.classList.add('is-copied');
          setTimeout(() => {
            btn.textContent = origLabel;
            btn.classList.remove('is-copied');
          }, 1500);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 7. Theme Toggle (Syncs --page-* & --diag-* Polarity) + Figure Lightbox
   * ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const html = document.documentElement;
    const defaultTheme = html.getAttribute('data-default-theme') || html.getAttribute('data-theme') || 'editorial-parchment';
    const altTheme = html.getAttribute('data-alt-theme') || (defaultTheme === 'obsidian-systems-dark' ? 'academic-crisp' : 'obsidian-systems-dark');

    const syncButtons = () => {
      const cur = html.getAttribute('data-theme') || defaultTheme;
      const isDark = cur === 'obsidian-systems-dark' || cur === 'obsidian';
      const polarity = isDark ? 'dark' : 'light';
      html.setAttribute('data-theme-polarity', polarity);
      document.querySelectorAll('[data-diagram-root]').forEach((el) => {
        el.setAttribute('data-theme', cur);
        el.setAttribute('data-theme-polarity', polarity);
      });
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(isDark));
        btn.textContent = isDark ? '☀ Light' : '☾ Obsidian';
      });
    };

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = html.getAttribute('data-theme') || defaultTheme;
        const next = cur === defaultTheme ? altTheme : defaultTheme;
        html.setAttribute('data-theme', next);
        syncButtons();
      });
    });
    syncButtons();
  }

  function initFigureLightbox() {
    let dialog = document.querySelector('dialog.figure-lightbox');
    const ensureDialog = () => {
      if (dialog) return dialog;
      dialog = document.createElement('dialog');
      dialog.className = 'figure-lightbox';
      dialog.innerHTML = `<div class="lightbox-head"><span data-lb-title>Figure Inspector</span><button type="button" class="lightbox-close">Close ×</button></div><div class="lightbox-body"></div>`;
      dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
      document.body.appendChild(dialog);
      return dialog;
    };

    document.querySelectorAll('.figure-zoom-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stage = btn.closest('.figure-stage');
        const svgOrImg = stage?.querySelector('.figure-viewport svg, .figure-viewport img');
        if (!svgOrImg) return;
        const d = ensureDialog();
        const cap = stage.querySelector('.figure-caption')?.textContent?.trim()?.slice(0, 96) || 'Full-Resolution Figure';
        d.querySelector('[data-lb-title]').textContent = cap;
        const body = d.querySelector('.lightbox-body');
        body.innerHTML = '';
        body.appendChild(svgOrImg.cloneNode(true));
        d.showModal();
      });
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function boot() {
    initThemeToggle();
    initCompareSliders();
    initBenchmarks();
    initScenarioGroups();
    initDrawerGroups();
    initTocScrollSpy();
    initCopyButtons();
    initFigureLightbox();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
