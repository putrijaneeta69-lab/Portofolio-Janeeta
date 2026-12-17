// ============================================================================
// 1. DATA DUMMY & KONFIGURASI AWAL (LANGSUNG JALAN TANPA SERVER)
// ============================================================================

const DUMMY_PORTFOLIOS = [
  {
    id: '1',
    title: 'Rute Gowes Pagi: Jalur Taman Kota ke Alun-Alun',
    category: 'Rute Gowes',
    summary: 'Jalur santai sepanjang 12 km dengan aspal mulus, minim tanjakan, dan banyak spot teduh untuk istirahat pagi.',
    content:
      'Berangkat pukul 06.00 WIB dari gerbang Taman Kota menyusuri jalur hijau menuju Alun-Alun. Total jarak tempuh sekitar 12 km dengan elevasi landai sehingga cocok untuk gowes santai sambil menikmati udara pagi.\n\nTips rute:\n- Gunakan ban dengan tekanan optimal karena ada beberapa sambungan paving block.\n- Spot istirahat terbaik ada di kilometer 7 dekat taman air mancur.\n- Waktu tempuh rata-rata 40-50 menit dengan kecepatan santai.',
    image_url: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-12-10T06:30:00Z'
  },
  {
    id: '2',
    title: 'Playlist Gowes Sore: Lo-Fi & Indie Upbeat',
    category: 'Playlist Musik',
    summary: 'Kumpulan lagu bertempo sedang hingga upbeat yang bikin kayuhan tetap stabil dan pikiran rileks di jalan.',
    content:
      'Mendengarkan musik dengan tempo yang pas (sekitar 100-120 BPM) sangat membantu menjaga ritme kayuhan saat bersepeda sore keliling kota.\n\nDaftar putar andalan:\n1. Morning Ride — Indie Pop Instrumental\n2. City Breeze — Lo-Fi Beats\n3. Sunset Pedal — Acoustic Chill\n4. Neon Street — Synth Pop Ringan\n\nCatatan keselamatan: Gunakan satu sisi earphone atau mode transparency agar tetap waspada terhadap kondisi lalu lintas sekitar.',
    image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-12-11T16:45:00Z'
  },
  {
    id: '3',
    title: 'Pit Stop Camilan: Tahu Crispy & Es Teh Kampung',
    category: 'Rekomendasi Camilan',
    summary: 'Warung sederhana di sudut jalan pulang yang jadi tempat favorit menutup sesi gowes dengan camilan hangat.',
    content:
      'Setelah menempuh belasan kilometer, berburu camilan enak adalah penutup wajib. Warung tenda di dekat taman sudut kota menyajikan tahu crispy dadakan dengan bumbu balado ringan dan es teh manis yang segar.\n\nUlasan singkat:\n- Harga ramah kantong pelajar.\n- Tersedia area parkir sepeda yang mudah diawasi.\n- Paling enak dinikmati pukul 17.00 WIB sebelum matahari terbenam.',
    image_url: '',
    created_at: '2026-12-12T17:15:00Z'
  }
];

// Simulasi kredensial login dummy untuk pengetesan lokal sebelum integrasi Supabase Auth
const DUMMY_ADMIN_CREDENTIALS = {
  email: 'admin@janeeta.dev',
  password: 'admin123'
};

const STORAGE_KEYS = {
  PORTFOLIOS: 'janeeta_cms_portfolios',
  SESSION: 'janeeta_cms_dummy_session'
};

const FALLBACK_IMAGE_URL = 'https://placehold.co/600x400';

// ============================================================================
// 2. KONFIGURASI SUPABASE
// ============================================================================

// TODO: INTEGRASI SUPABASE — Isi dengan URL dan Anon Key proyek Supabase kamu, lalu ubah USE_SUPABASE menjadi true
const SUPABASE_URL = 'https://ybfimbcwqolvaazhhxdc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_vVGF_HOueYCYOFsQOStt3A_yPboDcUc';
const USE_SUPABASE = false;

let supabaseClient = null;
if (USE_SUPABASE && typeof window.supabase !== 'undefined') {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// ============================================================================
// 3. HELPER PENYIMPANAN DUMMY LOKAL & UTILITAS GAMBAR
// ============================================================================

function getLocalPortfolios() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PORTFOLIOS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PORTFOLIOS, JSON.stringify(DUMMY_PORTFOLIOS));
      return [...DUMMY_PORTFOLIOS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DUMMY_PORTFOLIOS];
  } catch (error) {
    console.warn('Gagal membaca localStorage, menggunakan data dummy memori:', error);
    return [...DUMMY_PORTFOLIOS];
  }
}

function saveLocalPortfolios(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.PORTFOLIOS, JSON.stringify(items));
  } catch (error) {
    console.warn('Gagal menyimpan ke localStorage:', error);
  }
}

function getSafeImageUrl(imageUrl) {
  const trimmed = typeof imageUrl === 'string' ? imageUrl.trim() : '';
  return trimmed.length > 0 ? trimmed : FALLBACK_IMAGE_URL;
}

function attachImageFallback(imgElement) {
  imgElement.onerror = function handleImageError() {
    this.onerror = null;
    this.src = FALLBACK_IMAGE_URL;
  };
}

// ============================================================================
// 4. FUNGSI ASYNC DATA & AUTENTIKASI (SIAP INTEGRASI SUPABASE)
// ============================================================================

/**
 * Mengambil seluruh daftar konten portofolio (diurutkan terbaru).
 */
async function fetchPortfolios() {
  if (USE_SUPABASE && supabaseClient) {
    // TODO: INTEGRASI SUPABASE — Query SELECT dari tabel portfolios
    const { data, error } = await supabaseClient
      .from('portfolios')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return data || [];
  }

  // TODO: INTEGRASI SUPABASE — Ganti blok dummy di bawah dengan pemanggilan Supabase di atas
  const items = getLocalPortfolios();
  return items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

/**
 * Menambahkan konten portofolio baru ke database.
 */
async function createPortfolio(payload) {
  if (USE_SUPABASE && supabaseClient) {
    // TODO: INTEGRASI SUPABASE — Query INSERT ke tabel portfolios
    const { data, error } = await supabaseClient
      .from('portfolios')
      .insert([
        {
          title: payload.title,
          category: payload.category,
          summary: payload.summary,
          content: payload.content,
          image_url: payload.image_url || null
        }
      ])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  // TODO: INTEGRASI SUPABASE — Ganti blok dummy di bawah dengan Supabase INSERT
  const items = getLocalPortfolios();
  const newItem = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title: payload.title,
    category: payload.category,
    summary: payload.summary,
    content: payload.content,
    image_url: payload.image_url || '',
    created_at: new Date().toISOString()
  };

  items.unshift(newItem);
  saveLocalPortfolios(items);
  return newItem;
}

/**
 * Menghapus konten portofolio berdasarkan ID.
 */
async function deletePortfolio(id) {
  if (USE_SUPABASE && supabaseClient) {
    // TODO: INTEGRASI SUPABASE — Query DELETE pada tabel portfolios
    const { error } = await supabaseClient
      .from('portfolios')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  // TODO: INTEGRASI SUPABASE — Ganti blok dummy di bawah dengan Supabase DELETE
  const items = getLocalPortfolios();
  const filtered = items.filter((item) => String(item.id) !== String(id));
  saveLocalPortfolios(filtered);
  return true;
}

/**
 * Mengecek sesi autentikasi admin yang sedang aktif.
 */
async function checkAuthSession() {
  if (USE_SUPABASE && supabaseClient) {
    // TODO: INTEGRASI SUPABASE — Ambil sesi user dari Supabase Auth
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      throw new Error(error.message);
    }
    return data.session ? data.session.user : null;
  }

  // TODO: INTEGRASI SUPABASE — Ganti pengecekan sesi dummy di bawah dengan Supabase Auth
  try {
    const rawSession = localStorage.getItem(STORAGE_KEYS.SESSION);
    return rawSession ? JSON.parse(rawSession) : null;
  } catch (error) {
    return null;
  }
}

/**
 * Melakukan login admin menggunakan email & password.
 */
async function loginAdmin(email, password) {
  if (USE_SUPABASE && supabaseClient) {
    // TODO: INTEGRASI SUPABASE — Login menggunakan signInWithPassword
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(error.message);
    }
    return data.user;
  }

  // TODO: INTEGRASI SUPABASE — Ganti simulasi login dummy di bawah dengan Supabase Auth
  if (
    email.trim().toLowerCase() === DUMMY_ADMIN_CREDENTIALS.email &&
    password === DUMMY_ADMIN_CREDENTIALS.password
  ) {
    const dummyUser = { email: DUMMY_ADMIN_CREDENTIALS.email };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(dummyUser));
    return dummyUser;
  }

  throw new Error('Email atau password tidak sesuai.');
}

/**
 * Melakukan logout admin dan menghapus sesi aktif.
 */
async function logoutAdmin() {
  if (USE_SUPABASE && supabaseClient) {
    // TODO: INTEGRASI SUPABASE — Logout dari Supabase Auth
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  // TODO: INTEGRASI SUPABASE — Ganti penghapusan sesi dummy dengan Supabase signOut
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  return true;
}

// ============================================================================
// 5. LOGIKA HALAMAN PUBLIK (index.html)
// ============================================================================

function openDetailModal(item) {
  const modal = document.getElementById('detail-modal');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');

  if (!modal || !modalImage || !modalCategory || !modalTitle || !modalBody) {
    return;
  }

  attachImageFallback(modalImage);
  modalImage.src = getSafeImageUrl(item.image_url);
  modalImage.alt = item.title;
  modalCategory.textContent = item.category;
  modalTitle.textContent = item.title;
  modalBody.textContent = item.content;

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
  const modal = document.getElementById('detail-modal');
  if (!modal) {
    return;
  }
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

function createPortfolioCard(item) {
  const card = document.createElement('article');
  card.className = 'card portfolio-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Baca detail ${item.title}`);

  const img = document.createElement('img');
  img.className = 'portfolio-card-image';
  img.alt = item.title;
  attachImageFallback(img);
  img.src = getSafeImageUrl(item.image_url);

  const body = document.createElement('div');
  body.className = 'portfolio-card-body';

  const categoryBadge = document.createElement('span');
  categoryBadge.className = 'badge';
  categoryBadge.textContent = item.category;

  const title = document.createElement('h3');
  title.className = 'portfolio-card-title';
  title.textContent = item.title;

  const summary = document.createElement('p');
  summary.className = 'portfolio-card-summary';
  summary.textContent = item.summary;

  body.appendChild(categoryBadge);
  body.appendChild(title);
  body.appendChild(summary);

  card.appendChild(img);
  card.appendChild(body);

  card.addEventListener('click', () => openDetailModal(item));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetailModal(item);
    }
  });

  return card;
}

async function renderPublicPortfolios() {
  const grid = document.getElementById('portfolio-grid');
  const emptyState = document.getElementById('empty-state');

  if (!grid || !emptyState) {
    return;
  }

  try {
    const portfolios = await fetchPortfolios();
    grid.innerHTML = '';

    if (portfolios.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    portfolios.forEach((item) => {
      grid.appendChild(createPortfolioCard(item));
    });
  } catch (error) {
    console.error('Gagal memuat konten portofolio:', error);
    emptyState.textContent = 'Terjadi kesalahan saat memuat daftar konten.';
    emptyState.classList.remove('hidden');
  }
}

function initPublicPage() {
  if (document.getElementById('portfolio-grid')) {
    renderPublicPortfolios();
  }

  const closeModalBtn = document.getElementById('close-modal-btn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeDetailModal);
  }

  const modalOverlay = document.getElementById('modal-overlay');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', closeDetailModal);
  }

  if (document.getElementById('detail-modal')) {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeDetailModal();
      }
    });
  }
}

// ============================================================================
// 6. LOGIKA HALAMAN ADMIN MINI CMS (admin.html)
// ============================================================================

function showFeedback(element, message, isError = false) {
  if (!element) {
    return;
  }
  element.textContent = message;
  element.classList.remove('hidden', 'error', 'success');
  element.classList.add(isError ? 'error' : 'success');
}

function hideFeedback(element) {
  if (!element) {
    return;
  }
  element.textContent = '';
  element.classList.add('hidden');
}

function createAdminListItem(item) {
  const row = document.createElement('div');
  row.className = 'admin-list-item';

  const info = document.createElement('div');
  info.className = 'admin-item-info';

  const category = document.createElement('span');
  category.className = 'badge';
  category.textContent = item.category;

  const title = document.createElement('h3');
  title.className = 'admin-item-title';
  title.textContent = item.title;

  const summary = document.createElement('p');
  summary.className = 'admin-item-summary';
  summary.textContent = item.summary;

  info.appendChild(category);
  info.appendChild(title);
  info.appendChild(summary);

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-danger';
  deleteBtn.textContent = 'Hapus';
  deleteBtn.setAttribute('aria-label', `Hapus ${item.title}`);

  deleteBtn.addEventListener('click', async () => {
    const confirmed = window.confirm(`Hapus konten "${item.title}"?`);
    if (!confirmed) {
      return;
    }

    try {
      deleteBtn.disabled = true;
      await deletePortfolio(item.id);
      await renderAdminContentList();
    } catch (error) {
      alert(`Gagal menghapus konten: ${error.message}`);
      deleteBtn.disabled = false;
    }
  });

  row.appendChild(info);
  row.appendChild(deleteBtn);

  return row;
}

async function renderAdminContentList() {
  const listContainer = document.getElementById('admin-content-list');
  const emptyState = document.getElementById('admin-empty-state');

  if (!listContainer || !emptyState) {
    return;
  }

  try {
    const portfolios = await fetchPortfolios();
    listContainer.innerHTML = '';

    if (portfolios.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    portfolios.forEach((item) => {
      listContainer.appendChild(createAdminListItem(item));
    });
  } catch (error) {
    console.error('Gagal memuat daftar konten admin:', error);
    emptyState.textContent = 'Gagal memuat daftar konten.';
    emptyState.classList.remove('hidden');
  }
}

async function updateAdminView() {
  const loginSection = document.getElementById('login-section');
  const cmsDashboard = document.getElementById('cms-dashboard');
  const userEmailLabel = document.getElementById('admin-user-email');

  if (!loginSection || !cmsDashboard) {
    return;
  }

  try {
    const user = await checkAuthSession();

    if (user) {
      loginSection.classList.add('hidden');
      cmsDashboard.classList.remove('hidden');
      if (userEmailLabel) {
        userEmailLabel.textContent = `Masuk sebagai ${user.email || 'Admin'}`;
      }
      await renderAdminContentList();
    } else {
      cmsDashboard.classList.add('hidden');
      loginSection.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Gagal memeriksa sesi login:', error);
    cmsDashboard.classList.add('hidden');
    loginSection.classList.remove('hidden');
  }
}

function initAdminPage() {
  const loginSection = document.getElementById('login-section');
  const cmsDashboard = document.getElementById('cms-dashboard');

  if (!loginSection || !cmsDashboard) {
    return;
  }

  // Auth Guard wajib dijalankan saat halaman admin dibuka
  updateAdminView();

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const emailInput = document.getElementById('login-email');
      const passwordInput = document.getElementById('login-password');
      const loginError = document.getElementById('login-error');
      const loginBtn = document.getElementById('login-btn');

      if (!emailInput || !passwordInput) {
        return;
      }

      hideFeedback(loginError);

      try {
        if (loginBtn) {
          loginBtn.disabled = true;
        }
        await loginAdmin(emailInput.value, passwordInput.value);
        loginForm.reset();
        await updateAdminView();
      } catch (error) {
        showFeedback(loginError, error.message || 'Gagal masuk.', true);
      } finally {
        if (loginBtn) {
          loginBtn.disabled = false;
        }
      }
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await logoutAdmin();
        await updateAdminView();
      } catch (error) {
        alert(`Gagal logout: ${error.message}`);
      }
    });
  }

  const addContentForm = document.getElementById('add-content-form');
  if (addContentForm) {
    addContentForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const titleInput = document.getElementById('content-title');
      const categoryInput = document.getElementById('content-category');
      const imageUrlInput = document.getElementById('content-image-url');
      const summaryInput = document.getElementById('content-summary');
      const bodyInput = document.getElementById('content-body');
      const formFeedback = document.getElementById('form-feedback');
      const submitBtn = document.getElementById('submit-content-btn');

      if (!titleInput || !categoryInput || !imageUrlInput || !summaryInput || !bodyInput) {
        return;
      }

      hideFeedback(formFeedback);

      const payload = {
        title: titleInput.value.trim(),
        category: categoryInput.value.trim(),
        image_url: imageUrlInput.value.trim(),
        summary: summaryInput.value.trim(),
        content: bodyInput.value.trim()
      };

      if (!payload.title || !payload.category || !payload.summary || !payload.content) {
        showFeedback(formFeedback, 'Judul, kategori, ringkasan, dan isi lengkap wajib diisi.', true);
        return;
      }

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
        }
        await createPortfolio(payload);
        addContentForm.reset();
        showFeedback(formFeedback, 'Konten baru berhasil disimpan.', false);
        await renderAdminContentList();
      } catch (error) {
        showFeedback(formFeedback, `Gagal menyimpan konten: ${error.message}`, true);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
        }
      }
    });
  }
}

// ============================================================================
// 7. INISIALISASI HALAMAN
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initPublicPage();
  initAdminPage();
});
