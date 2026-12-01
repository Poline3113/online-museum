const data = window.MUSEUM_DATA;

let activeModel = 0;
let activeHotspot = 0;
let compareA = data.models[0].id;
let compareB = data.models[data.models.length - 1].id;
let selectedCategory = 'Все';
let searchText = '';

let quizStep = 0;
let quizScore = 0;
let quizAnswered = false;
let quizChoice = -1;
let quizDone = false;

function renderTimeline() {
  const el = document.getElementById('timeline');
  el.innerHTML = data.models
    .map((model, i) => {
      const active = i === activeModel ? 'is-active' : '';
      return `
        <button type="button" class="timeline-item ${active}" data-index="${i}">
          <span class="timeline-year">${model.year}</span>
          <span class="timeline-name">${model.shortName}</span>
          <span class="timeline-cal">${model.caliber.split(' ')[0]}</span>
        </button>
      `;
    })
    .join('');

  el.querySelectorAll('.timeline-item').forEach((btn) => {
    btn.onclick = () => {
      activeModel = Number(btn.dataset.index);
      activeHotspot = 0;
      renderTimeline();
      renderExhibit();
    };
  });
}

function renderHotspotInfo(model) {
  const hs = model.hotspots[activeHotspot];
  return `
    <div>
      <div class="hotspot-label">Точка ${activeHotspot + 1} - ${hs.part}</div>
      <h4 class="hotspot-term">${hs.term}</h4>
      <p class="hotspot-desc">${hs.desc}</p>
    </div>
    <div class="hotspot-safety">
      <strong>Безопасность</strong>
      ${hs.safety}
    </div>
  `;
}

function renderExhibit() {
  const el = document.getElementById('exhibit');
  const model = data.models[activeModel];
  const prev = data.models[activeModel - 1];
  const next = data.models[activeModel + 1];

  const pins = model.hotspots
    .map((hs, i) => {
      const active = i === activeHotspot ? 'is-active' : '';
      return `
        <button
          type="button"
          class="hotspot-btn ${active}"
          style="left: ${hs.x}%; top: ${hs.y}%;"
          data-hs="${i}"
          title="${hs.part}"
        >${i + 1}</button>
      `;
    })
    .join('');

  const pills = model.hotspots
    .map((hs, i) => {
      const active = i === activeHotspot ? 'is-active' : '';
      return `<button type="button" class="hotspot-pill ${active}" data-hs="${i}">${i + 1}. ${hs.part}</button>`;
    })
    .join('');

  const diffTitle = activeModel === 0 ? 'Основные особенности' : 'Главные отличия от предыдущих моделей';

  el.innerHTML = `
    <div class="exhibit-top">
      <div>
        <span class="exhibit-badge">${model.year} - ${model.era}</span>
        <h3 class="exhibit-title">${model.fullName}</h3>
        <p class="exhibit-summary">${model.summary}</p>
      </div>
      <div class="exhibit-index">${activeModel + 1} из ${data.models.length}</div>
    </div>

    <div class="schematic-wrap">
      <div class="photo-frame">
        <div class="schematic-canvas">
          <img src="${model.image}" alt="${model.fullName}" class="exhibit-photo">
          ${pins}
        </div>
        <div class="photo-credit">
          <span>Фото: ${model.photoCredit}</span>
          <a href="${model.photoSourceUrl}" target="_blank" rel="noopener">Исходный файл</a>
        </div>
      </div>
      <div class="hotspot-inspector" id="hotspot-inspector">
        ${renderHotspotInfo(model)}
      </div>
      <div class="hotspot-hint">
        <span>Детали на фото:</span>
        ${pills}
      </div>
    </div>

    <div class="specs-strip">
      <div class="spec-cell">
        <span class="spec-label">Год</span>
        <span class="spec-value">${model.year}</span>
      </div>
      <div class="spec-cell">
        <span class="spec-label">Калибр</span>
        <span class="spec-value">${model.caliber}</span>
      </div>
      <div class="spec-cell">
        <span class="spec-label">Вес</span>
        <span class="spec-value">${model.weight}</span>
      </div>
      <div class="spec-cell">
        <span class="spec-label">Длина</span>
        <span class="spec-value">${model.length}</span>
      </div>
      <div class="spec-cell">
        <span class="spec-label">Ствол</span>
        <span class="spec-value">${model.barrelLength}</span>
      </div>
      <div class="spec-cell">
        <span class="spec-label">Прицел</span>
        <span class="spec-value">${model.sightRange}</span>
      </div>
    </div>

    <div class="exhibit-body">
      <div>
        <div class="info-block">
          <h3>История</h3>
          <p>${model.history}</p>
        </div>
        <div class="info-block">
          <h3>${diffTitle}</h3>
          <ul class="clean-list">
            ${model.keyDifferences.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div>
        <div class="info-block safety-card">
          <h3>Безопасное обращение</h3>
          <ul class="clean-list">
            ${model.safetyNotes.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>

        <div class="info-block">
          <h3>Ссылки</h3>
          <ul class="links-list">
            ${model.links
              .map((link) => `<li><a href="${link.url}" target="_blank" rel="noopener">${link.label}</a></li>`)
              .join('')}
          </ul>
        </div>
      </div>
    </div>

    <div class="exhibit-footer">
      <button type="button" class="btn btn-ghost" id="btn-prev-model" ${prev ? '' : 'disabled'}>
        ${prev ? 'Назад: ' + prev.shortName : 'Начало списка'}
      </button>
      <button type="button" class="btn btn-ghost" id="btn-next-model" ${next ? '' : 'disabled'}>
        ${next ? 'Дальше: ' + next.shortName : 'Конец списка'}
      </button>
    </div>
  `;

  el.querySelectorAll('[data-hs]').forEach((btn) => {
    btn.onclick = () => {
      activeHotspot = Number(btn.dataset.hs);
      el.querySelectorAll('[data-hs]').forEach((item) => {
        item.classList.toggle('is-active', Number(item.dataset.hs) === activeHotspot);
      });
      document.getElementById('hotspot-inspector').innerHTML = renderHotspotInfo(model);
    };
  });

  if (prev) {
    document.getElementById('btn-prev-model').onclick = () => {
      activeModel -= 1;
      activeHotspot = 0;
      renderTimeline();
      renderExhibit();
    };
  }

  if (next) {
    document.getElementById('btn-next-model').onclick = () => {
      activeModel += 1;
      activeHotspot = 0;
      renderTimeline();
      renderExhibit();
    };
  }
}

function initCompare() {
  const selectA = document.getElementById('compare-a');
  const selectB = document.getElementById('compare-b');
  const options = data.models
    .map((m) => `<option value="${m.id}">${m.year} - ${m.shortName} (${m.caliber})</option>`)
    .join('');

  selectA.innerHTML = options;
  selectB.innerHTML = options;
  selectA.value = compareA;
  selectB.value = compareB;

  selectA.onchange = () => {
    compareA = selectA.value;
    renderCompare();
  };

  selectB.onchange = () => {
    compareB = selectB.value;
    renderCompare();
  };

  renderCompare();
}

function renderCompare() {
  const stage = document.getElementById('compare-stage');
  const a = data.models.find((m) => m.id === compareA);
  const b = data.models.find((m) => m.id === compareB);

  const rows = [
    ['Год и поколение', `${a.year} (${a.era})`, `${b.year} (${b.era})`],
    ['Калибр', a.caliber, b.caliber],
    ['Вес', a.weight, b.weight],
    ['Длина', a.length, b.length],
    ['Длина ствола', a.barrelLength, b.barrelLength],
    ['Магазин', a.magazine, b.magazine],
    ['Прицел', a.sightRange, b.sightRange],
    ['Главное отличие', a.keyDifferences[0], b.keyDifferences[0]],
    ['Безопасность', a.safetyNotes[0], b.safetyNotes[0]]
  ];

  stage.innerHTML = `
    <div class="compare-previews">
      <div class="compare-preview-col">
        <h3>${a.shortName} (${a.year})</h3>
        <div class="compare-photo-box">
          <img src="${a.image}" alt="${a.fullName}" class="compare-photo">
        </div>
      </div>
      <div class="compare-preview-col">
        <h3>${b.shortName} (${b.year})</h3>
        <div class="compare-photo-box">
          <img src="${b.image}" alt="${b.fullName}" class="compare-photo">
        </div>
      </div>
    </div>

    <table class="compare-table">
      <tbody>
        ${rows
          .map(([label, valA, valB]) => {
            const diffClass = valA !== valB ? 'compare-diff' : '';
            return `
              <tr class="${diffClass}">
                <th>${label}</th>
                <td>${valA}</td>
                <td>${valB}</td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `;
}

function initSafetyAndGlossary() {
  document.getElementById('safety-rules').innerHTML = data.safetyRules
    .map(
      (rule) => `
      <div class="rule-card">
        <span class="rule-num">${rule.number}</span>
        <h3>${rule.title}</h3>
        <p>${rule.text}</p>
      </div>`
    )
    .join('');

  document.getElementById('unload-protocol').innerHTML = data.unloadProtocol
    .map((step) => `<li>${step}</li>`)
    .join('');

  const categories = ['Все', ...new Set(data.glossary.map((item) => item.category))];
  const catEl = document.getElementById('glossary-categories');

  function drawCategories() {
    catEl.innerHTML = categories
      .map((cat) => {
        const active = cat === selectedCategory ? 'is-active' : '';
        return `<button type="button" class="chip ${active}" data-cat="${cat}">${cat}</button>`;
      })
      .join('');

    catEl.querySelectorAll('.chip').forEach((btn) => {
      btn.onclick = () => {
        selectedCategory = btn.dataset.cat;
        drawCategories();
        drawGlossary();
      };
    });
  }

  function drawGlossary() {
    const query = searchText.trim().toLowerCase();
    const items = data.glossary.filter((item) => {
      const okCat = selectedCategory === 'Все' || item.category === selectedCategory;
      const okText =
        !query ||
        item.term.toLowerCase().includes(query) ||
        item.definition.toLowerCase().includes(query);
      return okCat && okText;
    });

    const listEl = document.getElementById('glossary-list');
    if (items.length === 0) {
      listEl.innerHTML = '<p style="color: var(--text-muted); font-size: 14px;">Ничего не найдено.</p>';
      return;
    }

    listEl.innerHTML = items
      .map(
        (item) => `
        <div class="term-card">
          <div class="term-top">
            <strong>${item.term}</strong>
            <span class="term-cat">${item.category}</span>
          </div>
          <p>${item.definition}</p>
        </div>`
      )
      .join('');
  }

  document.getElementById('glossary-search').oninput = (e) => {
    searchText = e.target.value;
    drawGlossary();
  };

  drawCategories();
  drawGlossary();
}

function renderQuiz() {
  const el = document.getElementById('quiz-container');
  const total = data.quiz.length;

  if (quizDone) {
    let text = 'Отлично, все основные моменты усвоены.';
    if (quizScore < 4) {
      text = 'Есть ошибки - можно еще раз пролистать модели и правила выше.';
    } else if (quizScore < total) {
      text = 'Хороший результат, почти все верно.';
    }

    el.innerHTML = `
      <div class="quiz-progress">Результат</div>
      <h3 class="quiz-question">Правильных ответов: ${quizScore} из ${total}</h3>
      <p style="color: var(--text-muted); margin-top: 0;">${text}</p>
      <div class="quiz-actions" style="justify-content: flex-start;">
        <button type="button" class="btn btn-primary" id="quiz-restart">Пройти заново</button>
      </div>
    `;

    document.getElementById('quiz-restart').onclick = () => {
      quizStep = 0;
      quizScore = 0;
      quizAnswered = false;
      quizChoice = -1;
      quizDone = false;
      renderQuiz();
    };
    return;
  }

  const q = data.quiz[quizStep];

  el.innerHTML = `
    <div class="quiz-progress">Вопрос ${quizStep + 1} из ${total}</div>
    <h3 class="quiz-question">${q.question}</h3>
    <div class="quiz-options">
      ${q.options
        .map((opt, i) => {
          let cls = '';
          if (quizAnswered) {
            if (i === q.correct) cls = 'is-correct';
            else if (i === quizChoice) cls = 'is-wrong';
          }
          return `
            <button type="button" class="quiz-option ${cls}" data-opt="${i}" ${quizAnswered ? 'disabled' : ''}>
              ${opt}
            </button>
          `;
        })
        .join('')}
    </div>
    ${
      quizAnswered
        ? `
      <div class="quiz-feedback">
        <strong>${quizChoice === q.correct ? 'Верно.' : 'Неверно.'}</strong>
        ${q.explanation}
      </div>
      <div class="quiz-actions">
        <button type="button" class="btn btn-primary" id="quiz-next">
          ${quizStep === total - 1 ? 'Показать итог' : 'Дальше'}
        </button>
      </div>`
        : ''
    }
  `;

  el.querySelectorAll('.quiz-option').forEach((btn) => {
    btn.onclick = () => {
      if (quizAnswered) return;
      quizChoice = Number(btn.dataset.opt);
      quizAnswered = true;
      if (quizChoice === q.correct) quizScore += 1;
      renderQuiz();
    };
  });

  const nextBtn = document.getElementById('quiz-next');
  if (nextBtn) {
    nextBtn.onclick = () => {
      if (quizStep === total - 1) {
        quizDone = true;
      } else {
        quizStep += 1;
        quizAnswered = false;
        quizChoice = -1;
      }
      renderQuiz();
    };
  }
}

function renderSources() {
  document.getElementById('sources-list').innerHTML = data.sources
    .map(
      (src) => `
      <div class="source-item">
        <span class="source-type">${src.type}</span>
        <h3>
          ${
            src.url
              ? `<a href="${src.url}" target="_blank" rel="noopener">${src.title}</a>`
              : src.title
          }
        </h3>
        <p>${src.note}</p>
      </div>`
    )
    .join('');

  document.getElementById('draft-note').textContent = data.meta.draftNotice;
}

renderTimeline();
renderExhibit();
initCompare();
initSafetyAndGlossary();
renderQuiz();
renderSources();
