(function () {
  var root = document.documentElement,
      red = document.getElementById('red'),
      blu = document.getElementById('blu');

  // === 1. TIM WARNA RED / BLU ===
  function team(t) {
    if (t === 'blu') root.setAttribute('data-team', 'blu');
    else root.removeAttribute('data-team');
    if (red) red.setAttribute('aria-pressed', t !== 'blu');
    if (blu) blu.setAttribute('aria-pressed', t === 'blu');
  }
  if (red) red.addEventListener('click', function () { team('red'); });
  if (blu) blu.addEventListener('click', function () { team('blu'); });

  // === 2. FOTO PROFIL ===
  var frame = document.getElementById('frame'),
      pic = document.getElementById('pic');

  function show(src) {
    if (pic && frame) {
      pic.src = src;
      frame.classList.add('has');
    }
  }
  var def = new Image();
  def.onload = function () {
    if (frame && !frame.classList.contains('has')) show('assets/img/foto-profil.jpg');
  };
  def.src = 'assets/img/foto-profil.jpg';

  try {
    var saved = localStorage.getItem('pf-photo');
    if (saved) show(saved);
  } catch (e) {}

  // === 3. PEMUTAR MUSIK, AUTOPLAY & BACKGROUND VIDEO PER LAGU ===
  var defaultBg = "assets/img/video/bg-1.jpg";
  var bgMedia = document.getElementById("bg-media");
  var bgVideo = document.getElementById("bg-video");

  var dataLagu = [
    {
      judul: "Overcompensate",
      artis: "Twenty One Pilots",
      album: "Clancy (2024)",
      src: "assets/img/audio/Overcompensate.mp3",
      cover: "assets/img/album1.jpg",
      videoBg: "assets/img/video/bg-lagu1 (1).mp4"
    },
    {
      judul: "City Walls",
      artis: "Twenty One Pilots",
      album: "Breach (2025)",
      src: "assets/img/audio/City Walls.mp3",
      cover: "assets/img/album2.jpg",
      videoBg: "assets/img/video/bg-lagu2.mp4"
    },
    {
      judul: "The Contract",
      artis: "Twenty One Pilots",
      album: "Breach (2025)",
      src: "assets/img/audio/The Contract.mp3",
      cover: "assets/img/album3.jpg",
      videoBg: "assets/img/video/bg-lagu3.mp4"
    }
  ];

  var audio = document.getElementById("audio-player");
  var wadahLagu = document.getElementById("daftar-lagu");
  var btnPlay = document.getElementById("btn-play");
  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var progressBar = document.getElementById("progress-lagu");
  var coverBox = document.getElementById("cover-lagu");
  var imgLagu = document.getElementById("img-lagu");
  var vinylIcon = document.getElementById("vinyl-icon");
  var navPlayBtn = document.getElementById("nav-play-btn");
  var navNextBtn = document.getElementById("nav-next-btn");
  var navSongTitle = document.getElementById("nav-song-title");
  var navMusicBox = document.querySelector(".nav-music");
  var indeksLagu = 0;

  function formatWaktu(detik) {
    if (isNaN(detik)) return "0:00";
    var m = Math.floor(detik / 60);
    var s = Math.floor(detik % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  function perbaruiMiniPlayer() {
    if (navSongTitle && dataLagu[indeksLagu]) {
      navSongTitle.textContent = dataLagu[indeksLagu].judul;
    }
  }

  var bgContainer = document.querySelector(".video-bg");
  var timerTransisiBg = null;

  function kembalikanBgAwal() {
    if (timerTransisiBg) clearTimeout(timerTransisiBg);
    if (bgContainer) bgContainer.classList.add("fading");

    timerTransisiBg = setTimeout(function () {
      if (bgVideo) {
        bgVideo.pause();
        bgVideo.style.display = "none";
      }
      if (bgMedia) {
        bgMedia.src = defaultBg;
        bgMedia.style.display = "block";
      }
      if (bgContainer) bgContainer.classList.remove("fading");
    }, 450);
  }

  function tampilkanVideoBg(sumberVideo) {
    if (!bgVideo || !sumberVideo) {
      kembalikanBgAwal();
      return;
    }

    if (timerTransisiBg) clearTimeout(timerTransisiBg);
    if (bgContainer) bgContainer.classList.add("fading");

    timerTransisiBg = setTimeout(function () {
      bgVideo.src = sumberVideo;
      bgVideo.load();
      bgVideo.onerror = function () {
        kembalikanBgAwal();
      };
      bgVideo.style.display = "block";
      if (bgMedia) bgMedia.style.display = "none";

      bgVideo.play().then(function () {
        if (bgContainer) bgContainer.classList.remove("fading");
      }).catch(function () {
        kembalikanBgAwal();
      });
    }, 450);
  }

  function muatLagu(index, autoPlay) {
    if (!audio || !dataLagu[index]) return;
    indeksLagu = index;
    var lagu = dataLagu[index];
    document.getElementById("judul-lagu").textContent = lagu.judul;
    document.getElementById("artis-lagu").textContent = lagu.artis + " • " + lagu.album;
    audio.src = lagu.src;
    perbaruiMiniPlayer();

    if (lagu.cover) {
      imgLagu.src = lagu.cover;
      imgLagu.onerror = function () {
        imgLagu.style.display = "none";
        vinylIcon.style.display = "block";
      };
      imgLagu.onload = function () {
        imgLagu.style.display = "block";
        vinylIcon.style.display = "none";
      };
    } else {
      imgLagu.style.display = "none";
      vinylIcon.style.display = "block";
    }

    document.querySelectorAll(".track-item").forEach(function (el, i) {
      el.classList.toggle("active", i === index);
    });

    if (autoPlay) {
      audio.muted = false;
      audio.play().catch(function () {});
    }
  }

  if (wadahLagu && audio) {
    dataLagu.forEach(function (lagu, index) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track-item" + (index === 0 ? " active" : "");
      btn.innerHTML =
        '<div>' +
          '<span class="track-item-title">' + (index + 1) + '. ' + lagu.judul + '</span>' +
          '<small>' + lagu.artis + ' — ' + lagu.album + '</small>' +
        '</div>' +
        '<span>&#9654;</span>';
      btn.addEventListener("click", function () { muatLagu(index, true); });
      li.appendChild(btn);
      wadahLagu.appendChild(li);
    });

    muatLagu(0, false);
    audio.muted = true;
    audio.play().then(function () {
      audio.muted = false;
    }).catch(function () {
      audio.muted = false;
    });

    function nyalakanSuaraOtomatis() {
      audio.muted = false;
      if (audio.paused) {
        audio.play().catch(function () {});
      }
      if (!audio.paused && !audio.muted) {
        window.removeEventListener("click", nyalakanSuaraOtomatis);
        window.removeEventListener("keydown", nyalakanSuaraOtomatis);
        window.removeEventListener("touchstart", nyalakanSuaraOtomatis);
        window.removeEventListener("pointerdown", nyalakanSuaraOtomatis);
        window.removeEventListener("scroll", nyalakanSuaraOtomatis);
      }
    }

    window.addEventListener("click", nyalakanSuaraOtomatis);
    window.addEventListener("keydown", nyalakanSuaraOtomatis);
    window.addEventListener("touchstart", nyalakanSuaraOtomatis);
    window.addEventListener("pointerdown", nyalakanSuaraOtomatis);
    window.addEventListener("scroll", nyalakanSuaraOtomatis);

    function togglePlay() {
      audio.muted = false;
      if (audio.paused) {
        audio.play().catch(function () {
          alert("File lagu tidak ditemukan. Cek kembali folder assets/img/audio/");
        });
      } else {
        audio.pause();
      }
    }

    if (btnPlay) btnPlay.addEventListener("click", togglePlay);
    if (navPlayBtn) navPlayBtn.addEventListener("click", togglePlay);

    audio.addEventListener("play", function () {
      if (btnPlay) btnPlay.innerHTML = "&#10074;&#10074; PAUSE";
      if (navPlayBtn) navPlayBtn.innerHTML = "&#10074;&#10074;";
      document.getElementById("status-lagu").textContent = "SEDANG DIPUTAR";
      if (coverBox) coverBox.classList.add("spinning");
      if (navMusicBox) navMusicBox.classList.add("playing");

      var laguAktif = dataLagu[indeksLagu];
      tampilkanVideoBg(laguAktif ? laguAktif.videoBg : "");
    });

    audio.addEventListener("pause", function () {
      if (btnPlay) btnPlay.innerHTML = "&#9654; PLAY";
      if (navPlayBtn) navPlayBtn.innerHTML = "&#9654;";
      document.getElementById("status-lagu").textContent = "DIJEDA";
      if (coverBox) coverBox.classList.remove("spinning");
      if (navMusicBox) navMusicBox.classList.remove("playing");

      kembalikanBgAwal();
    });

    function laguBerikutnya() {
      var next = (indeksLagu + 1) % dataLagu.length;
      muatLagu(next, true);
    }

    if (btnPrev) {
      btnPrev.addEventListener("click", function () {
        var prev = (indeksLagu - 1 + dataLagu.length) % dataLagu.length;
        muatLagu(prev, true);
      });
    }
    if (btnNext) btnNext.addEventListener("click", laguBerikutnya);
    if (navNextBtn) navNextBtn.addEventListener("click", laguBerikutnya);
    audio.addEventListener("ended", laguBerikutnya);

    audio.addEventListener("timeupdate", function () {
      if (audio.duration) {
        progressBar.value = (audio.currentTime / audio.duration) * 100;
        document.getElementById("waktu-jalan").textContent = formatWaktu(audio.currentTime);
        document.getElementById("waktu-total").textContent = formatWaktu(audio.duration);
      }
    });

    progressBar.addEventListener("input", function () {
      if (audio.duration) {
        audio.currentTime = (progressBar.value / 100) * audio.duration;
      }
    });
  }

  // === 4. ARTIKEL & MATERI (5 KOTAK + CARD KECIL POP-UP) ===
  var ikonList = {
    sistem: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h7v8l10-12h-7z"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    uiux: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/></svg>',
    catatan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

  var dataArtikel = [
    {
      kategori: "Organisasi (HMSI)",
      tagBanner: "HMSI",
      ikon: "sistem",
      tanggal: "11 OKTOBER 2026",
      waktuBaca: "5 menit baca",
      judul: "Apa itu himpunan mahasiswa sistem informasi (HMSI) dan perannya dalam organisasi kampus",
      ringkasan: "Rangkuman materi partisi 1 mengenai apa itu HMSI, cara kerjanya, serta peranannya dalam organisasi di kampus.",
      isi:
        "<p><strong>Himpunan Mahasiswa Sistem Informasi (HMSI)</strong> adalah organisasi yang bergerak di bidang teknologi informasi dan sistem informasi, bertujuan untuk memperkuat solidaritas dan pengembangan potensi anggota dalam bidang teknologi informasi.</p>" +
        "<ul>" +
          "<li><strong>Visi dan misi:</strong> mewujudkan mahasiswa menjadi mahasiswa yang kreatif, inovatif dan adaptif dapat membangun potensi akademik dan non akademik.</li>" +
          "<li><strong>Manfaat berorganisasi:</strong> pengembangan soft skills dan networking, komunikasi, kepemimpinan, kerja tim.</li>" +
          "<li><strong>Struktur dan peran (badan pengawas):</strong> melakukan pengawasan terhadap kegiatan organisasi.</li>" +
          "<li><strong>Struktur dan peran (dewan pembimbing):</strong> memberikan saran dan arahan kepada pengurus.</li>" +
          "<li><strong>Jaringan Komunikasi:</strong> Infrastruktur penghubung antar perangkat.</li>" +
        "</ul>"
    },

    {
      kategori: "Pengkarderan",
      tagBanner: "Kaderisasi",
      ikon: "web",
      tanggal: "10 OKTOBER 2026",
      waktuBaca: "5 menit baca",
      judul: "Esensi  pengkaderan mahasiswa sistem informasi ",
      ringkasan: "Rangkuman materi partisi 1 mengenai Memahami kaderisasi  untuk mahasiswa sistem informasi.",
      isi:
        "<p>" +
        "<ul>" +
          "<li><strong>kedudukan legalitas partisisi:</strong> pedoman FMIPA UNTAN,buku pedoman HMSI,gerbang partisi.</li>" +
          "<li><strong>syarat kelulusan:</strong>syarat administrasi jurusan dan verifikasi portofolio .</li>" +
          "<li><strong>Gambaran alur:</strong> orientas,pembinaan,evaluasi,pengukuhan.</li>" +
        "</ul>"
    },
  
    {
      kategori: "Budaya kampus",
      tagBanner: "Budaya kampus",
      ikon: "uiux",
      tanggal: "10 OKTOBER2026",
      waktuBaca: "6 menit baca",
      judul: "Budaya kampus dan etika mahasiswa sistem informasi ",
      ringkasan: "Rangkuman materi partisi 1 mengenai pengenalan tentang budaya dan etika mahasiswa sistem informasi di kampus.",
      isi:
        "<p>sistem informaasi adalah perpaduan manusia,data,teknologi,dan prosedur untuk mengolah data menjadi informasi:</p>" +
        "<ul>" +
          "<li><strong>etika:</strong>Etika dalam berkomunikasi, dilingkungan perkuliahan. Dengan memperhatikan sopan santun dalam menyampaikan suatu gagasan, berkomunikasi hanya pada saat jam kerja.</li>" +
        "</ul>"
    },

    {
      kategori: "Public Speaking",
      tagBanner: "Public Speaking",
      ikon: "catatan",
      tanggal: "25 OKTOBER 2026",
      waktuBaca: "5 menit baca",
      judul: "Public Speaking: Seni Berbicara di Depan Umum",
      ringkasan: "Rangkuman materi partisi 2 mengenai cara berbicara di depan umum.",
      isi:
        "<p>Public speaking adalah suatu teknik untuk memengaruhi pendengar didepan khalayak ramai atau didepan umum. Dengan menjaga penampilan yang rapih, tata bahasa yang terstruktur, kontak mata yang dijaga kepada pendengar. Gesture saat berbicara juga sangat penting agar pendengar menjadi nyaman menerima dan percaya atas yang disampaikan oleh pembicara. </p>"

    },

    {
      kategori: "Psikologi",
      tagBanner: "Psikologi ",
      ikon: "sistem",
      tanggal: "25 OKTOBER 2026",
      waktuBaca: "6 menit baca",
      judul: "Kompas pemetaan potensi diri",
      ringkasan: "Rangkuman materi partisi 2 mengenai pemetaan diri mahasiswa sistem informasi.",
      isi:
        "<p><strong>Pentingnya menjaga kesehatan psikologi terutama pada mahasiswa saat masa transisi dari bangku pendidikan tingkat SMA ke Perkuliahan. Karena budaya pembelajarannya sangat berbeda. Seorang mahasiswa sangat mugnkin mengalami stress karena tekanan besar yang didapat ketika perkuliahan. Mengenal diri lebih dalam dengan cara menulis hal-hal yang dialami melalui Kompas Jiwa dengan poin-poin 1. Titik Balik 2. Modal Awal 3. Celah Pertumbuhan 4. Potensi Diri 5. Arah Hidup.</strong></p>"
    }
  ];

  var wadahArtikel = document.getElementById("daftar-artikel");
  var wadahFilter = document.getElementById("filter-kategori");
  var inputCari = document.getElementById("cari-artikel");
  var pesanKosong = document.getElementById("artikel-kosong");
  var kategoriAktif = "Semua";
  var kataKunci = "";

  // Wadah card kecil pop-up di tengah layar (sekaligus merapikan #articleModal jika sudah ada di HTML)
  var modal = document.getElementById("articleModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "articleModal";
    document.body.appendChild(modal);
  }
  modal.style.cssText =
    "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.82);" +
    "display:none;align-items:center;justify-content:center;padding:20px;";

  modal.innerHTML =
    '<div style="position:relative;width:100%;max-width:520px;max-height:80vh;overflow-y:auto;' +
    'background:#0D0B0B;border:1.5px solid #E32626;color:#E32626;padding:24px;font-family:\'Space Mono\',monospace;' +
    'box-shadow:0 14px 45px rgba(0,0,0,0.95);">' +
      '<button type="button" id="closeModal" aria-label="Tutup" style="position:absolute;top:14px;right:14px;' +
      'background:#E32626;color:#0A0909;border:none;width:30px;height:30px;font-weight:700;font-size:1.1rem;cursor:pointer;">&times;</button>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">' +
        '<span id="modalCat" style="background:#E32626;color:#0A0909;font-size:0.72rem;font-weight:700;padding:2px 8px;text-transform:uppercase;"></span>' +
        '<span id="modalDate" style="font-size:0.75rem;opacity:0.8;"></span>' +
      '</div>' +
      '<h2 id="modalTitle" style="font-family:\'Oswald\',sans-serif;font-size:1.45rem;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:14px;padding-right:28px;"></h2>' +
      '<div id="modalContent" style="font-size:0.85rem;line-height:1.65;"></div>' +
    '</div>';

  var closeModalBtn = document.getElementById("closeModal");

  function bukaArtikel(index) {
    var artikel = dataArtikel[index];
    if (!artikel) return;
    document.getElementById("modalCat").textContent = artikel.kategori;
    document.getElementById("modalDate").textContent = artikel.tanggal + " • " + artikel.waktuBaca;
    document.getElementById("modalTitle").textContent = artikel.judul;
    document.getElementById("modalContent").innerHTML = artikel.isi;
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  function tutupArtikel() {
    modal.style.display = "none";
    document.body.style.overflow = "";
  }

  closeModalBtn.addEventListener("click", tutupArtikel);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) tutupArtikel();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.style.display === "flex") tutupArtikel();
  });

  function buatTombolKategori() {
    if (!wadahFilter) return;
    var daftarKategori = ["Semua"];
    dataArtikel.forEach(function (item) {
      if (daftarKategori.indexOf(item.kategori) === -1) daftarKategori.push(item.kategori);
    });

    wadahFilter.innerHTML = "";
    daftarKategori.forEach(function (kat) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill-btn" + (kat === kategoriAktif ? " active" : "");
      btn.textContent = kat;
      btn.addEventListener("click", function () {
        kategoriAktif = kat;
        document.querySelectorAll(".pill-btn").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        tampilkanArtikel();
      });
      wadahFilter.appendChild(btn);
    });
  }

  function tampilkanArtikel() {
    if (!wadahArtikel) return;
    wadahArtikel.innerHTML = "";
    var jumlahTampil = 0;

    dataArtikel.forEach(function (item, index) {
      var cocokKategori = (kategoriAktif === "Semua" || item.kategori === kategoriAktif);
      var teksGabungan = (item.judul + " " + item.ringkasan + " " + item.kategori).toLowerCase();
      var cocokCari = teksGabungan.indexOf(kataKunci) !== -1;

      if (cocokKategori && cocokCari) {
        jumlahTampil++;
        var kartu = document.createElement("button");
        kartu.type = "button";
        kartu.className = "art-card";
        kartu.style.cursor = "pointer";
        kartu.innerHTML =
          '<div class="art-banner">' +
            '<div class="art-banner-top">' +
              '<h3>' + item.judul + '</h3>' +
              '<div class="art-icon">' + (ikonList[item.ikon] || ikonList.catatan) + '</div>' +
            '</div>' +
            '<div class="art-banner-bot">' +
              '<span class="art-brand">PARTISI// SI\'26</span>' +
              '<span class="art-pill-tag">' + item.tagBanner + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="art-body">' +
            '<div class="art-meta-line">' + item.kategori + ' &bull; ' + item.tanggal + '</div>' +
            '<h4>' + item.judul + '</h4>' +
            '<p>' + item.ringkasan + '</p>' +
            '<div class="art-read-time">' + item.waktuBaca + ' &rarr; KLIK UNTUK BACA</div>' +
          '</div>';
        kartu.addEventListener("click", function () { bukaArtikel(index); });
        wadahArtikel.appendChild(kartu);
      }
    });

    if (pesanKosong) pesanKosong.style.display = jumlahTampil === 0 ? "block" : "none";
  }

  if (inputCari) {
    inputCari.addEventListener("input", function (e) {
      kataKunci = e.target.value.toLowerCase().trim();
      tampilkanArtikel();
    });
  }

  buatTombolKategori();
  tampilkanArtikel();
})();