/* === Переключатель темы === */
(function () {
  const toggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);

  function updateIcon() {
    if (!toggle) return;
    toggle.setAttribute('aria-label', 'Переключить на ' + (theme === 'dark' ? 'светлую' : 'тёмную') + ' тему');
    toggle.innerHTML = theme === 'dark'
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
  updateIcon();

  toggle && toggle.addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', theme);
    updateIcon();
  });
})();

/* === Тень шапки при скролле === */
(function () {
  const header = document.getElementById('header');
  if (!header) return;
  window.addEventListener('scroll', function () {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });
})();

/* === Загрузка и отрисовка меню === */
document.addEventListener('DOMContentLoaded', function () {
  fetch('menu-data.json')
    .then(function (r) {
      if (!r.ok) throw new Error('Не удалось загрузить menu-data.json');
      return r.json();
    })
    .then(renderMenu)
    .catch(function (err) {
      var container = document.getElementById('menu-container');
      container.innerHTML =
        '<p class="loading">Ошибка: ' + err.message +
        '. Убедитесь, что файл menu-data.json находится рядом с index.html.</p>';
    });
});

function renderMenu(data) {
  // Заголовок
  if (data.title) {
    document.getElementById('hero-title').textContent = data.title;
    document.title = data.title + (data.subtitle ? ' — ' + data.subtitle : '');
  }
  if (data.subtitle) {
    document.getElementById('hero-subtitle').textContent = data.subtitle;
  }

  // Навигация
  var nav = document.getElementById('nav');
  nav.innerHTML = '';

  // Контейнер
  var container = document.getElementById('menu-container');
  container.innerHTML = '';

  (data.categories || []).forEach(function (cat) {
    // Ссылка в навигации
    var link = document.createElement('a');
    link.href = '#' + cat.id;
    link.className = 'nav-link';
    link.textContent = cat.name;
    link.setAttribute('data-target', cat.id);
    nav.appendChild(link);

    // Секция категории
    var section = document.createElement('section');
    section.className = 'category';
    section.id = cat.id;

    var header = document.createElement('div');
    header.className = 'category-header';
    var title = document.createElement('h2');
    title.className = 'category-title';
    title.textContent = cat.name;
    header.appendChild(title);
    section.appendChild(header);

    // Сетка блюд
    var grid = document.createElement('div');
    grid.className = 'items-grid';

    (cat.items || []).forEach(function (item) {
      grid.appendChild(createDishCard(item));
    });

    section.appendChild(grid);
    container.appendChild(section);
  });

  // Активная ссылка при скролле
  setupScrollSpy();
}

function createDishCard(item) {
  var card = document.createElement('article');
  card.className = 'dish-card';

  // Фото блюда (если есть)
  if (item.image && item.image.trim()) {
    var img = document.createElement('img');
    img.className = 'dish-image';
    img.src = item.image;
    img.alt = item.name || 'Блюдо';
    img.loading = 'lazy';
    card.appendChild(img);
  } else {
    var placeholder = document.createElement('div');
    placeholder.className = 'dish-image-placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
      '<rect x="3" y="3" width="18" height="18" rx="2"/>' +
      '<circle cx="8.5" cy="8.5" r="1.5"/>' +
      '<path d="M21 15l-5-5L5 21"/>' +
      '</svg>';
    card.appendChild(placeholder);
  }

  // Название
  if (item.name) {
    var name = document.createElement('h3');
    name.className = 'dish-name';
    name.textContent = item.name;
    card.appendChild(name);
  }

  // Состав
  if (item.ingredients) {
    var ing = document.createElement('p');
    ing.className = 'dish-ingredients';
    ing.innerHTML = '<strong>Состав:</strong> ' + escapeHtml(item.ingredients);
    card.appendChild(ing);
  }

  // Примечание (начинки, заправки)
  if (item.note) {
    var note = document.createElement('p');
    note.className = 'dish-note';
    note.textContent = item.note;
    card.appendChild(note);
  }

  return card;
}

function escapeHtml(str) {
  var div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* === Подсветка активной категории при скролле === */
function setupScrollSpy() {
  var links = document.querySelectorAll('.nav-link');
  if (!links.length) return;

  var sections = [];
  links.forEach(function (link) {
    var target = document.getElementById(link.getAttribute('data-target'));
    if (target) sections.push({ link: link, el: target });
  });

  function update() {
    var scrollPos = window.scrollY + 120;
    var current = null;

    sections.forEach(function (s) {
      if (s.el.offsetTop <= scrollPos) {
        current = s.link;
      }
    });

    links.forEach(function (l) { l.classList.remove('active'); });
    if (current) current.classList.add('active');
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}
