/* Behaviour only. Your words and file names live in content.js. */
(() => {
  const data = window.LETTER;
  const $ = (selector, root = document) => root.querySelector(selector);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!data) {
    document.body.textContent = 'content.js could not be read. Check for a missing backtick, comma or bracket.';
    return;
  }

  // Small helper to create an element
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  // Shown in place of a photo or video that isn't there yet
  const missing = (path) => make('span', 'missing', `Add your file: ${path}`);

  /* ---------- Text ---------- */
  function renderText() {
    document.querySelectorAll('[data-text]').forEach((el) => {
      el.textContent = el.dataset.text.split('.').reduce((obj, key) => obj?.[key], data) ?? '';
    });
    $('#seal-initial').textContent = data.herName.charAt(0);
    document.title = `${data.cover.title} | for ${data.herName}`;

    data.chapters.forEach((chapter, i) => {
      const article = make('article', 'chapter');
      const heading = make('h2', 'reveal');
      heading.append(make('span', 'chapter__number', `Chapter ${i + 1}`), chapter.title);
      article.append(heading);
      chapter.paragraphs.forEach((text, p) => {
        article.append(make('p', p === 0 ? 'reveal chapter__first' : 'reveal', text));
      });
      if (chapter.pullQuote) article.append(make('p', 'pull reveal', chapter.pullQuote));
      $('#chapters').append(article);
    });

    data.closing.message.forEach((text) => $('#closing-message').append(make('p', 'reveal', text)));
  }

  /* ---------- Gallery and lightbox ---------- */
  function renderGallery() {
    const box = $('#lightbox');
    const big = $('img', box);
    let current = 0;

    const show = (index) => {
      current = (index + data.photos.length) % data.photos.length;
      const photo = data.photos[current];
      big.src = photo.src;
      big.alt = photo.alt;
      $('figcaption', box).textContent = photo.caption;
    };

    data.photos.forEach((photo, i) => {
      const figure = make('figure', 'print reveal');
      const button = make('button');
      button.type = 'button';
      const img = make('img');
      img.src = photo.src;
      img.alt = photo.alt;
      img.decoding = 'async';
      img.addEventListener('error', () => img.replaceWith(missing(photo.src)));
      button.append(img, make('span', 'print__caption', photo.caption));
      button.addEventListener('click', () => { show(i); box.showModal(); });
      figure.append(button);
      $('#gallery').append(figure);
    });

    $('.lightbox__close', box).addEventListener('click', () => box.close());
    box.querySelectorAll('[data-step]').forEach((b) =>
      b.addEventListener('click', () => show(current + Number(b.dataset.step))));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });

    let startX = null;   // swipe on phones
    box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      const moved = e.changedTouches[0].clientX - startX;
      if (Math.abs(moved) > 50) show(current + (moved < 0 ? 1 : -1));
    });
  }

  /* ---------- Videos ---------- */
  function renderVideos() {
    // Plays only while on screen; respects a manual pause and reduced motion.
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach(({ target: video, isIntersecting }) => {
        const wanted = video.dataset.choice ? video.dataset.choice === 'play' : !reduceMotion.matches;
        if (isIntersecting && wanted) video.play().catch(() => {});   // blocked: the Play button stays
        else video.pause();
      });
    }, { threshold: 0.4 });

    data.videos.forEach((item) => {
      const figure = make('figure', 'film reveal');
      const frame = make('div', 'film__frame');
      const video = make('video');
      Object.assign(video, { muted: true, defaultMuted: true, loop: true, playsInline: true, preload: 'metadata', poster: item.poster });
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-label', item.caption);
      // shape the oval to this clip, so nothing is cropped
      video.addEventListener('loadedmetadata', () => {
        frame.style.setProperty('--ratio', video.videoWidth / video.videoHeight);
      });

      const toggle = make('button', 'film__toggle', 'Play');
      toggle.type = 'button';
      toggle.addEventListener('click', () => {
        video.dataset.choice = video.paused ? 'play' : 'pause';
        if (video.paused) video.play().catch(() => {});
        else video.pause();
      });
      video.addEventListener('play', () => { toggle.textContent = 'Pause'; });
      video.addEventListener('pause', () => { toggle.textContent = 'Play'; });

      const source = make('source');
      source.src = item.src;
      source.type = 'video/mp4';
      source.addEventListener('error', () => {
        watcher.unobserve(video);
        const fallback = make('img');
        fallback.src = item.poster;
        fallback.alt = item.caption;
        fallback.addEventListener('error', () => fallback.replaceWith(missing(item.src)));
        frame.replaceChildren(fallback);
      });
      video.append(source);
      frame.append(video, toggle);
      figure.append(frame, make('figcaption', '', item.caption));
      $('#videos').append(figure);
      watcher.observe(video);
    });
  }

  /* ---------- Scroll reveals and navigation ---------- */
  function watchScroll() {
    const reveal = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e) => {
        e.target.classList.add('is-visible');
        reveal.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

    const links = [...document.querySelectorAll('.nav a')];
    const progress = $('.nav__progress');
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const atEnd = window.scrollY >= max - 4;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      let active = links[0];
      links.forEach((link) => {
        if (atEnd || $(link.hash).getBoundingClientRect().top < window.innerHeight / 2) active = link;
      });
      links.forEach((link) => link.toggleAttribute('aria-current', link === active));
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Opening the letter ---------- */
  function setUpCover() {
    const cover = $('#cover');
    const button = $('#open-letter');
    document.body.classList.add('is-sealed');

    let opened = false;
    button.addEventListener('click', () => {
      if (opened) { $('#letter').scrollIntoView(); return; }   // scrolled back up
      opened = true;
      cover.classList.add('is-opening');
      setTimeout(() => {
        $('#story').hidden = false;
        document.body.classList.remove('is-sealed');
        watchScroll();
        addPetals();
        $('#letter').scrollIntoView();
        $('#letter').focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 1600);
    });
  }

  function addPetals() {
    if (reduceMotion.matches) return;
    const layer = $('.petals');
    for (let i = 0; i < 6; i++) {
      const petal = make('i');
      petal.style.left = `${8 + i * 16}%`;
      petal.style.animationDuration = `${22 + (i % 3) * 7}s`;
      petal.style.animationDelay = `${i * 3.5}s`;
      layer.append(petal);
    }
  }

  renderText();
  renderGallery();
  renderVideos();
  setUpCover();
})();
