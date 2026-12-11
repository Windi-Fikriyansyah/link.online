export interface CategoryOption {
  id: string;
  label: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductRequestBanner {
  title: string;
  description: string;
  buttonLabel: string;
  whatsappUrl: string;
}

export interface ProductDetail {
  slug: string;
  featured: boolean;
  category: string;
  categoryLabel: string;
  image: string;
  imageAlt: string;
  badge?: string;
  meta: string;
  rating: string;
  title: string;
  description: string;
  longDescription: string;
  price: string;
  originalPrice?: string;
  buttonLabel: string;
  ctaModalLabel: string;
  whatsappOrderUrl?: string;
  highlights: string[];
  requestBanner?: ProductRequestBanner;
  specs: ProductSpec[];
  faqs: ProductFaq[];
}

export const creatorProfile = {
  pageTitle: 'Webkite — Aplikasi & Jasa Digital',
  name: 'Webkite',
  handle: '@webkite.id · Game Localization & Dev',
  bio: 'Pengembang aplikasi translate game berbasis game localization serta layanan jasa pembuatan website dan aplikasi custom sesuai kebutuhanmu.',
  shareUrl: 'https://lynk.id/webkite',
  footerDomain: 'lynk.id/webkite',
  footerPaymentNote: 'Pembayaran instan via QRIS, Transfer Bank & E-Wallet',
  bannerImage: '/images/banner.jpg',
  bannerAlt: 'Meja kerja kreatif Webkite',
  avatarImage: '/images/profile.jpg',
  avatarAlt: 'Logo profil Webkite',
};

export const categories: CategoryOption[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'aplikasi', label: 'Aplikasi' },
  { id: 'jasa', label: 'Jasa' },
];

export const allProducts: ProductDetail[] = [
  {
    slug: 'aplikasi-translate-game',
    featured: true,
    category: 'aplikasi',
    categoryLabel: 'Aplikasi',
    image: '/images/product-translate-game.jpg',
    imageAlt: 'Aplikasi Translate Game dengan Game Localization',
    badge: 'Produk Unggulan',
    meta: 'Aplikasi · Game Localization',
    rating: '4.9',
    title: 'Aplikasi Translate Game (Game Localization)',
    description:
      'Bantu terjemahkan teks dan dialog game secara rapi, konsisten, dan cepat menggunakan sistem game localization.',
    longDescription:
      'GameLinggo adalah aplikasi desktop khusus game localization yang dirancang untuk menerjemahkan file teks, UI, dan dialog game secara terstruktur. Mendukung deteksi otomatis hingga 20 game engine populer, dilengkapi Translation Memory (TM), Glossary, Regex Rules, hingga Save Editor.',
    price: 'Rp 149.000',
    originalPrice: 'Rp 249.000',
    buttonLabel: 'Beli Sekarang',
    ctaModalLabel: 'Bayar & Unduh Otomatis',
    highlights: [
      'Deteksi otomatis hingga 20 game engine (Unreal Engine, Unity, RPG Maker, dll.)',
      'Manajemen unit teks lengkap dengan status terjemahan & pencarian cepat',
      'Dilengkapi Translation Memory (TM), Glossary, dan Regex Rules agar istilah konsisten',
      'Dukungan multi-provider terjemahan dan export langsung ke format game asli',
      'Fitur tambahan Save Editor & panduan instalasi lengkap berbahasa Indonesia',
      'Bisa request tambahan game engine via WhatsApp jika belum termasuk 20 engine — akan di-update sesuai permintaan',
    ],
    requestBanner: {
      title: 'Game kamu belum masuk di 20 engine?',
      description:
        'Kamu bisa minta tambahkan atau langsung chat ke WhatsApp kami. Engine atau format game yang kamu butuhkan akan kami update sesuai permintaan.',
      buttonLabel: 'Request via WhatsApp',
      whatsappUrl:
        'https://wa.me/6289678386070?text=Halo%20Webkite%2C%20saya%20ingin%20request%20tambahan%20engine%20game%20untuk%20Aplikasi%20Translate%20Game',
    },
    specs: [
      { label: 'Platform', value: 'Windows Desktop' },
      { label: 'Format File', value: 'Installer' },
      { label: 'Lisensi', value: 'Sekali Bayar · Selamanya' },
      { label: 'Pembaruan', value: 'Gratis Update Minor' },
    ],
    faqs: [
      {
        question: 'Game engine apa saja yang didukung?',
        answer:
          'Aplikasi mendeteksi otomatis hingga 20 game engine termasuk Unreal Engine (.locres/.pak), Unity, RPG Maker, Ren’Py, dan berbagai format localization standar.',
      },
      {
        question: 'Apakah perlu langganan bulanan?',
        answer:
          'Tidak. Pembelian bersifat sekali bayar untuk akses selamanya, dan sudah tersedia opsi provider terjemahan gratis bawaan maupun API kustom.',
      },
      {
        question: 'Bagaimana cara mendapatkan file setelah membayar?',
        answer:
          'Link unduhan aplikasi beserta panduan penggunaan otomatis dikirim ke email yang kamu masukkan saat checkout.',
      },
    ],
  },
  {
    slug: 'jasa-pembuatan-web-aplikasi',
    featured: false,
    category: 'jasa',
    categoryLabel: 'Jasa',
    image: '/images/product-web-app.jpg',
    imageAlt: 'Jasa Pembuatan Web dan Aplikasi',
    badge: 'Custom Project',
    meta: 'Custom Web & Aplikasi',
    rating: '5.0',
    title: 'Jasa Pembuatan Web & Aplikasi',
    description:
      'Layanan pembuatan website, web app, dan aplikasi custom yang cepat, responsif, dan sesuai kebutuhan bisnismu.',
    longDescription:
      'Webkite membantu kamu membangun website company profile, landing page produk, toko online, dashboard internal, hingga aplikasi desktop dan mobile custom. Setiap proyek dikerjakan dengan arsitektur kode yang bersih, tampilan modern yang responsif di semua ukuran layar, serta pendampingan penuh dari tahap perencanaan hingga rilis.',
    price: 'Mulai Rp 500.000',
    buttonLabel: 'Pesan',
    ctaModalLabel: 'Konfirmasi Pemesanan',
    whatsappOrderUrl:
      'https://wa.me/6289678386070?text=Halo%20Webkite%2C%20saya%20tertarik%20dengan%20Jasa%20Pembuatan%20Web%20%26%20Aplikasi',
    highlights: [
      'Desain UI modern, bersih, dan responsif untuk mobile maupun desktop',
      'Teknologi modern & cepat (Astro, Next.js, React, Flutter, Electron, dll.)',
      'Gratis sesi diskusi & perancangan alur fitur sebelum pengerjaan dimulai',
      'Source code rapi, dokumentasi singkat, dan bantuan setup domain/hosting',
      'Termasuk revisi terarah & garansi perbaikan bug pasca rilis',
    ],
    specs: [
      { label: 'Estimasi Waktu', value: '3 – 14 Hari Kerja' },
      { label: 'Cakupan', value: 'Web, Desktop & Mobile' },
      { label: 'Revisi', value: 'Termasuk Revisi Fitur' },
      { label: 'Dukungan', value: 'Konsultasi & Deploy' },
    ],
    faqs: [
      {
        question: 'Bagaimana alur pemesanan jasa pembuatan web/aplikasi?',
        answer:
          'Klik tombol Pesan untuk langsung terhubung ke WhatsApp Webkite. Ceritakan kebutuhan web atau aplikasimu, lalu kami akan mendiskusikan detail fitur, estimasi waktu, dan penawaran harga sebelum pengerjaan dimulai.',
      },
      {
        question: 'Apakah harga Rp 500.000 sudah termasuk hosting & domain?',
        answer:
          'Paket mulai Rp 500.000 mencakup pembuatan landing page/web statis siap deploy. Jika membutuhkan domain khusus, server backend, atau fitur kompleks, biaya akan disesuaikan secara transparan.',
      },
      {
        question: 'Apakah saya mendapatkan source code penuh?',
        answer:
          'Ya, seluruh source code dan aset proyek akan diserahkan sepenuhnya kepada kamu setelah pengerjaan selesai.',
      },
    ],
  },
];

export const featuredProduct = allProducts.find((p) => p.featured) ?? allProducts[0];
export const catalogProducts = allProducts.filter((p) => !p.featured);
