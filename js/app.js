/* Masar UI: rendering, forms, storage and import/export. Logic lives in core.js. */
(() => {
  'use strict';
  const {
    STORAGE_KEY: KEY,
    roles,
    cities,
    sectors,
    sources,
    statuses,
    weights,
    skillLabels,
    escapeHtml,
    todayISO,
    parseDay,
    diffDays,
    score,
    cRank,
    priority,
    excluded,
    exclusionReason,
    isApplied,
    isClosed,
    sanitizeJob,
    randomId,
    mergeJobs,
    parseBackup,
    buildCsv,
  } = window.MasarCore;
  const $ = (id) => document.getElementById(id);
  const I18N = window.MasarI18n;
  const t = (str) => I18N.t(str);
  const VIEWS = ['dashboard', 'jobs', 'excluded'];
  const dateShow = (s) =>
    s
      ? new Intl.DateTimeFormat(I18N.lang === 'en' ? 'en-GB' : 'ar-SA-u-ca-gregory', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }).format(parseDay(s))
      : 'غير محدد';
  const n = (x) => new Intl.NumberFormat(I18N.lang === 'en' ? 'en-US' : 'ar-SA').format(x);
  let jobs = [];
  let selected = new Set();
  let activeView = 'dashboard';
  let toastTimeout;
  function toast(msg, isError = false) {
    const el = $('toast');
    el.textContent = msg;
    el.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 4200);
  }
  function load() {
    try {
      let str = localStorage.getItem(KEY);
      if (!str) return [];
      let val = JSON.parse(str);
      return Array.isArray(val) ? val.filter((x) => x && typeof x === 'object').map(sanitizeJob) : [];
    } catch (e) {
      $('storageAlert').classList.remove('hidden');
      return [];
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(jobs));
      $('storageAlert').classList.add('hidden');
      return true;
    } catch (e) {
      $('storageAlert').classList.remove('hidden');
      toast('تعذر حفظ السجل في المتصفح. صدّر نسخة احتياطية الآن.', true);
      return false;
    }
  }
  function fillOptions(el, arr, any = false) {
    el.innerHTML =
      (any ? '<option value="">الكل</option>' : '') +
      arr.map((x) => '<option value="' + escapeHtml(x) + '">' + escapeHtml(x) + '</option>').join('');
  }
  function init() {
    jobs = load();
    fillOptions($('city'), cities);
    fillOptions($('sector'), sectors);
    fillOptions($('source'), sources);
    fillOptions($('status'), statuses);
    fillOptions($('filterTitle'), roles, true);
    fillOptions($('filterSector'), sectors, true);
    fillOptions($('filterSource'), sources, true);
    fillOptions($('filterStatus'), statuses, true);
    fillOptions($('filterCity'), cities.slice(0, -1), true);
    $('jobRoles').innerHTML = roles.map((x) => '<option value="' + escapeHtml(x) + '"></option>').join('');
    $('matchInputs').innerHTML = Object.entries(weights)
      .map(
        ([k, w]) =>
          `<div class="match-row"><label for="match_${k}">${skillLabels[k]} <span><b id="match_label_${k}">0</b> / 5</span></label><input type="range" id="match_${k}" data-match="${k}" min="0" max="5" step="1" value="0"><div class="tiny muted">وزن ${w}%</div></div>`,
      )
      .join('');
    renderTodayLabel();
    document
      .querySelectorAll('.navbtn[data-view]')
      .forEach((b) => b.addEventListener('click', () => setView(b.dataset.view, true)));
    document
      .querySelectorAll('[data-switch]')
      .forEach((b) => b.addEventListener('click', () => setView(b.dataset.switch, true)));
    $('addBtn').addEventListener('click', () => openForm());
    $('navCompare').addEventListener('click', () => openCompare());
    $('compareBtn').addEventListener('click', () => openCompare());
    $('jobForm').addEventListener('submit', onSubmit);
    [
      'search',
      'filterTitle',
      'filterSector',
      'filterSource',
      'filterStatus',
      'filterCity',
      'filterDeadline',
      'sortBy',
    ].forEach((id) => $(id).addEventListener(id === 'search' ? 'input' : 'change', renderTable));
    $('clearFilters').addEventListener('click', () => {
      ['search', 'filterTitle', 'filterSector', 'filterSource', 'filterStatus', 'filterCity', 'filterDeadline'].forEach(
        (id) => ($(id).value = ''),
      );
      $('sortBy').value = 'priority';
      renderTable();
    });
    $('city').addEventListener('change', () => {
      const v = $('city').value === 'مدينة أخرى';
      $('otherCityWrap').classList.toggle('hidden', !v);
      $('otherCity').required = v;
      preview();
    });
    $('deadline').addEventListener('input', preview);
    $('domain').addEventListener('change', () => {
      $('excludeReason').required = $('domain').value === 'none';
      preview();
    });
    document.querySelectorAll('[data-match]').forEach((el) =>
      el.addEventListener('input', () => {
        $('match_label_' + el.dataset.match).textContent = el.value;
        preview();
      }),
    );
    $('exportJsonBtn').addEventListener('click', exportJson);
    $('exportCsvBtn').addEventListener('click', exportCSV);
    $('importBtn').addEventListener('click', () => $('importFile').click());
    $('importFile').addEventListener('change', importJson);
    document
      .querySelectorAll('[data-close]')
      .forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));
    document.querySelectorAll('.modal-backdrop').forEach((m) =>
      m.addEventListener('click', (e) => {
        if (e.target === m) closeModal(m.id);
      }),
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach((m) => closeModal(m.id));
      // "/" jumps to search, unless the user is already typing somewhere.
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)
      ) {
        if (document.querySelector('.modal-backdrop.open')) return;
        e.preventDefault();
        if (activeView !== 'jobs') setView('jobs', true);
        $('search').focus();
      }
    });
    $('clearDemoBtn').addEventListener('click', clearDemo);
    $('langBtn').addEventListener('click', () => I18N.toggle());
    document.addEventListener('masar:lang', () => {
      renderTodayLabel();
      renderAll();
      preview();
    });
    window.addEventListener('hashchange', () => setView(viewFromHash()));
    const initial = viewFromHash();
    if (initial !== 'dashboard') setView(initial);
    else renderAll();
    I18N.start();
  }
  const viewFromHash = () => {
    const v = location.hash.slice(1);
    return VIEWS.includes(v) ? v : 'dashboard';
  };
  function renderTodayLabel() {
    const en = I18N.lang === 'en';
    $('todayLabel').textContent =
      new Intl.DateTimeFormat(en ? 'en-GB' : 'ar-SA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date()) + (en ? ' • Saudi Arabia' : ' • السعودية');
  }
  function setView(view, fromUser = false) {
    if (!VIEWS.includes(view)) view = 'dashboard';
    activeView = view;
    // Keep the view in the URL so it can be bookmarked and the back button works.
    if (fromUser && location.hash.slice(1) !== view) history.pushState(null, '', '#' + view);
    ['dashboard', 'jobs', 'excluded'].forEach((v) => $(v + 'View').classList.toggle('hidden', v !== view));
    document
      .querySelectorAll('.navbtn[data-view]')
      .forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    const labels = {
      dashboard: ['لوحة متابعة الفرص الوظيفية', 'كل فرصتك في مكان واحد، بتقييم واضح وأولوية ذكية.'],
      jobs: ['الفرص الوظيفية', 'فرز ومتابعة ومقارنة الفرص المناسبة لك.'],
      excluded: ['الوظائف المستبعدة', 'سجل مستقل للوظائف غير المرتبطة بشكل واضح بالتخصص.'],
    };
    $('pageTitle').textContent = labels[view][0];
    $('pageDesc').textContent = labels[view][1];
    renderAll();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function renderAll() {
    selected = new Set([...selected].filter((id) => jobs.some((j) => j.id === id && !excluded(j))));
    const titleSelected = $('filterTitle').value;
    fillOptions($('filterTitle'), [...new Set([...roles, ...jobs.map((j) => j.title).filter(Boolean)])], true);
    $('filterTitle').value = titleSelected;
    renderStats();
    renderDashboard();
    renderTable();
    renderExcluded();
    updateDemoBar();
  }
  function renderStats() {
    const a = jobs.filter((j) => !excluded(j));
    $('kpiAll').textContent = n(a.length);
    $('kpiApplied').textContent = n(a.filter((j) => isApplied(j.status)).length);
    $('kpiUrgent').textContent = n(
      a.filter(
        (j) =>
          !isClosed(j.status) &&
          diffDays(j.deadline) !== null &&
          diffDays(j.deadline) >= 0 &&
          diffDays(j.deadline) <= 7,
      ).length,
    );
    $('kpiMatch').textContent = n(a.length ? Math.round(a.reduce((sum, j) => sum + score(j), 0) / a.length) : 0) + '%';
  }
  function renderDashboard() {
    const a = jobs.filter((j) => !excluded(j));
    const displayCities = cities.slice(0, 7);
    const max = Math.max(
      1,
      ...displayCities.map(
        (c) => a.filter((j) => j.city === c || (c === 'بقية المدن' && !cities.includes(j.city))).length,
      ),
    );
    $('cityBars').innerHTML = displayCities
      .map((c) => {
        const num = a.filter((j) => j.city === c || (c === 'بقية المدن' && !cities.includes(j.city))).length;
        return `<div class="bar-row"><span>${c}</span><div class="bar-track"><div class="bar-fill" style="width:${(num / max) * 100}%"></div></div><span class="bar-count">${n(num)}</span></div>`;
      })
      .join('');
    const groups = [
      ['لم أقدم', a.filter((j) => j.status === 'لم أقدم').length, '#8db2ff'],
      ['مهتم', a.filter((j) => j.status === 'مهتم').length, '#e9be6a'],
      ['تم التقديم وما بعده', a.filter((j) => isApplied(j.status)).length, '#59d3b8'],
      ['مرفوض / مغلق', a.filter((j) => ['مرفوض', 'مغلق'].includes(j.status)).length, '#fc9baa'],
    ];
    $('statusLegend').innerHTML = groups
      .map(
        ([label, num, color]) =>
          `<div class="status-item"><span><i class="status-dot" style="background:${color}"></i>${label}</span><b>${n(num)}</b></div>`,
      )
      .join('');
    let tops = a
      .filter((j) => !['مرفوض', 'مغلق'].includes(j.status))
      .sort((x, y) => priority(y) - priority(x))
      .slice(0, 5);
    $('topJobs').innerHTML = tops.length
      ? jobTable(tops, false)
      : `<div class="empty"><strong>لا توجد فرص مسجلة بعد</strong>ابدأ بإضافة أول فرصة من إعلان موثوق، وستظهر تلقائيًا هنا وفي المؤشرات.<div style="margin-top:13px"><button class="btn primary sm" type="button" id="emptyAdd">＋ إضافة أول فرصة</button> <button class="btn secondary sm" type="button" id="emptyDemo">جرّب ببيانات تجريبية</button></div></div>`;
    const btn = $('emptyAdd');
    if (btn) btn.addEventListener('click', () => openForm());
    const demoBtn = $('emptyDemo');
    if (demoBtn) demoBtn.addEventListener('click', loadDemo);
    renderTimeline(a);
    bindTableButtons($('topJobs'));
  }
  /** Search text: record fields plus their English labels, so both languages find the same rows. */
  const haystack = (j) => {
    const base = [j.company, j.title, j.requirements, j.notes, j.evidence, j.city, j.sector, j.source, j.status];
    return [...base, ...[j.city, j.sector, j.source, j.status].map((v) => I18N.dictionary[v] || '')]
      .join(' ')
      .toLowerCase();
  };
  function deadlineMatches(j, due) {
    if (!due) return true;
    const d = diffDays(j.deadline);
    if (due === 'none') return d === null;
    if (due === 'expired') return d !== null && d < 0;
    if (due === 'week') return d !== null && d >= 0 && d <= 7;
    return d === null || d >= 0; // open
  }
  function filteredJobs() {
    const q = $('search').value.trim().toLowerCase();
    const ftitle = $('filterTitle').value,
      sector = $('filterSector').value,
      source = $('filterSource').value,
      status = $('filterStatus').value,
      city = $('filterCity').value,
      due = $('filterDeadline').value;
    let arr = jobs
      .filter((j) => !excluded(j))
      .filter(
        (j) =>
          (!q || haystack(j).includes(q)) &&
          deadlineMatches(j, due) &&
          (!ftitle || j.title.toLowerCase().includes(ftitle.toLowerCase())) &&
          (!sector || j.sector === sector) &&
          (!source || j.source === source) &&
          (!status || j.status === status) &&
          (!city ||
            (city === 'بقية المدن' ? !cities.slice(0, 5).includes(j.city) && j.city !== 'عن بُعد' : j.city === city)),
      );
    const sort = $('sortBy').value;
    arr.sort((a, b) =>
      sort === 'match'
        ? score(b) - score(a)
        : sort === 'deadline'
          ? (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31')
          : sort === 'city'
            ? cRank(b.city) - cRank(a.city)
            : sort === 'found'
              ? b.foundDate.localeCompare(a.foundDate)
              : priority(b) - priority(a),
    );
    return arr;
  }
  function renderTable() {
    const a = filteredJobs();
    $('resultCount').textContent = n(a.length) + ' فرصة من أصل ' + n(jobs.filter((j) => !excluded(j)).length);
    $('selectedCount').textContent = n(selected.size) + ' محددة للمقارنة';
    $('compareBtn').disabled = selected.size < 2;
    $('jobsTable').innerHTML = a.length
      ? jobTable(a, true)
      : `<div class="empty"><strong>لا توجد نتائج مطابقة</strong>يمكنك تغيير الفلاتر أو تسجيل فرصة جديدة.</div>`;
    bindTableButtons($('jobsTable'));
  }
  function renderExcluded() {
    const a = jobs.filter(excluded).sort((x, y) => y.foundDate.localeCompare(x.foundDate));
    $('excludedTable').innerHTML = a.length
      ? jobTable(a, false, true)
      : `<div class="empty"><strong>لا توجد وظائف مستبعدة</strong>ستظهر هنا تلقائيًا الوظائف غير المرتبطة بوضوح بالمجالات المستهدفة مع سبب الاستبعاد.</div>`;
    bindTableButtons($('excludedTable'));
  }
  function deadlineTag(j) {
    const d = diffDays(j.deadline);
    if (d === null) return '<span class="small-text">غير محدد</span>';
    if (d < 0) return `<span class="badge expired">انتهى قبل ${n(-d)} يوم</span>`;
    if (d === 0) return `<span class="badge due">ينتهي اليوم</span>`;
    if (d <= 7) return `<span class="badge due">خلال ${n(d)} يوم</span>`;
    return `<span class="small-text">${dateShow(j.deadline)}</span>`;
  }
  function statusTag(j) {
    const cls = isApplied(j.status)
      ? j.status === 'مقابلة'
        ? 'interview'
        : 'applied'
      : ['مرفوض', 'مغلق'].includes(j.status)
        ? 'rejected'
        : '';
    return `<span class="badge ${cls}">${escapeHtml(j.status)}</span>`;
  }
  function buttons(j, isExcluded) {
    return `<div class="cell-actions"><button type="button" class="btn sm secondary" data-edit="${escapeHtml(j.id)}">تعديل</button>${j.url ? `<a class="btn sm" href="${escapeHtml(j.url)}" target="_blank" rel="noopener noreferrer">الرابط ↗</a>` : ''}<button type="button" class="btn sm danger" data-delete="${escapeHtml(j.id)}">حذف</button></div>`;
  }
  function jobTable(a, allowCompare, isExc = false) {
    let rows = a
      .map(
        (j) =>
          `<tr>${allowCompare ? `<td><input aria-label="تحديد ${escapeHtml(j.company)} للمقارنة" type="checkbox" class="check" data-check="${escapeHtml(j.id)}" ${selected.has(j.id) ? 'checked' : ''}></td>` : ''}<td><div class="agency">${escapeHtml(j.company)}</div><span class="job-title">${escapeHtml(j.title)}</span></td><td>${escapeHtml(j.city)}</td><td><div class="score">${n(score(j))}%</div></td><td><div class="priority">${n(priority(j))}</div></td><td>${isExc ? '<span class="badge excluded">مستبعدة</span>' : statusTag(j)}</td><td>${deadlineTag(j)}</td>${isExc ? `<td style="max-width:260px">${escapeHtml(exclusionReason(j))}</td>` : ''}<td>${buttons(j, isExc)}</td></tr>`,
      )
      .join('');
    const th = `<div class="table-container"><table><thead><tr>${allowCompare ? '<th>قارن</th>' : ''}<th>الجهة والمسمى</th><th>المدينة</th><th>التوافق</th><th>الأولوية</th><th>الحالة</th><th>آخر موعد</th>${isExc ? '<th>سبب الاستبعاد</th>' : ''}<th>الإجراءات</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    const cards = `<div class="mobile-cards">${a.map((j) => `<article class="job-card"><div class="job-card-head"><span class="small-text">${escapeHtml(j.company)}</span>${allowCompare ? `<label class="small-text">مقارنة <input type="checkbox" class="check" data-check="${escapeHtml(j.id)}" ${selected.has(j.id) ? 'checked' : ''}></label>` : ''}</div><h3>${escapeHtml(j.title)}</h3><div class="job-meta"><span>⌖ ${escapeHtml(j.city)}</span><span>${escapeHtml(j.sector)}</span><span>${statusTag(j)}</span></div><div class="job-card-stat"><span>التوافق: <b class="score">${n(score(j))}%</b></span><span>الأولوية: <b class="priority">${n(priority(j))}</b></span><span>${deadlineTag(j)}</span></div>${isExc ? `<div class="note">سبب الاستبعاد: ${escapeHtml(exclusionReason(j))}</div>` : ''}<div class="job-card-actions">${buttons(j, isExc)}</div></article>`).join('')}</div>`;
    return th + cards;
  }
  function bindTableButtons(root) {
    root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openForm(b.dataset.edit)));
    root
      .querySelectorAll('[data-delete]')
      .forEach((b) => b.addEventListener('click', () => deleteJob(b.dataset.delete)));
    root.querySelectorAll('[data-check]').forEach((input) =>
      input.addEventListener('change', (e) => {
        const id = e.target.dataset.check;
        if (e.target.checked) {
          if (selected.size >= 3) {
            e.target.checked = false;
            toast('يمكن مقارنة ثلاث فرص كحد أقصى.', true);
            return;
          }
          selected.add(id);
        } else selected.delete(id);
        document.querySelectorAll(`[data-check="${CSS.escape(id)}"]`).forEach((x) => (x.checked = selected.has(id)));
        $('selectedCount').textContent = n(selected.size) + ' محددة للمقارنة';
        $('compareBtn').disabled = selected.size < 2;
      }),
    );
  }
  function deleteJob(id) {
    const job = jobs.find((j) => j.id === id);
    if (!job) return;
    if (
      !confirm(
        t('هل تريد حذف فرصة «' + job.company + ' — ' + job.title + '» نهائيًا؟ يُفضل تصدير نسخة احتياطية قبل الحذف.'),
      )
    )
      return;
    jobs = jobs.filter((j) => j.id !== id);
    selected.delete(id);
    save();
    renderAll();
    toast('حُذفت الفرصة من هذا السجل.');
  }
  function openForm(id) {
    $('jobForm').reset();
    $('editId').value = '';
    $('city').value = 'المدينة المنورة';
    $('otherCityWrap').classList.add('hidden');
    $('otherCity').required = false;
    $('status').value = 'لم أقدم';
    $('domain').value = 'data';
    $('foundDate').value = todayISO();
    $('excludeReason').required = false;
    Object.keys(weights).forEach((k) => {
      $('match_' + k).value = 0;
      $('match_label_' + k).textContent = '0';
    });
    if (id) {
      const j = jobs.find((x) => x.id === id);
      if (!j) return;
      $('editId').value = id;
      $('company').value = j.company;
      $('title').value = j.title;
      if (cities.includes(j.city) && j.city !== 'مدينة أخرى') $('city').value = j.city;
      else {
        $('city').value = 'مدينة أخرى';
        $('otherCityWrap').classList.remove('hidden');
        $('otherCity').required = true;
        $('otherCity').value = j.city;
      }
      $('sector').value = sectors.includes(j.sector) ? j.sector : 'أخرى';
      $('source').value = sources.includes(j.source) ? j.source : 'مصدر آخر';
      $('url').value = j.url;
      $('foundDate').value = j.foundDate;
      $('deadline').value = j.deadline;
      $('requirements').value = j.requirements;
      $('status').value = j.status;
      $('domain').value = j.domain;
      $('evidence').value = j.evidence;
      $('notes').value = j.notes;
      $('excludeReason').value = j.excludeReason;
      $('excludeReason').required = j.domain === 'none';
      Object.keys(weights).forEach((k) => {
        $('match_' + k).value = j.matches[k];
        $('match_label_' + k).textContent = j.matches[k];
      });
    }
    $('formTitle').textContent = id ? 'تعديل الفرصة الوظيفية' : 'إضافة فرصة وظيفية';
    preview();
    openModal('formModal');
    setTimeout(() => $('company').focus(), 30);
  }
  function readForm() {
    const matches = {};
    Object.keys(weights).forEach((k) => (matches[k] = Number($('match_' + k).value)));
    return sanitizeJob({
      id: $('editId').value || randomId(),
      company: $('company').value.trim(),
      title: $('title').value.trim(),
      city: $('city').value === 'مدينة أخرى' ? $('otherCity').value.trim() : $('city').value,
      sector: $('sector').value,
      source: $('source').value,
      url: $('url').value.trim(),
      foundDate: $('foundDate').value,
      deadline: $('deadline').value,
      requirements: $('requirements').value.trim(),
      status: $('status').value,
      domain: $('domain').value,
      evidence: $('evidence').value.trim(),
      notes: $('notes').value.trim(),
      excludeReason: $('excludeReason').value.trim(),
      matches,
      updatedAt: new Date().toISOString(),
    });
  }
  function preview() {
    const v = readForm();
    $('previewMatch').textContent = n(score(v)) + '%';
    $('previewPriority').textContent = n(priority(v));
  }
  function onSubmit(e) {
    e.preventDefault();
    const j = readForm();
    if (!j.company || !j.title || !j.city) {
      toast('يرجى إكمال الجهة والمسمى والمدينة.', true);
      return;
    }
    if (j.domain === 'none' && !j.excludeReason) {
      toast('أدخل سبب استبعاد الوظيفة.', true);
      $('excludeReason').focus();
      return;
    }
    const isEx = excluded(j);
    if (isEx && !j.excludeReason) {
      j.excludeReason =
        'لم يثبت الارتباط المباشر بتحليل البيانات أو ذكاء الأعمال أو الذكاء الاصطناعي من المسمى أو الوصف.';
    }
    const dupe = jobs.find(
      (x) =>
        x.id !== j.id &&
        x.company.toLowerCase() === j.company.toLowerCase() &&
        x.title.toLowerCase() === j.title.toLowerCase() &&
        x.city === j.city &&
        x.url === j.url,
    );
    if (dupe && !confirm(t('هناك فرصة مشابهة محفوظة بالفعل. هل تريد تسجيل نسخة أخرى؟'))) return;
    const idx = jobs.findIndex((x) => x.id === j.id);
    if (idx < 0) jobs.push(j);
    else jobs[idx] = j;
    save();
    closeModal('formModal');
    renderAll();
    toast(isEx ? 'حُفظت الفرصة في سجل المستبعدة مع الحفاظ عليها.' : 'حُفظت الفرصة وتحدّثت المؤشرات تلقائيًا.');
    if (isEx) setView('excluded');
    else setView('jobs');
  }
  /** Upcoming deadlines for open applications, nearest first. */
  function renderTimeline(a) {
    const today = todayISO();
    const items = a
      .filter((j) => !isClosed(j.status) && diffDays(j.deadline, today) !== null && diffDays(j.deadline, today) >= 0)
      .sort((x, y) => x.deadline.localeCompare(y.deadline))
      .slice(0, 6);
    $('timeline').innerHTML = items.length
      ? `<ol class="timeline">${items
          .map((j) => {
            const d = diffDays(j.deadline, today);
            const tone = d <= 2 ? 'hot' : d <= 7 ? 'warm' : 'calm';
            return `<li class="tl-item ${tone}"><span class="tl-day"><b>${n(d)}</b>${d === 0 ? 'اليوم' : 'يوم'}</span><div class="tl-body"><strong>${escapeHtml(j.title)}</strong><span>${escapeHtml(t(j.company))} • ${escapeHtml(t(j.city))}</span></div><span class="tl-date">${dateShow(j.deadline)}</span></li>`;
          })
          .join('')}</ol>`
      : '<p class="note">لا توجد مواعيد قادمة للفرص المفتوحة.</p>';
  }
  const hasDemo = () => jobs.some((j) => j.id.startsWith('demo-'));
  function updateDemoBar() {
    $('demoBar').classList.toggle('hidden', !hasDemo());
  }
  /** Fictional sample records so a first-time visitor can explore every view. */
  function loadDemo() {
    const shift = (days) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return (
        d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
      );
    };
    const m = (ai, pmp, powerbi, sql, python, excel) => ({ ai, pmp, powerbi, sql, python, excel });
    const sample = [
      [
        'جهة حكومية (مثال)',
        'Data Analyst',
        'المدينة المنورة',
        'حكومي',
        'جدارات',
        'data',
        'تم التقديم',
        9,
        m(5, 4, 5, 4, 4, 5),
        'تحليل بيانات الخدمات وإعداد لوحات Power BI أسبوعية.',
      ],
      [
        'شركة طاقة (مثال)',
        'Power BI Developer',
        'ينبع',
        'شركات كبرى',
        'LinkedIn',
        'bi',
        'مهتم',
        3,
        m(4, 3, 5, 4, 3, 5),
        'بناء نماذج بيانات وتقارير تشغيلية للمصانع.',
      ],
      [
        'بنك (مثال)',
        'BI Analyst',
        'الرياض',
        'بنوك وخدمات مالية',
        'موقع الجهة',
        'bi',
        'مقابلة',
        12,
        m(4, 5, 5, 5, 3, 5),
        'مؤشرات أداء الفروع وتقارير الإدارة العليا.',
      ],
      [
        'هيئة عامة (مثال)',
        'Junior Data Scientist',
        'الرياض',
        'هيئات ومؤسسات عامة',
        'LinkedKSA',
        'ai',
        'لم أقدم',
        1,
        m(5, 2, 3, 4, 5, 4),
        'نماذج تنبؤ وتصنيف بلغة Python.',
      ],
      [
        'شركة اتصالات (مثال)',
        'AI Analyst',
        'جدة',
        'شركات كبرى',
        'LinkedIn',
        'ai',
        'تحت المراجعة',
        20,
        m(5, 3, 3, 3, 5, 4),
        'تحليل نصوص العملاء وأتمتة التقارير.',
      ],
      [
        'جامعة (مثال)',
        'أخصائي مؤشرات أداء',
        'المدينة المنورة',
        'تعليم وبحث',
        'موقع التوظيف الرسمي',
        'bi',
        'لم أقدم',
        6,
        m(4, 5, 4, 3, 2, 5),
        'متابعة مؤشرات الخطة الاستراتيجية.',
      ],
      [
        'شركة لوجستية (مثال)',
        'Reporting Analyst',
        'المنطقة الشرقية',
        'قطاع خاص',
        'أي وظيفة',
        'data',
        'مرفوض',
        -4,
        m(3, 2, 4, 4, 2, 5),
        'تقارير الشحن اليومية.',
      ],
      [
        'منصة رقمية (مثال)',
        'MIS Analyst',
        'عن بُعد',
        'قطاع خاص',
        'LinkedIn',
        'data',
        'مهتم',
        28,
        m(3, 2, 4, 5, 3, 4),
        'إدارة قواعد البيانات وتقارير الإدارة.',
      ],
      [
        'شركة تجزئة (مثال)',
        'مندوب مبيعات',
        'جدة',
        'قطاع خاص',
        'مصدر آخر',
        'none',
        'لم أقدم',
        10,
        m(0, 0, 0, 0, 0, 1),
        '',
      ],
    ];
    const records = sample.map(
      ([company, title, city, sector, source, domain, status, due, matches, requirements], i) => ({
        id: 'demo-' + (i + 1),
        company,
        title,
        city,
        sector,
        source,
        domain,
        status,
        matches,
        requirements,
        url: '',
        foundDate: shift(-(i + 2)),
        deadline: shift(due),
        evidence: '',
        notes: 'سجل تجريبي لاستعراض الأداة.',
        excludeReason: domain === 'none' ? 'وظيفة مبيعات لا تتضمن تحليل بيانات أو ذكاء أعمال.' : '',
      }),
    );
    jobs = mergeJobs(jobs, records).jobs;
    save();
    renderAll();
    toast('أُضيفت بيانات تجريبية للاستعراض؛ يمكنك حذفها بزر واحد.');
  }
  function clearDemo() {
    jobs = jobs.filter((j) => !j.id.startsWith('demo-'));
    selected.clear();
    save();
    renderAll();
    toast('حُذفت البيانات التجريبية فقط، وبقيت سجلاتك كما هي.');
  }
  let lastFocus = null;
  function openModal(id) {
    const el = $(id);
    lastFocus = document.activeElement;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(id) {
    $(id).classList.remove('open');
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.style.overflow = '';
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }
  }
  function openCompare() {
    const a = [...selected].map((id) => jobs.find((j) => j.id === id)).filter((j) => j && !excluded(j));
    if (a.length < 2) {
      toast('حدد فرصتين أو ثلاثًا من جدول الفرص للمقارنة.', true);
      setView('jobs');
      return;
    }
    const col = (j) =>
      `<div class="compare-col"><div class="tiny muted">${escapeHtml(j.company)}</div><h3>${escapeHtml(j.title)}</h3>${[['المدينة', j.city], ['القطاع', j.sector], ['التوافق', n(score(j)) + '%'], ['الأولوية', n(priority(j)) + '/100'], ['آخر موعد', dateShow(j.deadline)], ['الحالة', j.status], ['المتطلبات', j.requirements || '—'], ['الملاحظات', j.notes || '—'], ...Object.keys(weights).map((k) => [skillLabels[k], n(j.matches[k]) + '/5'])].map(([k, v]) => `<div class="compare-row"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`).join('')}${j.url ? `<a class="btn primary" target="_blank" rel="noopener noreferrer" href="${escapeHtml(j.url)}">فتح إعلان الوظيفة ↗</a>` : ''}</div>`;
    $('comparisonArea').innerHTML =
      `<p class="note">المقارنة ترتب البيانات جنبًا إلى جنب دون تعديل السجلات. عدد الفرص: ${n(a.length)}.</p><div class="comparison">${a.map(col).join('')}</div>`;
    openModal('compareModal');
  }
  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportJson() {
    const body = { app: 'masar-job-tracker', version: 1, exportedAt: new Date().toISOString(), jobs };
    downloadFile(
      'masar-backup-' + todayISO() + '.json',
      JSON.stringify(body, null, 2),
      'application/json;charset=utf-8',
    );
    toast('تم تنزيل نسخة JSON من جميع السجلات، بما فيها المستبعدة.');
  }
  function exportCSV() {
    downloadFile('masar-jobs-' + todayISO() + '.csv', buildCsv(jobs), 'text/csv;charset=utf-8');
    toast('تم تنزيل سجل CSV متوافق مع Excel.');
  }
  async function importJson(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast('حجم الملف يتجاوز 5 ميجابايت.', true);
      return;
    }
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      toast('ملف JSON غير صالح.', true);
      return;
    }
    const raw = parseBackup(data);
    if (!raw) {
      toast('الملف ليس نسخة سجلات متوافقة.', true);
      return;
    }
    if (
      !confirm(
        t(
          'سيتم دمج سجلات الملف مع الحالية مع منع التكرار حسب المعرف أو الجهة والمسمى والمدينة والرابط. هل تريد المتابعة؟',
        ),
      )
    )
      return;
    const r = mergeJobs(jobs, raw);
    jobs = r.jobs;
    save();
    renderAll();
    toast('تم استيراد ' + n(r.added) + ' سجل جديد؛ بقيت السجلات الحالية محفوظة.');
  }
  init();
})();
