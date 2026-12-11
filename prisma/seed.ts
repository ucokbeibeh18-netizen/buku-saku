import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const templates = [
  {
    id: "seed-workplace-rumor",
    category: "Difitnah/Konflik Luar",
    situationTitle: "Istri merasa difitnah di tempat kerja baru",
    badResponse: "Mungkin kamu salah paham. Coba jangan terlalu dipikirkan.",
    goodResponse:
      "Kedengarannya menyakitkan, apalagi kamu sedang berusaha menyesuaikan diri di tempat baru. Aku percaya pengalamanmu. Kamu ingin aku mendengarkan dulu atau membantu memikirkan langkah berikutnya?",
    traumaExplanation:
      "Meragukan ceritanya dapat terasa seperti pengalaman lamanya diabaikan. Akui perasaannya tanpa harus langsung menyimpulkan siapa yang benar.",
  },
  {
    id: "seed-chat-calm-down",
    category: "Salah Validasi Chat",
    situationTitle: "Terlanjur mengirim pesan “tenangin diri dulu”",
    badResponse: "Tenangin diri dulu. Nanti kita bahas kalau kamu sudah normal.",
    goodResponse:
      "Maaf, pesanku tadi terdengar menyuruhmu diam. Aku ingin memahami, bukan menghindar. Aku ada di sini—kita bisa bicara saat kamu siap.",
    traumaExplanation:
      "Perintah untuk menenangkan diri bisa terdengar meremehkan atau mengulang pengalaman tidak didengarkan. Memperbaiki kata-kata dan menegaskan kehadiran membantu memulihkan rasa aman.",
  },
  {
    id: "seed-blame-husband",
    category: "Difitnah/Konflik Luar",
    situationTitle: "Istri histeris dan menyalahkan suami",
    badResponse: "Kamu selalu menyalahkan aku. Aku juga capek menghadapi ini.",
    goodResponse:
      "Aku dengar kamu sangat terluka dan marah sekarang. Aku ingin memahami bagian yang paling berat buatmu. Aku juga perlu kita bicara tanpa saling menyakiti.",
    traumaExplanation:
      "Membalas dengan tuduhan sering membuat percakapan terasa seperti pertarungan. Validasi emosi tanpa menerima tuduhan yang tidak sesuai, lalu sebutkan batasan dengan tenang.",
  },
  {
    id: "seed-ask-before-advice",
    category: "Salah Validasi Chat",
    situationTitle: "Ingin memberi solusi sebelum ia selesai bercerita",
    badResponse: "Sudah, kamu tinggal lakukan ini saja.",
    goodResponse:
      "Aku ingin mengerti ceritamu sampai selesai. Kamu ingin didengarkan, ditemani, atau memang ingin kita mencari solusi bersama?",
    traumaExplanation:
      "Langsung memberi solusi dapat terasa seperti emosinya dianggap masalah yang harus segera dibereskan, bukan pengalaman yang layak didengarkan.",
  },
  {
    id: "seed-withdrawal",
    category: "Istri Diam/Menarik Diri",
    situationTitle: "Istri diam dan menarik diri setelah konflik",
    badResponse: "Kalau kamu diam terus, aku juga tidak peduli.",
    goodResponse:
      "Aku melihat kamu butuh ruang. Aku tetap peduli dan tidak akan memaksamu bicara. Aku akan ada di ruang sebelah; kabari aku saat siap.",
    traumaExplanation:
      "Ancaman untuk ikut menjauh bisa memperkuat rasa ditinggalkan. Beri ruang dengan jelas, tanpa menghukum atau menuntut respons segera.",
  },
  {
    id: "seed-five-minute-break",
    category: "Batasan Anti-Samsak",
    situationTitle: "Meminta jeda lima menit tanpa memicu takut ditinggalkan",
    badResponse: "Aku pergi saja. Bicara sama kamu percuma.",
    goodResponse:
      "Aku ingin tetap menyelesaikan ini bersamamu. Aku mulai kewalahan dan butuh jeda lima menit. Aku akan kembali pukul 20.15, lalu kita lanjut pelan-pelan.",
    traumaExplanation:
      "Pergi tanpa kepastian waktu dapat terasa seperti ditinggalkan. Sebutkan alasan, durasi, dan kapan akan kembali—lalu tepati janji itu.",
  },
  {
    id: "seed-yelling-boundary",
    category: "Batasan Anti-Samsak",
    situationTitle: "Percakapan mulai berisi bentakan atau hinaan",
    badResponse: "Kamu gila. Tidak ada yang tahan denganmu.",
    goodResponse:
      "Aku ingin mendengarkanmu, tapi aku tidak bisa melanjutkan saat kita saling membentak. Aku akan berhenti sebentar dan kembali bicara saat kita lebih aman.",
    traumaExplanation:
      "Label dan hinaan dapat memperdalam luka serta mengalihkan percakapan dari masalah. Batasan yang sehat berfokus pada perilaku dan keselamatan, bukan menyerang pribadi.",
  },
  {
    id: "seed-family-finances",
    category: "Batasan Anti-Samsak",
    situationTitle: "Tekanan keluarga meminta uang atau keputusan mendadak",
    badResponse: "Keluargamu memang selalu bikin masalah. Terserah kamu saja.",
    goodResponse:
      "Aku tahu tekanan dari keluarga terasa berat. Kita tidak harus memutuskan sekarang. Mari cek kemampuan dan batas keuangan kita bersama sebelum menjawab.",
    traumaExplanation:
      "Menyalahkan keluarga atau menyerahkan semua keputusan dapat membuatnya merasa sendirian. Tegaskan bahwa kalian satu tim dan keputusan tetap punya batas yang aman.",
  },
  {
    id: "seed-workplace-defamation-exhausted",
    category: "Difitnah/Konflik Luar",
    situationTitle:
      "Istri pulang/chat dalam keadaan capek & nangis karena difitnah di tempat kerja",
    badResponse: "Emang fitnahnya apa sih? Coba ceritain detailnya dulu.",
    goodResponse:
      "Aku tau kamu lagi capek dan sakit hati banget hari ini. Nanti pas pulang aku peluk kamu ya. Kamu istirahat aja dulu, nggak usah mikirin apa-apa.",
    traumaExplanation:
      "Meminta detail saat emosi memuncak terasa seperti interogasi, memaksa otak yang lelah untuk 'membuktikan diri tidak bersalah'.",
  },
  {
    id: "seed-chat-apology",
    category: "Salah Validasi Chat",
    situationTitle:
      "Suami terlanjur salah kirim chat yang terkesan menyuruh istri menenangkan diri",
    badResponse:
      "Maksud aku bukan gitu, kamu salah paham. Aku kan cuma pengen...",
    goodResponse:
      "Maaf ya sayang, tadi bahasaku di chat kurang pas. Maksud aku bukan nyuruh kamu beresin emosimu sendirian, aku cuma pengen cepet pulang biar bisa peluk kamu langsung.",
    traumaExplanation:
      "Membela diri atau menjelaskan niat saat istri terluka akan dianggap defensif dan memicu perdebatan panjang.",
  },
  {
    id: "seed-verbal-blame-validation",
    category: "Batasan Anti-Samsak",
    situationTitle:
      "Istri mulai membombardir suami dengan kata-kata kasar/menyalahkan",
    badResponse:
      "Kok kamu malah marah ke aku sih? Aku kan udah usaha ngertiin kamu!",
    goodResponse:
      "Iya, aku minta maaf cara aku tadi nyakitin kamu. Aku di sini temenin kamu, aku nggak ke mana-mana.",
    traumaExplanation:
      "Melawan amarah dengan pembelaan membuat istri merasa tidak didengar dan semakin meningkatkan serangan verbalnya.",
  },
  {
    id: "seed-five-minute-burnout",
    category: "Batasan Anti-Samsak",
    situationTitle:
      "Suami mulai pusing/burnout saat istri histeris >1 jam dan butuh jeda",
    badResponse: "Udah ah aku capek, kita jeda dulu biar sama-sama adem.",
    goodResponse:
      "Aku sayang kamu dan aku dengerin kamu. Aku ke toilet / ambil minum dulu 5 menit ya, habis itu aku langsung balik ke sebelah kamu lagi.",
    traumaExplanation:
      "Kata 'jeda biar adem' sering diterjemahkan oleh penyintas NPD sebagai penolakan atau ancaman ditinggalkan (abandonment).",
  },
  {
    id: "seed-freeze-withdrawal",
    category: "Istri Diam/Menarik Diri",
    situationTitle:
      "Istri diam seribu bahasa / menarik diri setelah ter-trigger",
    badResponse:
      "Kamu kenapa sih diem aja? Ngomong dong biar aku tau salahku apa.",
    goodResponse:
      "Aku di sini ya sayang. Kamu nggak harus cerita sekarang kalau masih capek. Kapan pun kamu siap, aku selalu di pihak kamu.",
    traumaExplanation:
      "Memaksa bicara saat ia sedang membeku (freeze response) menambah tekanan mentalnya.",
  },
  {
    id: "seed-lifelong-scapegoat",
    category: "Difitnah/Konflik Luar",
    situationTitle: "Istri merasa selalu jadi kambing hitam seumur hidupnya",
    badResponse:
      "Yaudah biarin aja, orang kayak gitu nggak usah dipikirin, ikhlasin aja.",
    goodResponse:
      "Pantesan kamu muak banget, dari dulu kamu udah terlalu sering nanggung salah yang bukan perbuatanmu. Wajar banget kalau kamu capek.",
    traumaExplanation:
      "Nasihat 'ikhlasin/jangan dipikirin' terasa menyepelekan luka trauma bertahun-tahun yang sedang ia rasakan.",
  },
  {
    id: "seed-family-origin-pressure",
    category: "Difitnah/Konflik Luar",
    situationTitle:
      "Istri tertekan oleh tuntutan/sikap keluarga asalnya (NPD)",
    badResponse: "Namanya juga orang tua, udah turutin atau ngertiin aja.",
    goodResponse:
      "Kamu nggak salah kalau ngerasa capek sama sikap mereka. Apa pun yang terjadi di luar, rumah ini selalu aman dan ada di pihak kamu.",
    traumaExplanation:
      "Menyuruh korban mengerti pelaku manipulasi mengulang trauma masa kecil di mana perasaannya selalu dikorbankan.",
  },
  {
    id: "seed-validation-learning",
    category: "Batasan Anti-Samsak",
    situationTitle:
      "Istri menuduh suami tidak pernah mau belajar memahaminya",
    badResponse: "Aku udah effort banget lho selama ini, masa kamu nggak liat?",
    goodResponse:
      "Aku ngerti kamu kecewa sama responsku tadi. Aku masih terus belajar biar bisa jadi tempat pulang yang pas buat kamu.",
    traumaExplanation:
      "Mengungkit usaha sendiri saat istri emosi hanya memicu perbandingan siapa yang paling menderita.",
  },
] as const;

const habits = [
  {
    id: "seed-appreciate-small",
    title: "Apresiasi hal kecil hari ini",
    description: "Sampaikan satu hal spesifik yang kamu hargai darinya.",
  },
  {
    id: "seed-listen-first",
    title: "Dengarkan tanpa memberi solusi",
    description: "Tanyakan apakah ia ingin didengarkan atau dibantu mencari jalan.",
  },
  {
    id: "seed-financial-boundary",
    title: "Jaga batasan finansial dari tuntutan luar",
    description: "Bicarakan keputusan uang bersama tanpa tergesa-gesa.",
  },
  {
    id: "seed-gentle-hug",
    title: "Tawarkan pelukan tanpa banyak tanya",
    description: "Minta persetujuan terlebih dahulu dan hormati jawabannya.",
  },
] as const;

async function main() {
  for (const template of templates) {
    await prisma.chatTemplate.upsert({
      where: { id: template.id },
      create: template,
      update: template,
    });
  }

  for (const habit of habits) {
    await prisma.dailyHabit.upsert({
      where: { id: habit.id },
      create: habit,
      update: {
        title: habit.title,
        description: habit.description,
      },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Gagal mengisi data awal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
