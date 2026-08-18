// Deutsch im Blick — AI-Enhanced Complete 4-Chapter Web App

class DeutschImBlickApp {
  constructor() {
    this.data = null;
    this.activeChapterId = 1;
    this.activeSectionId = 'all';
    this.searchQuery = '';
    this.currentView = 'table'; // 'table' | 'flashcards'
    this.flashcardIndex = 0;
    this.hideSentenceTranslations = false;
    this.playbackSpeed = 1.0;
    this.activeAudio = null;
    this.activePlayBtn = null;
    this.activeRow = null;

    this.init();
  }

  async init() {
    try {
      const resp = await fetch('data.json?t=' + Date.now());
      this.data = await resp.json();
      console.log('Curriculum loaded:', this.data);

      this.setupDOM();
      this.renderChapterTabs();
      this.updateChapter(1);
      this.setupEventListeners();
      this.setupShortcuts();
    } catch (err) {
      console.error('Failed to load dataset:', err);
      document.getElementById('vocabGrid').innerHTML = `
        <div style="text-align: center; padding: 3rem; color: #ef4444;">
          <h3>Failed to load curriculum data</h3>
          <p>${err.message}</p>
        </div>
      `;
    }
  }

  setupDOM() {
    this.initCustomAudioPlayers();

    // Theme toggle
    const themeBtn = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('dib_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeBtn.querySelector('.theme-icon').textContent = savedTheme === 'dark' ? '🌙' : '☀️';

    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('dib_theme', next);
      themeBtn.querySelector('.theme-icon').textContent = next === 'dark' ? '🌙' : '☀️';
    });

    // Speed selector
    const speedSelect = document.getElementById('playbackSpeed');
    speedSelect.addEventListener('change', (e) => {
      this.playbackSpeed = parseFloat(e.target.value);
    });

    // View switcher
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentView = btn.getAttribute('data-view');
        this.switchView(this.currentView);
      });
    });

    // Sentence translation toggle
    document.getElementById('toggleAllTranslations').addEventListener('click', () => {
      this.hideSentenceTranslations = !this.hideSentenceTranslations;
      document.querySelectorAll('.td-sentence-en, .th-example-en').forEach(el => {
        el.classList.toggle('hidden', this.hideSentenceTranslations);
      });
    });

    // Search input
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    
    searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      clearBtn.style.display = this.searchQuery ? 'block' : 'none';
      this.updateView();
    });

    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      this.searchQuery = '';
      clearBtn.style.display = 'none';
      this.updateView();
    });

    // Flashcard buttons
    document.getElementById('prevCardBtn').addEventListener('click', () => this.prevCard());
    document.getElementById('nextCardBtn').addEventListener('click', () => this.nextCard());
    document.getElementById('flipCardBtn').addEventListener('click', () => this.flipCard());
    document.getElementById('activeFlashcard').addEventListener('click', () => this.flipCard());

    document.getElementById('fcPlayWordAudio').addEventListener('click', (e) => {
      e.stopPropagation();
      this.playFlashcardAudio('word');
    });

    document.getElementById('fcPlaySentenceAudio').addEventListener('click', (e) => {
      e.stopPropagation();
      this.playFlashcardAudio('sentence');
    });
  }

  renderChapterTabs() {
    const container = document.getElementById('chapterTabs');
    container.innerHTML = '';

    this.data.chapters.forEach(ch => {
      const btn = document.createElement('button');
      btn.className = `chapter-tab-btn ${ch.chapter_number === this.activeChapterId ? 'active' : ''}`;
      btn.setAttribute('data-ch', ch.chapter_number);

      const totalItems = ch.sections.reduce((acc, s) => acc + s.item_count, 0);

      btn.innerHTML = `
        <span class="tab-pill">Kapitel ${ch.chapter_number}</span>
        <span class="tab-title">${ch.title.replace(`Kapitel ${ch.chapter_number}:`, '').trim()}</span>
        <span class="tab-meta">${ch.sections.length} sections &bull; ${totalItems} items</span>
      `;

      btn.addEventListener('click', () => {
        this.updateChapter(ch.chapter_number);
      });

      container.appendChild(btn);
    });
  }

  updateChapter(chapterNum) {
    this.activeChapterId = chapterNum;
    this.activeSectionId = 'all';
    this.flashcardIndex = 0;

    // Update active tab styles
    document.querySelectorAll('.chapter-tab-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.getAttribute('data-ch')) === chapterNum);
    });

    const currentCh = this.data.chapters.find(c => c.chapter_number === chapterNum) || this.data.chapters[0];

    // Update Nav Live Pill
    const navText = document.getElementById('navChapterText');
    if (navText) {
      navText.textContent = `Kapitel ${currentCh.chapter_number}: ${currentCh.title.replace(`Kapitel ${currentCh.chapter_number}:`, '').trim()}`;
    }

    // Update Master Audio Hub
    const hubTitle = document.getElementById('hubChapterTitle');
    const hubMeta = document.getElementById('hubMetaInfo');
    const officialAudio = document.getElementById('masterOfficialAudio');
    const continuousAudio = document.getElementById('masterContinuousAudio');
    const dlOfficial = document.getElementById('downloadOfficialBtn');
    const dlContinuous = document.getElementById('downloadContinuousBtn');

    const totalItems = currentCh.sections.reduce((acc, s) => acc + s.item_count, 0);

    if (hubTitle) hubTitle.textContent = `Chapter ${chapterNum} Merged Tracks`;
    if (hubMeta) hubMeta.innerHTML = `${totalItems} ITEMS &bull; DUAL ENGINE`;

    const cacheKey = `?v=ch${chapterNum}_${Date.now()}`;
    if (officialAudio) {
      officialAudio.src = `${currentCh.official_combined_audio}${cacheKey}`;
      officialAudio.load();
    }
    if (continuousAudio) {
      continuousAudio.src = `${currentCh.continuous_mix_audio}${cacheKey}`;
      continuousAudio.load();
    }

    if (dlOfficial) {
      dlOfficial.href = currentCh.official_combined_audio;
      dlOfficial.setAttribute('download', `Kapitel_${chapterNum}_Official_Combined.mp3`);
    }
    if (dlContinuous) {
      dlContinuous.href = currentCh.continuous_mix_audio;
      dlContinuous.setAttribute('download', `Kapitel_${chapterNum}_Vocab_and_Sentences.mp3`);
    }

    this.renderSectionNav(currentCh);
    this.updateView();
  }

  renderSectionNav(chapter) {
    const nav = document.getElementById('sectionNav');
    nav.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.className = `nav-pill ${this.activeSectionId === 'all' ? 'active' : ''}`;
    const totalItems = chapter.sections.reduce((acc, s) => acc + s.item_count, 0);
    allBtn.textContent = `All Sections (${totalItems} items)`;
    allBtn.addEventListener('click', () => {
      this.activeSectionId = 'all';
      this.updateSectionPills();
      this.updateView();
    });
    nav.appendChild(allBtn);

    chapter.sections.forEach(sec => {
      const btn = document.createElement('button');
      btn.className = `nav-pill ${this.activeSectionId === sec.id ? 'active' : ''}`;
      btn.setAttribute('data-sec', sec.id);
      btn.textContent = `Kap ${chapter.chapter_number}.${sec.section_number}: ${sec.title_de}`;
      btn.addEventListener('click', () => {
        this.activeSectionId = sec.id;
        this.updateSectionPills();
        this.updateView();
      });
      nav.appendChild(btn);
    });
  }

  updateSectionPills() {
    document.querySelectorAll('.nav-pill').forEach(btn => {
      const secId = btn.getAttribute('data-sec');
      if (this.activeSectionId === 'all' && !secId) {
        btn.classList.add('active');
      } else if (secId === this.activeSectionId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  getFilteredItems() {
    let items = [];
    const currentCh = this.data.chapters.find(c => c.chapter_number === this.activeChapterId);
    if (!currentCh) return [];

    if (this.activeSectionId === 'all') {
      currentCh.sections.forEach(sec => {
        items.push(...sec.items);
      });
    } else {
      const sec = currentCh.sections.find(s => s.id === this.activeSectionId);
      if (sec) items = [...sec.items];
    }

    if (this.searchQuery) {
      items = items.filter(it => 
        it.german.toLowerCase().includes(this.searchQuery) ||
        it.english.toLowerCase().includes(this.searchQuery) ||
        it.sentence_de.toLowerCase().includes(this.searchQuery) ||
        it.sentence_en.toLowerCase().includes(this.searchQuery)
      );
    }
    return items;
  }

  updateView() {
    const items = this.getFilteredItems();
    document.getElementById('itemCount').textContent = `${items.length} items indexed`;

    if (this.currentView === 'table') {
      this.renderTable(items);
    } else {
      this.renderFlashcard(items);
    }
  }

  renderTable(items) {
    const grid = document.getElementById('vocabGrid');
    grid.innerHTML = '';

    if (items.length === 0) {
      grid.innerHTML = `<div style="text-align:center; padding: 3rem; color: var(--bm-text-muted);">No vocabulary found matching your search.</div>`;
      return;
    }

    const currentCh = this.data.chapters.find(c => c.chapter_number === this.activeChapterId);
    const sectionsToRender = [];

    if (this.activeSectionId === 'all') {
      currentCh.sections.forEach(sec => {
        const secItems = items.filter(it => it.section_number === sec.section_number);
        if (secItems.length > 0) {
          sectionsToRender.push({ section: sec, items: secItems });
        }
      });
    } else {
      const sec = currentCh.sections.find(s => s.id === this.activeSectionId);
      if (sec) {
        sectionsToRender.push({ section: sec, items: items });
      }
    }

    sectionsToRender.forEach(({ section, items: secItems }) => {
      const secBlock = document.createElement('div');
      secBlock.className = 'section-table-block';

      secBlock.innerHTML = `
        <div class="section-table-header">
          <div class="sec-title-group">
            <span class="sec-pill">Kapitel ${currentCh.chapter_number} &bull; Section ${section.section_number}</span>
            <h3 class="sec-title-text">${section.title_de} ${section.title_en ? `<span class="sec-title-en">&bull; ${section.title_en}</span>` : ''}</h3>
          </div>
          ${section.official_audio ? `
            <div class="sec-audio-wrapper">
              <span class="sec-audio-label">Section Audio:</span>
              <div class="audio-with-speed">
                <audio controls preload="none" src="${section.official_audio}"></audio>
                <button class="player-speed-btn" title="Cycle playback speed" data-speed="1.0">1.0x</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="table-responsive">
          <table class="dib-vocab-table">
            <thead>
              <tr>
                <th style="width: 28%;">German Vocabulary</th>
                <th style="width: 22%;">English Translation</th>
                <th style="width: 30%;">Example Sentence (DE)</th>
                <th style="width: 20%;" class="th-example-en ${this.hideSentenceTranslations ? 'hidden' : ''}">Sentence Meaning</th>
              </tr>
            </thead>
            <tbody>
              ${secItems.map(item => `
                <tr id="row-${item.id}" class="dib-vocab-row">
                  <td class="td-german">
                    <div class="cell-flex">
                      <button class="btn-play-audio" title="Play German Word" data-audio="${item.word_audio}" data-text="${item.german}">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>
                      </button>
                      <span class="term-de">${item.german}</span>
                    </div>
                  </td>
                  <td class="td-english">
                    <span class="term-en">${item.english}</span>
                  </td>
                  <td class="td-sentence-de">
                    <div class="cell-flex">
                      <button class="btn-play-audio btn-sent-audio" title="Play Example Sentence" data-audio="${item.sentence_audio}" data-text="${item.sentence_de}">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                      </button>
                      <span class="sent-de">${item.sentence_de}</span>
                    </div>
                  </td>
                  <td class="td-sentence-en ${this.hideSentenceTranslations ? 'hidden' : ''}">
                    <span class="sent-en">${item.sentence_en}</span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      const playBtns = secBlock.querySelectorAll('.btn-play-audio');
      playBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const row = btn.closest('tr');
          const audioUrl = btn.getAttribute('data-audio');
          const fallbackText = btn.getAttribute('data-text');
          this.playAudio(audioUrl, fallbackText, btn, row);
        });
      });

      grid.appendChild(secBlock);
    });

    this.bindSpeedButtons();
  }

  bindSpeedButtons() {
    const speedSteps = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
    document.querySelectorAll('.player-speed-btn').forEach(btn => {
      const newBtn = btn.cloneNode(true);
      btn.parentNode.replaceChild(newBtn, btn);

      newBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const container = newBtn.closest('.audio-with-speed');
        if (!container) return;
        const audio = container.querySelector('audio');
        if (!audio) return;

        let currentSpeed = parseFloat(newBtn.getAttribute('data-speed') || '1.0');
        let nextIdx = (speedSteps.indexOf(currentSpeed) + 1) % speedSteps.length;
        if (nextIdx === -1) nextIdx = 1;
        let nextSpeed = speedSteps[nextIdx];

        newBtn.setAttribute('data-speed', nextSpeed);
        newBtn.textContent = `${nextSpeed}x`;
        newBtn.classList.toggle('active-boost', nextSpeed > 1.0);
        newBtn.classList.toggle('active-slow', nextSpeed < 1.0);

        audio.playbackRate = nextSpeed;
      });
    });
  }

  initCustomAudioPlayers() {
    this.setupCustomPlayer('Official', 'masterOfficialAudio', 'playOfficialBtn', 'scrubberOfficial', 'fillOfficial', 'timeCurOfficial', 'timeDurOfficial', 'speedOfficialBtn');
    this.setupCustomPlayer('Continuous', 'masterContinuousAudio', 'playContinuousBtn', 'scrubberContinuous', 'fillContinuous', 'timeCurContinuous', 'timeDurContinuous', 'speedContinuousBtn');
  }

  formatAudioTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  setupCustomPlayer(prefix, audioId, playBtnId, scrubberId, fillId, curTimeId, durTimeId, speedBtnId) {
    const audio = document.getElementById(audioId);
    const playBtn = document.getElementById(playBtnId);
    const scrubber = document.getElementById(scrubberId);
    const fill = document.getElementById(fillId);
    const curTime = document.getElementById(curTimeId);
    const durTime = document.getElementById(durTimeId);
    const speedBtn = document.getElementById(speedBtnId);

    if (!audio || !playBtn) return;

    playBtn.addEventListener('click', () => {
      if (this.activeAudio && this.activeAudio !== audio) {
        this.activeAudio.pause();
      }
      if (audio.paused) {
        audio.play().catch(e => console.warn('Play error:', e));
        this.activeAudio = audio;
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => {
      playBtn.classList.add('is-playing');
    });

    audio.addEventListener('pause', () => {
      playBtn.classList.remove('is-playing');
    });

    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        const pct = (audio.currentTime / audio.duration) * 100;
        if (fill) fill.style.width = `${pct}%`;
        if (curTime) curTime.textContent = this.formatAudioTime(audio.currentTime);
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      if (durTime && audio.duration) {
        durTime.textContent = this.formatAudioTime(audio.duration);
      }
    });

    audio.addEventListener('durationchange', () => {
      if (durTime && audio.duration) {
        durTime.textContent = this.formatAudioTime(audio.duration);
      }
    });

    audio.addEventListener('ended', () => {
      playBtn.classList.remove('is-playing');
      if (fill) fill.style.width = '0%';
      if (curTime) curTime.textContent = '0:00';
    });

    if (scrubber) {
      scrubber.addEventListener('click', (e) => {
        const rect = scrubber.getBoundingClientRect();
        const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (audio.duration) {
          audio.currentTime = pos * audio.duration;
        }
      });
    }

    if (speedBtn) {
      const speedSteps = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
      speedBtn.addEventListener('click', () => {
        let currentSpeed = parseFloat(speedBtn.getAttribute('data-speed') || '1.0');
        let nextIdx = (speedSteps.indexOf(currentSpeed) + 1) % speedSteps.length;
        if (nextIdx === -1) nextIdx = 1;
        let nextSpeed = speedSteps[nextIdx];

        speedBtn.setAttribute('data-speed', nextSpeed);
        speedBtn.textContent = `${nextSpeed}x`;
        speedBtn.classList.toggle('active-boost', nextSpeed > 1.0);
        speedBtn.classList.toggle('active-slow', nextSpeed < 1.0);

        audio.playbackRate = nextSpeed;
      });
    }
  }

  renderFlashcard(items) {
    if (items.length === 0) return;
    if (this.flashcardIndex >= items.length) this.flashcardIndex = 0;
    if (this.flashcardIndex < 0) this.flashcardIndex = items.length - 1;

    const item = items[this.flashcardIndex];
    document.getElementById('flashcardCounter').textContent = `${this.flashcardIndex + 1} / ${items.length}`;
    document.getElementById('progressFill').style.width = `${((this.flashcardIndex + 1) / items.length) * 100}%`;

    const card = document.getElementById('activeFlashcard');
    card.classList.remove('flipped');

    document.getElementById('fcSectionTag').textContent = item.sectionTitle || `Kapitel ${item.chapter}`;
    document.getElementById('fcGerman').textContent = item.german;
    document.getElementById('fcEnglish').textContent = item.english;
    document.getElementById('fcExampleDe').textContent = item.sentence_de;
    document.getElementById('fcExampleEn').textContent = item.sentence_en;
  }

  playFlashcardAudio(type) {
    const items = this.getFilteredItems();
    if (items.length === 0) return;
    const item = items[this.flashcardIndex];
    if (type === 'word') {
      this.playAudio(item.word_audio, item.german, null, null);
    } else {
      this.playAudio(item.sentence_audio, item.sentence_de, null, null);
    }
  }

  playAudio(audioUrl, fallbackText, btnElement, rowElement) {
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio = null;
    }
    if (this.activePlayBtn) {
      this.activePlayBtn.classList.remove('playing');
    }
    if (this.activeRow) {
      this.activeRow.classList.remove('is-playing');
    }

    if (btnElement) {
      this.activePlayBtn = btnElement;
      btnElement.classList.add('playing');
    }
    if (rowElement) {
      this.activeRow = rowElement;
      rowElement.classList.add('is-playing');
    }

    const audio = new Audio(audioUrl);
    audio.playbackRate = this.playbackSpeed;
    this.activeAudio = audio;

    audio.play().then(() => {
      audio.onended = () => {
        if (btnElement) btnElement.classList.remove('playing');
        if (rowElement) rowElement.classList.remove('is-playing');
      };
    }).catch(err => {
      console.warn('Local audio playback error, falling back to Web Speech API:', err);
      this.playWebSpeech(fallbackText, btnElement, rowElement);
    });
  }

  playWebSpeech(text, btnElement, rowElement) {
    if (!window.speechSynthesis) {
      if (btnElement) btnElement.classList.remove('playing');
      if (rowElement) rowElement.classList.remove('is-playing');
      return;
    }

    window.speechSynthesis.cancel();
    const clean = text.replace(/[\(\)\/\"]/g, '').trim();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'de-DE';
    utter.rate = this.playbackSpeed;

    utter.onend = () => {
      if (btnElement) btnElement.classList.remove('playing');
      if (rowElement) rowElement.classList.remove('is-playing');
    };

    utter.onerror = () => {
      if (btnElement) btnElement.classList.remove('playing');
      if (rowElement) rowElement.classList.remove('is-playing');
    };

    window.speechSynthesis.speak(utter);
  }

  switchView(viewName) {
    document.getElementById('tableView').style.display = viewName === 'table' ? 'block' : 'none';
    document.getElementById('flashcardsView').style.display = viewName === 'flashcards' ? 'block' : 'none';
    this.updateView();
  }

  prevCard() {
    const items = this.getFilteredItems();
    this.flashcardIndex--;
    if (this.flashcardIndex < 0) this.flashcardIndex = items.length - 1;
    this.renderFlashcard(items);
  }

  nextCard() {
    const items = this.getFilteredItems();
    this.flashcardIndex++;
    if (this.flashcardIndex >= items.length) this.flashcardIndex = 0;
    this.renderFlashcard(items);
  }

  flipCard() {
    document.getElementById('activeFlashcard').classList.toggle('flipped');
  }

  setupEventListeners() {
    // Already setup in setupDOM
  }

  setupShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        if (e.key === 'Escape') {
          e.target.blur();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
        return;
      }

      if (this.currentView === 'flashcards') {
        if (e.code === 'Space') {
          e.preventDefault();
          this.flipCard();
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          this.nextCard();
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          this.prevCard();
        } else if (e.key.toLowerCase() === 'a') {
          this.playFlashcardAudio('word');
        } else if (e.key.toLowerCase() === 's') {
          this.playFlashcardAudio('sentence');
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new DeutschImBlickApp();
});
