/**
 * ==========================================================================
 * ANGKOT MEDAN FINDER - CORE APPLICATION LOGIC (js/app.js)
 * Author: Muhammad Arief Huda & Team (Karsa Digital)
 * ==========================================================================
 */

let currentLang = 'id';
try { currentLang = localStorage.getItem('lang') || 'id'; } catch { /* mode privat */ }

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.id[key] || key;
}

const I18N = {
  id: {
    nav_home: 'Beranda',
    nav_about: 'Tentang',
    hero_location: 'Kota Medan, Sumatera Utara, Indonesia',
    hero_title: 'Baru di Medan? Naik Angkot Aja',
    hero_subtitle: 'Ketik tempat asal dan tujuanmu. Kami tunjukkan angkot nomor berapa yang dinaiki, di mana naik, pindah, dan turun.',
    search_title: 'Cari Rute Angkot',
    label_origin: 'Dari mana?',
    label_dest: 'Mau ke mana?',
    placeholder_origin: 'Contoh: Stasiun, Sun Plaza, Pinang Baris',
    placeholder_dest: 'Contoh: USU, RS Adam Malik, Istana Maimun',
    btn_search: 'Cari Rute',
    btn_my_location: 'Lokasi saya',
    btn_track: 'Lacak Rute Ini',
    btn_stop_track: 'Berhenti',
    btn_follow: 'Ikuti',
    route_direct: 'Rute Langsung — Tanpa Pindah',
    route_transfer: 'Perlu 1 Kali Pindah',
    route_multi: 'Perlu Beberapa Kali Pindah',
    route_no_result: 'Rute tidak ditemukan — coba halte lain',
    transfer_marker: 'Turun di Sini & Pindah Angkot',
    transfer_at: 'Pindah ke angkot lain di sini',
    stops: 'halte',
    explore_title: 'Semua Trayek Angkot',
    explorer_desc: 'Semua trayek angkot Medan yang tercatat. Ketuk satu trayek untuk melihat halte dan petanya.',
    explorer_search: 'Cari nomor trayek atau nama operator...',
    about_title: 'Tentang AngkotMedan',
    popular_title: 'Rute Populer',
    about_problem: 'Kenapa Sulit Naik Angkot di Medan?',
    about_problem_desc: 'Medan punya lebih dari seratus trayek angkot dari belasan operator. Tidak ada peta rute resmi dan tidak ada satu tempat yang memuat semuanya. Kalau baru pertama kali ke Medan, biasanya harus bertanya ke orang di jalan: naik angkot mana, turun di mana. Situs ini membantu mencarinya sendiri.',
    about_how: 'Cara Pakai',
    about_how1: 'Ketik Asal & Tujuan',
    about_how1_desc: 'Ketik nama tempat, halte, atau jalan, lalu pilih dari saran yang muncul.',
    about_how2: 'Lihat Rute',
    about_how2_desc: 'Sistem langsung kasih tahu angkot mana yang harus dinaiki, berapa kali pindah, dan turun di mana.',
    about_how3: 'Naik Angkot',
    about_how3_desc: 'Kenali angkot dari warna livery dan nomor trayek yang tertera di badan kendaraan.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Setiap angkot punya warna berbeda sesuai operatornya. Kenali warnanya biar gak salah naik.',
    about_data: 'Tentang Data',
    about_data_desc: 'Data trayek dikumpulkan dari sumber publik dan pengamatan di lapangan. Ini bukan data resmi Dishub Kota Medan.',
    about_back: 'Beranda',
    tracking_searching: 'Mencari lokasi...',
    tracking_monitoring: 'Memantau pergerakan',
    btn_back: 'Beranda',
    result_title: 'Rute Ditemukan',
    no_result_title: 'Gak ada rute ditemukan',
    no_result_desc: 'Coba pakai nama halte atau jalan yang lebih umum di sekitar lokasi awal dan tujuanmu.',
    btn_try_again: 'Coba lagi',
    modal_stops: 'Halte yang dilewati'
  },
  en: {
    nav_home: 'Home',
    nav_about: 'About',
    hero_location: 'Medan City, North Sumatra, Indonesia',
    hero_title: 'New in Medan? Just Take Angkot',
    hero_subtitle: 'Just arrived in Medan and don\'t know which angkot to take? Type where you are and where you\'re going — we\'ll show you the exact route. Free, no need to ask anyone.',
    search_title: 'Find Angkot Route',
    label_origin: 'Where from?',
    label_dest: 'Where to?',
    placeholder_origin: 'e.g. Stasiun, Sun Plaza, Pinang Baris',
    placeholder_dest: 'e.g. USU, Adam Malik Hospital, Maimun Palace...',
    btn_search: 'Find Route',
    btn_my_location: 'My location',
    btn_track: 'Track This Route',
    btn_stop_track: 'Stop',
    btn_follow: 'Follow',
    route_direct: 'Direct Route — No Transfer',
    route_transfer: '1 Transfer Needed',
    route_multi: 'Multiple Transfers',
    route_no_result: 'No routes found — try different stops',
    transfer_marker: 'Get Off Here & Switch Angkot',
    transfer_at: 'Change to another angkot here',
    stops: 'stops',
    explore_title: 'All Angkot Routes',
    explorer_desc: 'Explore all 118 angkot routes in Medan. Click a card for details.',
    explorer_search: 'Search by route number or operator...',
    about_title: 'About Angkot Medan Finder',
    popular_title: 'Popular Routes',
    about_problem: 'Why is Angkot in Medan So Confusing?',
    about_problem_desc: 'Medan has 118 angkot routes with 15+ different operators. There\'s no official route map, no complete app. If you\'re new to Medan, you\'re probably wondering: which angkot do I take? where do I get off? how much does it cost? This website helps you find the right route without having to ask strangers.',
    about_how: 'How to Use',
    about_how1: 'Type Origin & Destination',
    about_how1_desc: 'Enter a place name, stop, or landmark. Auto-suggest helps you find the right name.',
    about_how2: 'See Your Route',
    about_how2_desc: 'The system instantly shows which angkot to take, how many transfers, and where to get off.',
    about_how3: 'Ride the Angkot',
    about_how3_desc: 'Recognize the angkot by its livery color and route number on the vehicle.',
    about_livery: 'Livery Color Guide',
    about_livery_desc: 'Each angkot has a different color based on its operator. Learn the colors so you don\'t board the wrong one.',
    about_data: 'About Data',
    about_data_desc: 'Data for 118 routes collected from angkot commuter communities in Medan. Not official from the transport department, but reliable for daily use.',
    about_back: 'Home',
    tracking_searching: 'Searching location...',
    tracking_monitoring: 'Monitoring movement',
    btn_back: 'Home',
    result_title: 'Routes Found',
    no_result_title: 'No routes found',
    no_result_desc: 'Try using a more common stop or street name near your origin and destination.',
    btn_try_again: 'Try again',
    modal_stops: 'Stops & Waypoints'
  },
  btk: {
    nav_home: 'Boru',
    nav_about: 'Angka na',
    hero_location: 'Kota Medan, Sumatera Utara',
    hero_title: 'Parmodal di Medan? Numpak Angkot Ro',
    hero_subtitle: 'Molo parmodal ho medan, sonang au numpak angkot na? Tulis asal ma tujunmu, langsung mantap rute na. Gratis, sonang mitanyaon orang.',
    search_title: 'Hiligar Rute Angkot',
    label_origin: 'Asalma?',
    label_dest: 'Mau donganna?',
    placeholder_origin: 'Contoh: Stasiun, Sun Plaza',
    placeholder_dest: 'Contoh: USU, RS Adam Malik, Istana Maimun...',
    btn_search: 'Hiligar Rute',
    btn_my_location: 'Lokasiku',
    btn_track: 'Tangiang Rute',
    btn_stop_track: 'Padan',
    btn_follow: 'Ikut',
    route_direct: 'Rute Langsung — Ala Pindah',
    route_transfer: 'Pindah 1 Kali',
    route_multi: 'Pindah Banyak Kali',
    route_no_result: 'Rute ala kape — coba halte laen',
    transfer_marker: 'Turun Akka & Pindah Angkot',
    transfer_at: 'Pindah angkot akka',
    stops: 'halte',
    explore_title: 'Kabeh Trayek Angkot',
    explorer_desc: 'Liat kabeh 118 trayek angkot di Medan.',
    explorer_search: 'Hiligar nomor trayek...',
    about_title: 'Angka Angkot Medan Finder',
    popular_title: 'Rute Populer',
    about_problem: 'Aha Na Angkot di Medan Ari Bingung?',
    about_problem_desc: 'Medan dang punya 118 trayek angkot, tapi ala ada peta rute resmi. Molo parmodal ho medan, pasti bingung: numpak angkot na? turun di mana? Website ini bantu ho temukan rute na.',
    about_how: 'Cara Pakai',
    about_how1: 'Tulis Asal ma Tujun',
    about_how1_desc: 'Tulis nama tempat atau halte. Auto-suggest bantu ho nemu.',
    about_how2: 'Liat Rute',
    about_how2_desc: 'Sistem langsung kasih tahu angkot na, pindah berapa kali, turun di mana.',
    about_how3: 'Numpak Angkot',
    about_how3_desc: 'Kenali angkot dari warna livery ma nomor trayek.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Warna livery nunjukkan operator angkot na.',
    about_data: 'Angka Data',
    about_data_desc: 'Data 118 trayek dikumpulkan dari komunitas angkot Medan.',
    about_back: 'Boru',
    tracking_searching: 'Mangalilu lokasi...',
    tracking_monitoring: 'Mamantau gerak',
    btn_back: 'Boru',
    result_title: 'Rute Kappe',
    no_result_title: 'Ala rute kappe',
    no_result_desc: 'Coba pakai nama halte laen.',
    btn_try_again: 'Coba arang',
    modal_stops: 'Daftar Halte'
  },
  jv: {
    nav_home: 'Omah',
    nav_about: 'Babagan',
    hero_location: 'Kutha Medan, Sumatera Lor',
    hero_title: 'Anyar tekan Medan? Numpak Angkot Wae',
    hero_subtitle: 'Tekan Medan durung ngerti numpak angkot apa? Tulis asal lan tujuan, langsung weruh rute sing bener. Gratis, ora perlu takon wong.',
    search_title: 'Golek Rute Angkot',
    label_origin: 'Saka endi?',
    label_dest: 'Menyang endi?',
    placeholder_origin: 'Conto: Stasiun, Sun Plaza',
    placeholder_dest: 'Conto: USU, RS Adam Malik, Istana Maimun...',
    btn_search: 'Golek Rute',
    btn_my_location: 'Lokasiku',
    btn_track: 'Pantau Rute',
    btn_stop_track: 'Mandeg',
    btn_follow: 'Turu',
    route_direct: 'Rute Langsung',
    route_transfer: 'Butuh 1x Pindah',
    route_multi: 'Pindah Pirang-pirang',
    route_no_result: 'Rute ora ketemu',
    transfer_marker: 'Turun & Ganti Angkot',
    transfer_at: 'Ganti angkot ing kene',
    stops: 'halte',
    explore_title: 'Kabeh Trayek Angkot',
    explorer_desc: 'Jelajahi kabeh 118 trayek angkot ing Medan.',
    explorer_search: 'Golek trayek utawa operator...',
    about_title: 'Babagan Angkot Medan Finder',
    popular_title: 'Rute Populer',
    about_problem: 'Kenapa Angkot ing Medan Kebingungan?',
    about_problem_desc: 'Medan duwe 118 trayek angkot. Ora ana peta resmi. Yen anyar tekan Medan, pasti bingung: numpak angkot apa? turun ngendi? Situs iki mbantu golek rute sing bener.',
    about_how: 'Carane Kerja',
    about_how1: 'Ketik Asal & Tujuan',
    about_how1_desc: 'Ketik jeneng panggonan utawa halte.',
    about_how2: 'Deleng Rute',
    about_how2_desc: 'Sistem ngetokake pilihan rute.',
    about_how3: 'Numpak Angkot',
    about_how3_desc: 'Kenali warna angkot.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Warna nuduhake operator.',
    about_data: 'Babagan Data',
    about_data_desc: 'Data dikumpulake saka komunitas angkot Medan.',
    about_back: 'Omah',
    tracking_searching: 'Nggoleki lokasi...',
    tracking_monitoring: 'Ngawasi gerakan',
    btn_back: 'Omah',
    result_title: 'Rute Ketemu',
    no_result_title: 'Ora ana rute',
    no_result_desc: 'Coba nganggo jeneng liyane.',
    btn_try_again: 'Coba maneh',
    modal_stops: 'Daftar Halte'
  },
  ms: {
    nav_home: 'Utama',
    nav_about: 'Tentang',
    hero_location: 'Kota Medan, Sumatera Utara, Indonesia',
    hero_title: 'Baru di Medan? Naik Angkot Saja',
    hero_subtitle: 'Baru sampai di Medan dan tak tahu naik angkot apa? Taip asal & destinasi, terus tahu rute yang betul. Percuma, tak perlu tanya sesiapa.',
    search_title: 'Cari Rute Angkot',
    label_origin: 'Dari mana?',
    label_dest: 'Ke mana?',
    placeholder_origin: 'cth: Stasiun, Sun Plaza, Pinang Baris',
    placeholder_dest: 'cth: USU, Hospital Adam Malik, Istana Maimun...',
    btn_search: 'Cari Rute',
    btn_my_location: 'Lokasi saya',
    btn_track: 'Jejak Rute Ini',
    btn_stop_track: 'Berhenti',
    btn_follow: 'Ikut',
    route_direct: 'Rute Langsung — Tanpa Tukar',
    route_transfer: 'Perlu 1 Kali Tukar',
    route_multi: 'Perlu Beberapa Kali Tukar',
    route_no_result: 'Rute tak dijumpai',
    transfer_marker: 'Turun Sini & Tukar Angkot',
    transfer_at: 'Tukar ke angkot lain di sini',
    stops: 'hentian',
    explore_title: 'Semua Trayek Angkot',
    explorer_desc: 'Jelajah semua 118 trayek angkot di Medan.',
    explorer_search: 'Cari nombor trayek...',
    about_title: 'Tentang Angkot Medan Finder',
    popular_title: 'Rute Popular',
    about_problem: 'Kenapa Sukar Naik Angkot di Medan?',
    about_problem_desc: 'Medan ada 118 trayek angkot. Tak ada peta rasmi. Kalau baru ke Medan, mesti keliru: naik angkot mana? turun mana? Laman ini bantu cari rute yang betul.',
    about_how: 'Cara Guna',
    about_how1: 'Taip Asal & Destinasi',
    about_how1_desc: 'Taip nama tempat atau hentian.',
    about_how2: 'Lihat Rute',
    about_how2_desc: 'Sistem terus bagitahu angkot mana.',
    about_how3: 'Naik Angkot',
    about_how3_desc: 'Kenal warna livery angkot.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Warna livery tunjukkan operator.',
    about_data: 'Tentang Data',
    about_data_desc: 'Data dikumpul dari komunitas angkot Medan.',
    about_back: 'Utama',
    tracking_searching: 'Mencari lokasi...',
    tracking_monitoring: 'Memantau pergerakan',
    btn_back: 'Utama',
    result_title: 'Rute Dijumpai',
    no_result_title: 'Rute tak dijumpai',
    no_result_desc: 'Cuba nama lain.',
    btn_try_again: 'Cuba lagi',
    modal_stops: 'Senarai Hentian'
  },
  min: {
    nav_home: 'Baituo',
    nav_about: 'Tentang',
    hero_location: 'Kota Medan, Sumatera Utara',
    hero_title: 'Baruah ka Medan? Naik Angkot Jo',
    hero_subtitle: 'Baruah ka Medan ka bingung angkot apa nan dinaiki? Tulis asal jo tujuan, langsung tuo rute nan bana. Gratis, taraso tagadang maraso orang.',
    search_title: 'Cariak Rute Angkot',
    label_origin: 'Dari mano?',
    label_dest: 'Mau ka mano?',
    placeholder_origin: 'Contoh: Stasiun, Sun Plaza',
    placeholder_dest: 'Contoh: USU, RS Adam Malik...',
    btn_search: 'Cariak Rute',
    btn_my_location: 'Lokasiku',
    btn_track: 'Pantau Rute',
    btn_stop_track: 'Mancantiang',
    btn_follow: 'Ikuti',
    route_direct: 'Rute Langsung — Tanpa Pindah',
    route_transfer: 'Pindah 1 Kali',
    route_multi: 'Pindah Banyak Kali',
    route_no_result: 'Rute taraso ado',
    transfer_marker: 'Turun Siko & Pindah Angkot',
    transfer_at: 'Pindah angkot lain di siko',
    stops: 'halte',
    explore_title: 'Semua Trayek Angkot',
    explorer_desc: 'Liai semua 118 trayek angkot ka Medan.',
    explorer_search: 'Cariak nomor trayek...',
    about_title: 'Tentang Angkot Medan Finder',
    popular_title: 'Rute Populer',
    about_problem: 'Ado Apo Angkot ka Medan Bingung?',
    about_problem_desc: 'Medan ado 118 trayek angkot. Taraso ado peta resmi. Kalau baruah ka Medan, bingung: naik angkot apo? turun mano? Website ini bantu cariak rute nan bana.',
    about_how: 'Cara Pakai',
    about_how1: 'Tulis Asal jo Tujuan',
    about_how1_desc: 'Tulis namo tempat atau halte.',
    about_how2: 'Liai Rute',
    about_how2_desc: 'Sistem langsung kasih tuo angkot nan apo.',
    about_how3: 'Naik Angkot',
    about_how3_desc: 'Kanali angkot dari warna livery.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Warna livery nunjuangkan operator.',
    about_data: 'Tentang Data',
    about_data_desc: 'Data dikumpuik dari komunitas angkot Medan.',
    about_back: 'Baituo',
    tracking_searching: 'Mancariak lokasi...',
    tracking_monitoring: 'Mamantau gerak',
    btn_back: 'Baituo',
    result_title: 'Rute Ado',
    no_result_title: 'Rute taraso ado',
    no_result_desc: 'Cobaak namo lain.',
    btn_try_again: 'Cobaak dek',
    modal_stops: 'Daftar Halte'
  },
  su: {
    nav_home: 'Imah',
    nav_about: 'Ngeunaan',
    hero_location: 'Kota Medan, Sumatera Utara',
    hero_title: 'Anyar ka Medan? Naik Angkot Wae',
    hero_subtitle: 'Anyar ka Medan teu nyaho naon angkot nu kedah dinaiki? Eusian asal jeung tujuan, langsung terang rute nu leres. Gratis, teu kudu nanya ka jalma.',
    search_title: 'Milarian Rute Angkot',
    label_origin: 'Ti mana?',
    label_dest: 'Ka mana?',
    placeholder_origin: 'Contoh: Stasiun, Sun Plaza',
    placeholder_dest: 'Contoh: USU, RS Adam Malik...',
    btn_search: 'Milarian Rute',
    btn_my_location: 'Lokasi abdi',
    btn_track: 'Pantau Rute',
    btn_stop_track: 'Eureun',
    btn_follow: 'Nutut',
    route_direct: 'Rute Langsung — Teu Pindah',
    route_transfer: 'Pindah 1 Kali',
    route_multi: 'Pindah Loba Kali',
    route_no_result: 'Rute teu kapanggih',
    transfer_marker: 'Turun Di dieu & Pindah Angkot',
    transfer_at: 'Pindah ka angkot lain di dieu',
    stops: 'halte',
    explore_title: 'Sadaya Trayek Angkot',
    explorer_desc: 'Jalajah sadaya 118 trayek angkot di Medan.',
    explorer_search: 'Milarian nomor trayek...',
    about_title: 'Ngeunaan Angkot Medan Finder',
    popular_title: 'Rute Populer',
    about_problem: 'Naha Angkot di Medan Sesepuh?',
    about_problem_desc: 'Medan boga 118 trayek angkot. Teu aya peta resmi. Mun anyar ka Medan, pasti sesepuh: naon angkot nu kedah dinaiki? Turun di mana? Laman ieu ngabantuan milari rute nu leres.',
    about_how: 'Cara Ngunakkeun',
    about_how1: 'Eusian Asal jeung Tujuan',
    about_how1_desc: 'Eusian ngaran tempat atawa halte.',
    about_how2: 'Tingali Rute',
    about_how2_desc: 'Sistem langsung nunjukkeun angkot nu kuduna.',
    about_how3: 'Naik Angkot',
    about_how3_desc: 'Kenali angkot ti warna livery.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Warna livery nunjukkeun operator.',
    about_data: 'Ngeunaan Data',
    about_data_desc: 'Data dikumpulkeun ti komunitas angkot Medan.',
    about_back: 'Imah',
    tracking_searching: 'Milarian lokasi...',
    tracking_monitoring: 'Pantau gerak',
    btn_back: 'Imah',
    result_title: 'Rute Kapanggih',
    no_result_title: 'Teu aya rute',
    no_result_desc: 'Coba ngagunakeun ngaran sanés.',
    btn_try_again: 'Coba deui',
    modal_stops: 'Daptar Halte'
  },
  ace: {
    nav_home: 'U Keu Rumoh',
    nav_about: 'Tentang',
    hero_location: 'Kota Medan, Sumatera Utara',
    hero_title: 'Baro Meugang di Medan? Naik Angkot Mantong',
    hero_subtitle: 'Baro datang ke Medan teu manyangka naik angkot naon? Tulis asal dan tujuan, lheuhna teu trouh ruteu nan jjé. Gratis, teu perlu manyangsa that peuhaba.',
    search_title: 'Ucap Rute Angkot',
    label_origin: 'Keu eman?',
    label_dest: 'Mantong keu?',
    placeholder_origin: 'Contoh: Stasiun, Sun Plaza',
    placeholder_dest: 'Contoh: USU, RS Adam Malik...',
    btn_search: 'Ucap Rute',
    btn_my_location: 'Lokasi ku',
    btn_track: 'Jejak Rute',
    btn_stop_track: 'Teupueh',
    btn_follow: 'Ikot',
    route_direct: 'Ruteu Langsung — Tanpa Pindah',
    route_transfer: 'Pindah 1 Kali',
    route_multi: 'Pindah Banyak Kali',
    route_no_result: 'Ruteu teu ka limput',
    transfer_marker: 'Turun Di Neu & Pindah Angkot',
    transfer_at: 'Pindah angkot laen di neu',
    stops: 'halte',
    explore_title: 'Semua Trayek Angkot',
    explorer_desc: 'Lihat semuo 118 trayek angkot di Medan.',
    explorer_search: 'Ucap nomor trayek...',
    about_title: 'Tentang Angkot Medan Finder',
    popular_title: 'Rute Populer',
    about_problem: 'Hana Pajoh Naik Angkot di Medan?',
    about_problem_desc: 'Medan ada 118 trayek angkot. Teu ada peta resmi. Kunyo baro datang ke Medan, pasti bingong: naik angkot naon? turun di mana? Web sai mimbanh ureueng lheuh ruteu nan tepat.',
    about_how: 'Carong Ngunue',
    about_how1: 'Tulis Asal dan Tujuan',
    about_how1_desc: 'Tulis nyo tempat atau halte.',
    about_how2: 'Lihat Rute',
    about_how2_desc: 'Sistem lon nyoe tanyong angkot naon.',
    about_how3: 'Naik Angkot',
    about_how3_desc: 'Kenali angkot dari warna livery.',
    about_livery: 'Panduan Warna Livery',
    about_livery_desc: 'Warna livery nyoe tanyong operator.',
    about_data: 'Tentang Data',
    about_data_desc: 'Data dikumpul dari komunitas angkot Medan.',
    about_back: 'U Keu Rumoh',
    tracking_searching: 'Mungkhuen lokasi...',
    tracking_monitoring: 'Mantong gerak',
    btn_back: 'U Keu Rumoh',
    result_title: 'Ruteu Ka Limput',
    no_result_title: 'Teu ada ruteu',
    no_result_desc: 'Ucup nyo laen.',
    btn_try_again: 'Ucup balik',
    modal_stops: 'Daftar Halte'
  }
};

function applyLang(lang) {
  currentLang = lang;
  try { localStorage.setItem('lang', lang); } catch { /* mode privat */ }
  document.documentElement.lang = { btk: 'bbc' }[lang] || lang;
  const trans = I18N[lang] || I18N.id;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (trans[key]) {
      el.textContent = trans[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (trans[key]) {
      el.placeholder = trans[key];
    }
  });

  const langLabel = document.getElementById('lang-label');
  if (langLabel) langLabel.textContent = lang.toUpperCase();
}

// ===== DATA =====
// Trayek dan halte diambil dari server saat halaman dibuka. Pencarian rute sendiri
// dikerjakan server (/api/navigate); data ini dipakai untuk daftar trayek dan peta.
let ANGKOT_ROUTES = [];
let STOP_COORDS = {};
let ALL_STOPS = [];
let POPULAR_ROUTES = [];

async function loadData() {
  const res = await fetch("/api/data", { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  ANGKOT_ROUTES = data.routes;
  STOP_COORDS = data.stops;
  ALL_STOPS = Object.keys(data.stops);
  POPULAR_ROUTES = data.popular;
}

function normalize(str) {
  if (!str) return "";
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function getLiveryColor(warna) {
  return LIVERY_COLORS[warna] || LIVERY_COLORS["-"];
}

let currentView = "home";
let searchResults = null;

function switchView(view) {
  currentView = view;
  document.querySelectorAll("[data-view]").forEach(el => {
    const isActive = el.dataset.view === view;
    el.classList.toggle("hidden", !isActive);
  });
  window.scrollTo({ top: 0 });
  if (view !== "result") resultMap?.stop();
  if (view === "home") document.title = HOME_TITLE;
}

// ===== ALAMAT HALAMAN =====
// Hasil pencarian punya alamat sendiri, supaya bisa dibagikan dan tombol Kembali bekerja.
// Koordinat GPS tidak pernah masuk ke alamat; link "Lokasi saya" memakai posisi orang yang membukanya.
const HOME_TITLE = document.title;
let resultUrl = null;

function readPicked(hiddenEl) {
  try { return JSON.parse(hiddenEl.value); } catch { return null; }
}

function searchUrl() {
  const params = new URLSearchParams();
  for (const [key, id] of [["origin", "origin"], ["dest", "dest"]]) {
    params.set(key, document.getElementById(`${id}-input`).value.trim());
    const picked = readPicked(document.getElementById(`${id}-resolved`));
    if (picked && !picked.gps) params.set(`${key}_at`, `${picked.lat.toFixed(5)},${picked.lng.toFixed(5)}`);
  }
  return `/?${params}`;
}

function fillFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (!params.get("origin") || !params.get("dest")) return false;
  for (const key of ["origin", "dest"]) {
    const input = document.getElementById(`${key}-input`), hidden = document.getElementById(`${key}-resolved`);
    const name = params.get(key).slice(0, 120);
    const [lat, lng] = (params.get(`${key}_at`) || "").split(",").map(Number);
    input.value = name;
    hidden.value = "";
    if (lat && lng) setPoint(input, hidden, { name, lat, lng });
  }
  return true;
}

function goHome() {
  if (window.location.search) history.pushState({}, "", "/");
  switchView("home");
}

window.addEventListener("popstate", () => {
  if (!document.getElementById("search-form")) return;
  if (trackingTrip) endTracking();
  const url = window.location.pathname + window.location.search;
  if (!window.location.search) switchView("home");
  else if (searchResults && url === resultUrl) switchView("result");
  else if (fillFromUrl()) performSearch({ push: false });
});

// Titik yang dipilih dari saran atau GPS disimpan di input tersembunyi sebagai JSON {name, lat, lng}.
// Kalau kosong, teks yang diketik dikirim apa adanya dan server yang mencocokkannya.
function readPoint(inputEl, hiddenEl, prefix, params) {
  let picked = null;
  try { picked = hiddenEl.value ? JSON.parse(hiddenEl.value) : null; } catch { picked = null; }
  if (picked && Number.isFinite(picked.lat) && Number.isFinite(picked.lng)) {
    params.set(`${prefix}_lat`, picked.lat);
    params.set(`${prefix}_lng`, picked.lng);
    params.set(`${prefix}_name`, picked.name || inputEl.value.trim());
  } else {
    params.set(prefix, inputEl.value.trim());
  }
}

function setPoint(inputEl, hiddenEl, point) {
  inputEl.value = point.name;
  hiddenEl.value = JSON.stringify({ name: point.name, lat: point.lat, lng: point.lng, gps: point.gps });
}

// ===== LOKASI SAYA =====
const GPS_NAME = "Lokasi saya";
const GPS_STALE_MS = 2 * 60 * 1000;

function nearestStop(lat, lng) {
  let best = null;
  for (const [name, coord] of Object.entries(STOP_COORDS)) {
    const meters = Pantau.metres([lat, lng], coord);
    if (!best || meters < best.meters) best = { name, meters };
  }
  return best;
}

function showGpsStatus(kind, message, retry) {
  const el = document.getElementById("gps-status");
  el.className = `gps-status is-${kind}`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  if (retry) {
    const btn = Object.assign(document.createElement("button"), { type: "button", textContent: "Coba lagi" });
    btn.addEventListener("click", retry);
    el.append(btn);
  }
  el.classList.toggle("hidden", !message);
}

// Isi kolom asal dengan posisi GPS. auto: dijalankan sendiri saat halaman dibuka, jadi diam kalau gagal.
let gpsBusy = false;
async function useMyLocation({ auto = false } = {}) {
  if (gpsBusy) return;
  const input = document.getElementById("origin-input");
  const btn = document.getElementById("geoloc-btn");
  const before = input.value;
  gpsBusy = true;
  btn.disabled = true;
  if (!auto) {
    showSearchError("");
    const asking = (await Lokasi.permission()) === "prompt";
    showGpsStatus("wait", asking ? "Ketuk Izinkan di pesan browser. Lokasimu dipakai sebagai titik awal." : "Mencari posisimu...");
  }
  try {
    const { coords } = await Lokasi.get();
    // Pengguna keburu mengetik tempat lain: ketikannya yang dipakai.
    if (input.value !== before) { showGpsStatus("wait", ""); return; }
    const near = nearestStop(coords.latitude, coords.longitude);
    if (near && near.meters > 30000) {
      showGpsStatus(auto ? "wait" : "warn", auto ? "" : `Posisimu sekitar ${Math.round(near.meters / 1000)} km dari halte angkot Medan terdekat. Ketik nama tempat asalnya saja.`);
      return;
    }
    setPoint(input, document.getElementById("origin-resolved"),
      { name: GPS_NAME, lat: coords.latitude, lng: coords.longitude, gps: Date.now() });
    if (coords.accuracy > 300) showGpsStatus("warn", `Posisinya kurang tepat, bisa meleset ${formatMeters(coords.accuracy)}. Kalau hasilnya aneh, ketik nama tempatnya.`);
    else showGpsStatus("ok", near ? `Posisi didapat, dekat ${near.name}. Rute dimulai dari sini.` : "Posisi didapat.");
  } catch (err) {
    if (auto) return;
    showGpsStatus("warn", Lokasi.MESSAGES[err.kind] || Lokasi.MESSAGES.off, err.kind === "unsupported" ? null : () => useMyLocation());
    if (err.kind === "denied") Lokasi.onGranted(() => useMyLocation());
  } finally {
    gpsBusy = false;
    btn.disabled = false;
  }
}

// Posisi yang diambil beberapa menit lalu diperbarui sebelum mencari, karena orangnya bisa sudah pindah.
async function refreshGpsPoint(inputEl, hiddenEl) {
  let point = null;
  try { point = JSON.parse(hiddenEl.value); } catch { return; }
  if (!point?.gps || Date.now() - point.gps < GPS_STALE_MS) return;
  try {
    const { coords } = await Lokasi.get();
    setPoint(inputEl, hiddenEl, { name: GPS_NAME, lat: coords.latitude, lng: coords.longitude, gps: Date.now() });
  } catch { /* posisi lama masih lebih baik daripada tidak ada */ }
}

function showSearchError(message) {
  const errEl = document.getElementById("search-error");
  if (!errEl) return;
  errEl.textContent = message;
  errEl.classList.toggle("hidden", !message);
}

let searchTurn = 0;
async function performSearch({ push = true } = {}) {
  const turn = ++searchTurn;
  const originInput = document.getElementById("origin-input");
  const destInput = document.getElementById("dest-input");
  if (!originInput.value.trim() || !destInput.value.trim()) {
    showSearchError("Isi dulu tempat asal dan tujuannya, lek.");
    return;
  }
  showSearchError("");

  const originPoint = document.getElementById("origin-resolved");
  const destPoint = document.getElementById("dest-resolved");
  // "Lokasi saya" yang diketik sendiri belum punya koordinat.
  if (!originPoint.value && normalize(originInput.value) === normalize(GPS_NAME)) {
    await useMyLocation();
    if (!originPoint.value) return;
  }

  showLoading(originInput.value.trim(), destInput.value.trim());
  await refreshGpsPoint(originInput, originPoint);
  await refreshGpsPoint(destInput, destPoint);
  const params = new URLSearchParams();
  readPoint(originInput, originPoint, "from", params);
  readPoint(destInput, destPoint, "to", params);
  try {
    const res = await fetch(`/api/navigate?${params}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const found = await res.json();
    if (turn !== searchTurn) return; // sudah ada pencarian yang lebih baru
    searchResults = found;
  } catch {
    if (turn !== searchTurn) return;
    hideLoading();
    switchView("home");
    showSearchError(navigator.onLine === false ? "Kamu sedang offline. Sambungkan internet, lalu cari lagi." : "Server tidak bisa dihubungi. Periksa koneksi internet, lalu cari lagi.");
    return;
  }
  hideLoading();

  // Tempat yang tidak dikenali ditangani di form, supaya pengguna bisa langsung membetulkan ketikannya.
  if (searchResults.reason === "unknown_origin" || searchResults.reason === "unknown_destination") {
    const which = searchResults.reason === "unknown_origin" ? "asal" : "tujuan";
    switchView("home");
    document.getElementById(which === "asal" ? "origin-input" : "dest-input").focus();
    showSearchError(`Tempat ${which} "${searchResults.text}" tidak dikenali. Ketik ulang, lalu pilih salah satu saran yang muncul.`);
    return;
  }
  resultUrl = searchUrl();
  if (push && window.location.pathname + window.location.search !== resultUrl) history.pushState({}, "", resultUrl);
  else history.replaceState({}, "", resultUrl);
  document.title = `${searchResults.from.name} ke ${searchResults.to.name} | AngkotMedan`;
  switchView("result");
  renderResults();
  document.querySelector("#results-container h1")?.focus({ preventScroll: true });
}

function showLoading(origin, dest) {
  const overlay = document.getElementById("loading-overlay");
  const oEl = document.getElementById("loading-origin");
  const dEl = document.getElementById("loading-dest");
  if (oEl) oEl.textContent = origin;
  if (dEl) dEl.textContent = dest;
  if (overlay) overlay.classList.remove("hidden");
}

function hideLoading() {
  const overlay = document.getElementById("loading-overlay");
  if (overlay) overlay.classList.add("hidden");
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function formatMeters(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(1).replace(".", ",")} km` : `${Math.round(m / 10) * 10} m`;
}

// Tempat naik atau turun: halte, atau pinggir jalan yang dilewati angkot.
function spot(point, bold = false) {
  const name = bold ? `<b>${escapeHtml(point.name)}</b>` : point.name;
  return point.stop === false ? `pinggir ${name}` : `halte ${name}`;
}

function formatMinutes(min) {
  if (min < 60) return `${min} mnt`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} jam ${m} mnt` : `${h} jam`;
}

// Pesan saat tidak ada rute: apa yang terjadi dan apa yang bisa dilakukan.
function emptyResultMessage(result) {
  const from = escapeHtml(result.from.name), to = escapeHtml(result.to.name);
  if (result.reason === "walk") {
    return {
      title: "Jalan kaki saja",
      body: `<strong>${from}</strong> dan <strong>${to}</strong> hanya berjarak sekitar ${formatMeters(result.meters)}, kira-kira ${result.minutes} menit jalan kaki. Tidak perlu naik angkot.`,
    };
  }
  if (result.reason === "no_stop_near_origin" || result.reason === "no_stop_near_destination") {
    const place = result.reason === "no_stop_near_origin" ? from : to;
    const near = result.nearest;
    return {
      title: "Tidak ada angkot yang lewat dekat situ",
      body: `Dalam jarak 1 km dari <strong>${place}</strong> tidak ada jalan yang dilewati angkot. Halte terdekat adalah <strong>${escapeHtml(near.name)}</strong>, sekitar ${formatMeters(near.meters)} dari sana. Coba cari dari halte itu.`,
    };
  }
  return {
    icon: "search-x",
    title: "Belum ada rangkaian angkot ke sana",
    body: `Dari <strong>${from}</strong> ke <strong>${to}</strong> tidak ketemu rute dengan paling banyak dua kali pindah angkot. Coba pilih tempat lain di dekat asal atau tujuan.`,
  };
}

function renderResults() {
  const container = document.getElementById("results-container");
  if (!container) return;
  if (!searchResults) { container.innerHTML = ""; return; }
  resultMap?.remove();
  resultMap = null;
  activeTrip = 0;

  const { from, to, itineraries } = searchResults;
  let html = `
    <div class="results-title">
      <h1 tabindex="-1">${escapeHtml(from.name)} ke ${escapeHtml(to.name)}</h1>
      <p class="note">${itineraries.length > 0 ? `${itineraries.length} pilihan rute, yang tercepat di atas.` : "Tidak ada rute angkot untuk perjalanan ini."}</p>
      ${itineraries.length > 0 ? `<button type="button" class="link-btn" id="share-btn"><i data-lucide="share-2"></i><span>Bagikan rute ini</span></button>` : ""}
    </div>`;

  if (itineraries.length === 0) {
    const msg = emptyResultMessage(searchResults);
    html += `
      <div class="empty">
        <h2>${msg.title}</h2>
        <p>${msg.body}</p>
        <button type="button" class="btn" data-home>Cari rute lain</button>
      </div>`;
  } else {
    html += `
      <section class="result-map" aria-label="Peta rute">
        <div class="map-box" id="result-map"></div>
        <div class="map-bar">
          <p id="map-status" aria-live="polite"></p>
          <button type="button" class="btn btn-play" id="play-btn" disabled><i data-lucide="play"></i><span>Putar perjalanan</span></button>
        </div>
      </section>
      <div class="trips">`;
    html += itineraries.map((it, i) => renderItinerary(it, i)).join("");
    html += `<p class="note">Waktu dan jarak adalah perkiraan dari peta jalan, bukan dari kondisi lalu lintas. Angkot tidak punya jadwal tetap, jadi waktu tunggu bisa lebih lama.</p></div>`;
  }

  container.innerHTML = html;
  lucide.createIcons();

  if (itineraries.length > 0) setupResultMap(container, itineraries);
}

async function shareResult(btn) {
  const url = new URL(resultUrl, window.location.origin).href;
  const label = btn.querySelector("span");
  try {
    if (navigator.share) { await navigator.share({ title: document.title, url }); return; }
    await navigator.clipboard.writeText(url);
    label.textContent = "Link disalin";
  } catch (err) {
    if (err.name === "AbortError") return; // pengguna menutup menu bagikan
    label.textContent = "Salin link dari bilah alamat";
  }
  setTimeout(() => { label.textContent = "Bagikan rute ini"; }, 2500);
}

// Satu peta untuk semua pilihan rute: isinya mengikuti pilihan yang sedang dibuka.
let resultMap = null;
let activeTrip = 0;

function setupResultMap(container, itineraries) {
  const status = document.getElementById("map-status");
  const playBtn = document.getElementById("play-btn");
  const summary = () => {
    const rides = itineraries[activeTrip].legs.filter(l => l.type === "ride");
    status.textContent = `Naik ${rides.map(l => l.route.nomor).join(", lalu ")}, turun di ${spot(rides[rides.length - 1].alight)}.`;
  };
  const setPlaying = (on) => {
    playBtn.innerHTML = `<i data-lucide="${on ? "square" : "play"}"></i><span>${on ? "Berhenti" : "Putar perjalanan"}</span>`;
    lucide.createIcons();
    if (!on) summary();
  };
  summary();
  // Pengguna yang meminta gerak dikurangi tetap bisa melihat tiap langkah lewat tombol di daftar langkah.
  if (Peta.calm()) playBtn.classList.add("hidden");

  Peta.mount(document.getElementById("result-map"), {}, (view) => {
    resultMap = view;
    view.showTrip(itineraries[activeTrip]);
    playBtn.disabled = false;
  });

  playBtn.addEventListener("click", () => {
    if (!resultMap) return;
    if (playBtn.textContent.includes("Berhenti")) { resultMap.stop(); resultMap.overview(); setPlaying(false); return; }
    setPlaying(true);
    resultMap.play({
      onLeg: ({ kind, leg }) => {
        status.textContent = kind === "ride"
          ? `Naik angkot ${leg.route.nomor} arah ${leg.towards}, turun di ${spot(leg.alight)}.`
          : `Jalan kaki ${formatMeters(leg.meters)} ke ${leg.to.stop === undefined ? leg.to.name : spot(leg.to)}.`;
      },
      onEnd: () => setPlaying(false),
    }).catch(() => { setPlaying(false); status.textContent = "Angkot 3D tidak bisa dimuat. Periksa koneksi, lalu coba lagi."; });
  });

  container.querySelectorAll("details.trip").forEach(card => {
    card.addEventListener("toggle", () => {
      const index = Number(card.dataset.index);
      if (!card.open || index === activeTrip) return;
      activeTrip = index;
      resultMap?.showTrip(itineraries[index]);
      setPlaying(false);
    });
  });
  container.querySelectorAll("button.step-mark").forEach(btn => {
    btn.addEventListener("click", () => {
      resultMap?.focusLeg(Number(btn.dataset.leg));
      const box = document.getElementById("result-map");
      const top = box.getBoundingClientRect().top;
      if (top < 0) box.scrollIntoView({ block: "center", behavior: Peta.calm() ? "auto" : "smooth" });
    });
  });
}

// Pelat nomor angkot dengan warna badannya: cara orang Medan mengenali angkot di jalan.
// Angkot dua warna digambar terbelah miring.
function platHtml(route, size = "md") {
  const livery = getLiveryColor(route.warna);
  const fill = livery.hex2
    ? `linear-gradient(115deg, ${livery.hex} 0 70%, ${livery.hex2} 70% 100%)`
    : livery.hex;
  return `<span class="plat${size === "lg" ? " plat-lg" : ""}" style="background:${fill};color:${livery.ink}">${escapeHtml(route.nomor)}</span>`;
}

function renderItinerary(it, index) {
  const rides = it.legs.filter(l => l.type === "ride");
  const transferLabel = it.transfers === 0 ? "Langsung, tanpa pindah" : `${it.transfers} kali pindah angkot`;
  const plates = rides.map(l => platHtml(l.route, "lg")).join(`<i data-lucide="chevron-right"></i>`);

  const steps = it.legs.map((leg, i) => {
    if (leg.type === "walk") {
      const isLast = i === it.legs.length - 1;
      const target = isLast ? `ke tujuan, <b>${escapeHtml(leg.to.name)}</b>` : `ke ${spot(leg.to, true)}`;
      const hint = !isLast && leg.to.near ? `, dekat ${escapeHtml(leg.to.near)}` : "";
      return `
        <li class="step step-walk">
          <button type="button" class="step-mark" data-leg="${i}" aria-label="Tunjukkan jalan kaki ini di peta" title="Tunjukkan di peta"><i data-lucide="footprints"></i></button>
          Jalan kaki sekitar <b>${formatMeters(leg.meters)}</b> ${target}${hint}.
          <small>Kira-kira ${leg.minutes} menit</small>
        </li>`;
    }

    const livery = getLiveryColor(leg.route.warna);
    const isTransfer = rides.indexOf(leg) > 0;
    const passed = leg.stops.slice(1, -1);
    const passedHtml = passed.length === 0 ? "" : `
          <details>
            <summary>Lewat ${passed.length} halte</summary>
            <ol>${passed.map(s => `<li>${escapeHtml(s.name)}</li>`).join("")}</ol>
          </details>`;
    return `
        <li class="step">
          <button type="button" class="step-mark" data-leg="${i}" aria-label="Tunjukkan angkot ${escapeHtml(leg.route.nomor)} di peta" title="Tunjukkan di peta"><i data-lucide="bus-front"></i></button>
          <span class="step-label">${isTransfer ? "Pindah angkot di" : "Naik di"} ${escapeHtml(spot(leg.board))}</span>
          <div class="step-ride">${platHtml(leg.route)}<span>Angkot <b>${escapeHtml(leg.route.nomor)}</b> warna ${escapeHtml(livery.label).toLowerCase()}, arah <b>${escapeHtml(leg.towards)}</b></span></div>
          ${leg.board.stop === false ? `<small>Tunggu di sisi jalan yang searah laju angkot, lalu lambaikan tangan.</small>` : ""}
          <div class="step-off">
          Turun di ${spot(leg.alight, true)}${passed.length ? `, setelah lewat ${escapeHtml(passed[passed.length - 1].name)}` : ""}.</div>
          <small>${escapeHtml(leg.route.operator)}, sekitar ${formatMeters(leg.km * 1000)}, kira-kira ${formatMinutes(leg.minutes)}</small>${passedHtml}
        </li>`;
  }).join("");

  // Pilihan tercepat langsung terbuka. Pilihan lain cukup ringkasannya; langkah dan petanya dibuka kalau diketuk.
  return `
    <details class="trip" name="pilihan-rute" data-index="${index}" ${index === 0 ? "open" : ""}>
      <summary>
        <div class="trip-plates">${plates}</div>
        <div class="trip-time">± ${formatMinutes(it.minutes)}</div>
        <div class="trip-meta">
          <span>${index === 0 ? `<span class="best">Paling cepat.</span> ` : ""}${transferLabel}${it.walkMeters > 0 ? `, jalan kaki ${formatMeters(it.walkMeters)}` : ""}</span>
          <span class="trip-toggle"></span>
        </div>
      </summary>
      <div class="trip-body">
        <ol class="steps">
          <li class="step step-start">
            <span class="step-mark"><i data-lucide="map-pin"></i></span>
            Mulai dari <b>${escapeHtml(searchResults.from.name)}</b>
          </li>
          ${steps}
          <li class="step step-end">
            <span class="step-mark"><i data-lucide="flag"></i></span>
            <b>Sampai di ${escapeHtml(searchResults.to.name)}</b>
          </li>
        </ol>
        <div class="trip-actions">
          <button type="button" class="btn track-route-btn" data-index="${index}"><i data-lucide="navigation"></i>Pantau posisi saya di rute ini</button>
        </div>
      </div>
    </details>`;
}

function renderPopularRoutes() {
  const container = document.getElementById("popular-routes");
  if (!container) return;

  container.innerHTML = POPULAR_ROUTES.map(r => `
    <button type="button" class="popular-btn" data-from="${escapeHtml(r.from)}" data-to="${escapeHtml(r.to)}">
      <b>${escapeHtml(r.from)}</b><span>ke</span><b>${escapeHtml(r.to)}</b>
    </button>
  `).join("");

  container.querySelectorAll(".popular-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById("origin-input").value = btn.dataset.from;
      document.getElementById("dest-input").value = btn.dataset.to;
      document.getElementById("origin-resolved").value = "";
      document.getElementById("dest-resolved").value = "";
      performSearch();
    });
  });
}

// Saran saat mengetik: halte angkot dan tempat umum (mal, kampus, rumah sakit) dari server.
// Bisa dipilih dengan sentuhan, tetikus, atau panah atas/bawah lalu Enter.
function setupSuggestions(inputEl, hiddenEl, listEl, { gps = false } = {}) {
  if (!inputEl) return;
  let timer = null;
  let options = [];
  let active = -1;

  Object.entries({ role: "combobox", "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": listEl.id, maxlength: "120" })
    .forEach(([k, v]) => inputEl.setAttribute(k, v));
  listEl.setAttribute("role", "listbox");
  listEl.setAttribute("aria-label", "Saran tempat");

  const close = () => {
    clearTimeout(timer);
    listEl.classList.add("hidden");
    inputEl.setAttribute("aria-expanded", "false");
    inputEl.removeAttribute("aria-activedescendant");
    active = -1;
  };
  const choose = (i) => { options[i].pick(); close(); };
  const highlight = (i) => {
    active = (i + options.length) % options.length;
    [...listEl.children].forEach((el, n) => el.setAttribute("aria-selected", String(n === active)));
    listEl.children[active].scrollIntoView({ block: "nearest" });
    inputEl.setAttribute("aria-activedescendant", listEl.children[active].id);
  };
  const show = (list) => {
    options = list;
    active = -1;
    if (!list.length) { close(); return; }
    listEl.innerHTML = list.map((o, i) => `
      <div class="sugg-item" role="option" aria-selected="false" id="${listEl.id}-${i}">
        <i data-lucide="${o.icon}"></i>
        <span><strong>${escapeHtml(o.name)}</strong><small>${escapeHtml(o.detail)}</small></span>
      </div>`).join("");
    listEl.classList.remove("hidden");
    inputEl.setAttribute("aria-expanded", "true");
    lucide.createIcons();
    // mousedown dicegah supaya kolom tidak kehilangan fokus dan daftar keburu tertutup.
    [...listEl.children].forEach((el, i) => {
      el.addEventListener("mousedown", (e) => e.preventDefault());
      el.addEventListener("click", () => choose(i));
    });
  };
  const offerGps = () => {
    if (gps && !inputEl.value.trim() && !gpsBusy && Lokasi.supported()) {
      show([{ name: GPS_NAME, detail: "Mulai dari posisimu sekarang", icon: "locate-fixed", pick: () => useMyLocation() }]);
    }
  };

  inputEl.addEventListener("input", () => {
    const val = inputEl.value.trim();
    hiddenEl.value = "";
    clearTimeout(timer);
    if (val.length < 2) { close(); offerGps(); return; }
    timer = setTimeout(async () => {
      let places = [];
      try {
        const res = await fetch(`/api/places?q=${encodeURIComponent(val)}`, { signal: AbortSignal.timeout(6000) });
        if (res.ok) places = await res.json();
      } catch { /* tanpa saran, teks tetap bisa dicari */ }
      // Jawaban untuk ketikan lama, atau setelah kolom ditinggalkan, diabaikan.
      if (val !== inputEl.value.trim() || hiddenEl.value || document.activeElement !== inputEl) return;
      show(places.map((p) => ({ name: p.name, detail: p.detail, icon: p.type === "halte" ? "bus-front" : "map-pin", pick: () => setPoint(inputEl, hiddenEl, p) })));
    }, 220);
  });
  inputEl.addEventListener("focus", offerGps);
  inputEl.addEventListener("click", offerGps);
  inputEl.addEventListener("blur", close);
  inputEl.addEventListener("keydown", (e) => {
    const open = !listEl.classList.contains("hidden");
    if (e.key === "Escape") close();
    else if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      highlight(e.key === "ArrowDown" ? active + 1 : active < 0 ? options.length - 1 : active - 1);
    } else if (open && e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(active);
    }
  });
}

// ===== EXPLORER GRID & MODAL (untuk semua-trayek.html) =====
let explorerFilter = "";
let explorerPage = 1;
const EXPLORER_PAGE_SIZE = 12;
let modalMap = null;
let modalTurn = 0;
let modalOpener = null;

function filterRoutes(query) {
  if (typeof ANGKOT_ROUTES === 'undefined') return [];
  return ANGKOT_ROUTES.filter(r => {
    const matchQuery = !query || normalize(`${r.nomor} ${r.operator} ${r.asal} ${r.tujuan} ${r.waypoints.join(" ")}`).includes(normalize(query));
    const matchFilter = !explorerFilter || r.warna.toLowerCase().includes(explorerFilter.toLowerCase());
    return matchQuery && matchFilter;
  });
}

function renderRouteExplorer() {
  const container = document.getElementById("explorer-grid");
  const countEl = document.getElementById("explorer-count");
  if (!container) return;

  const filtered = filterRoutes(document.getElementById("explorer-search")?.value || "");
  const totalPages = Math.ceil(filtered.length / EXPLORER_PAGE_SIZE);
  explorerPage = Math.min(explorerPage, Math.max(1, totalPages));
  const pageRoutes = filtered.slice((explorerPage - 1) * EXPLORER_PAGE_SIZE, explorerPage * EXPLORER_PAGE_SIZE);

  if (countEl) {
    countEl.textContent = filtered.length === 0
      ? "Tidak ada trayek yang cocok. Coba nomor atau nama operator lain."
      : `${filtered.length} trayek`;
  }

  container.innerHTML = pageRoutes.map(r => `
    <button type="button" class="route-row" data-route-id="${escapeHtml(r.id)}">
      ${platHtml(r, "lg")}
      <b>${escapeHtml(r.asal)} ke ${escapeHtml(r.tujuan)}</b>
      <small>${escapeHtml(r.operator)}, ${r.pp ? "pulang-pergi" : "satu arah"}</small>
      <small class="count">${r.waypoints.length} titik</small>
    </button>
  `).join("");

  container.querySelectorAll(".route-row").forEach(row => {
    row.addEventListener("click", () => {
      const route = ANGKOT_ROUTES.find(r => r.id === row.dataset.routeId);
      if (route) openRouteDetail(route);
    });
  });

  renderExplorerPagination(totalPages);
}

function handleExplorerSearch() {
  explorerPage = 1;
  renderRouteExplorer();
}

function renderExplorerPagination(totalPages) {
  const el = document.getElementById("explorer-pagination");
  if (!el) return;
  if (totalPages <= 1) { el.innerHTML = ""; return; }

  let html = `<button type="button" class="page-btn" data-page="${explorerPage - 1}" ${explorerPage === 1 ? "disabled" : ""}>Sebelumnya</button>`;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= explorerPage - 1 && i <= explorerPage + 1)) {
      html += `<button type="button" class="page-btn" data-page="${i}" ${i === explorerPage ? 'aria-current="page"' : ""}>${i}</button>`;
    } else if (i === explorerPage - 2 || i === explorerPage + 2) {
      html += `<span aria-hidden="true">…</span>`;
    }
  }
  html += `<button type="button" class="page-btn" data-page="${explorerPage + 1}" ${explorerPage === totalPages ? "disabled" : ""}>Berikutnya</button>`;
  el.innerHTML = html;

  el.querySelectorAll(".page-btn:not([disabled])").forEach(btn => {
    btn.addEventListener("click", () => {
      explorerPage = parseInt(btn.dataset.page, 10);
      renderRouteExplorer();
      document.getElementById("route-explorer").scrollIntoView({ block: "start" });
    });
  });
}

function openRouteDetail(route) {
  const modal = document.getElementById("route-detail-modal");
  if (!modal) return;
  const wps = route.waypoints;
  const livery = getLiveryColor(route.warna);

  document.getElementById("modal-route-title").innerHTML = `${platHtml(route, "lg")} ${escapeHtml(route.asal)} ke ${escapeHtml(route.tujuan)}`;
  document.getElementById("modal-stats").textContent =
    `${route.operator}. Warna ${livery.label.toLowerCase()}, ${route.pp ? "pulang-pergi" : "satu arah"}, ${wps.length} titik tercatat.`;
  document.getElementById("modal-stops").innerHTML = wps.map(wp => `<li>${escapeHtml(wp)}</li>`).join("");
  document.getElementById("modal-search-btn").onclick = () => {
    window.location.href = `/?origin=${encodeURIComponent(route.asal)}&dest=${encodeURIComponent(route.tujuan)}`;
  };

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  // Selama jendela terbuka, isi halaman di belakangnya tidak bisa difokus.
  modalOpener = document.activeElement;
  document.querySelectorAll("body > header, body > main, body > footer").forEach(el => { el.inert = true; });
  document.getElementById("modal-close").focus();

  const mapEl = document.getElementById("modal-map");
  const mine = ++modalTurn;
  modalMap?.remove();
  modalMap = null;
  const path = fetch(`/api/jalur/${encodeURIComponent(route.id)}`).then(res => (res.ok ? res.json() : null)).catch(() => null);
  Peta.mount(mapEl, {}, async (view) => {
    const line = await path;
    // Jendelanya bisa sudah ditutup atau diganti trayek lain selagi peta dimuat.
    if (mine !== modalTurn) { view.remove(); return; }
    modalMap = view;
    if (line) view.showLine(route, line.path);
  });
}

function closeRouteDetail() {
  const modal = document.getElementById("route-detail-modal");
  if (modal) modal.classList.add("hidden");
  document.body.style.overflow = "";
  document.querySelectorAll("body > header, body > main, body > footer").forEach(el => { el.inert = false; });
  modalOpener?.focus();
  modalTurn++;
  if (modalMap) {
    modalMap.remove();
    modalMap = null;
  }
}

// ===== PANTAU POSISI =====
// Penentuan langkahnya ada di pantau.js. Bagian ini hanya menampilkan.
let trackingMap = null;
let trackingWatchId = null;
let trackingTrip = null;
let trackingLast = null;
let trackingFollow = true;
let trackingQuiet = null;
let trackingAlert = "";
let tracker = null;
let wakeLock = null;

function setFollow(on) {
  trackingFollow = on;
  document.getElementById("tracking-center-btn").classList.toggle("hidden", on || !trackingLast);
}

function setTrackingText(title, detail, tone = "") {
  document.getElementById("tracking-coords").textContent = title;
  document.getElementById("tracking-speed").textContent = detail;
  document.getElementById("track-status").dataset.tone = tone;
}

function startTracking(itinerary) {
  trackingTrip = itinerary;
  trackingLast = null;
  trackingAlert = "";
  tracker = Pantau.createTracker(itinerary.legs);
  history.pushState({ pantau: true }, "", window.location.href);
  switchView("tracking");
  setFollow(true);
  const rides = itinerary.legs.filter(l => l.type === "ride");
  document.getElementById("tracking-route-name").textContent = rides.map(l => `Angkot ${l.route.nomor}`).join(", lalu ");
  document.getElementById("tracking-route-info").textContent = `Turun terakhir di ${spot(rides[rides.length - 1].alight)}. Biarkan halaman ini terbuka selama perjalanan.`;
  updateStepButton("ke-halte");

  Peta.mount(document.getElementById("tracking-map"), { page: false }, (view) => {
    if (trackingTrip !== itinerary) { view.remove(); return; }
    trackingMap = view;
    view.showTrip(itinerary);
    // Peta digeser sendiri: berhenti mengikuti, tombol "Ke posisi saya" muncul untuk kembali.
    view.map.on("dragstart", () => setFollow(false));
    if (trackingLast) moveMe(trackingLast, true);
  });
  startGPSWatch();
  keepAwake();
}

async function startGPSWatch() {
  const trip = trackingTrip;
  if (trackingWatchId !== null) navigator.geolocation.clearWatch(trackingWatchId);
  trackingWatchId = null;
  const retry = document.getElementById("tracking-retry-btn");
  retry.classList.add("hidden");
  if (!Lokasi.supported()) { setTrackingText("Lokasi tidak tersedia", "Browser ini tidak bisa membaca lokasi. Ikuti langkahnya dari daftar rute.", "warn"); return; }

  const asking = (await Lokasi.permission()) === "prompt";
  if (trackingTrip !== trip || !trip) return;
  setTrackingText(asking ? "Ketuk Izinkan di pesan browser" : t("tracking_searching"), asking ? "Lokasimu dipakai untuk memberi tahu kapan harus turun." : "");
  trackingWatchId = navigator.geolocation.watchPosition(onPosition, (err) => {
    // Sinyal yang putus sebentar di tengah jalan tidak perlu menghapus petunjuk yang sedang tampil.
    if (err.code !== 1 && trackingLast) return;
    const kind = Lokasi.kindOf(err);
    setTrackingText(kind === "denied" ? "Izin lokasi diblokir" : "Lokasi belum dapat", Lokasi.MESSAGES[kind], "warn");
    retry.classList.remove("hidden");
    if (kind === "denied") Lokasi.onGranted(() => { if (trackingTrip === trip) startGPSWatch(); });
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}

function moveMe(pos, first = false) {
  const { latitude: lat, longitude: lng, accuracy } = pos.coords;
  trackingMap.setMe(lat, lng, accuracy);
  if (trackingFollow) trackingMap.goTo(lat, lng, first ? 16 : null);
}

function onPosition(pos) {
  if (!tracker) return;
  const first = !trackingLast;
  trackingLast = pos;
  document.getElementById("tracking-retry-btn").classList.add("hidden");
  if (trackingMap) moveMe(pos, first);
  showTrackingState(tracker.update({
    lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, time: pos.timestamp,
  }));
  clearTimeout(trackingQuiet);
  trackingQuiet = setTimeout(() => {
    document.getElementById("tracking-speed").textContent = "Sinyal GPS terputus. Petunjuk di atas dari posisi terakhirmu.";
  }, 30000);
}

function updateStepButton(phase) {
  const btn = document.getElementById("tracking-step-btn");
  const label = { "ke-halte": "Saya sudah naik", naik: "Saya sudah turun", "ke-tujuan": "Saya sudah sampai" }[phase];
  btn.textContent = label || "";
  btn.classList.toggle("hidden", !label);
}

function showTrackingState(state) {
  const { phase, ride, target, meters } = state;
  const place = target.stop === undefined ? target.name : spot(target);
  const Place = place[0].toUpperCase() + place.slice(1);
  const far = meters === null ? "" : formatMeters(meters);
  let title, detail, tone = "", alert = "";

  if (phase === "ke-halte") {
    const take = `angkot ${ride.route.nomor} warna ${getLiveryColor(ride.route.warna).label.toLowerCase()}, arah ${ride.towards}`;
    title = state.waiting ? `Tunggu angkot ${ride.route.nomor} di sini` : `${state.transfer ? "Pindah: jalan" : "Jalan"} ke ${place}${far && `, ${far} lagi`}`;
    detail = state.waiting ? `Naik ${take}.${target.stop === false ? " Lambaikan tangan ke angkotnya." : ""}` : `Di sana naik ${take}.`;
  } else if (phase === "naik") {
    if (state.missed) {
      title = `${Place} sudah lewat ${formatMeters(state.missedBy)}`;
      detail = "Minta berhenti sekarang, lalu jalan kaki balik.";
      tone = alert = "turun";
    } else if (state.off) {
      title = `Angkotmu keluar dari jalur ${ride.route.nomor}`;
      detail = `Tanyakan ke sopir apakah masih lewat ${place}.`;
      tone = "warn"; alert = "keluar";
    } else if (state.alert === "turun") {
      title = `Turun sekarang di ${place}`;
      detail = "Bilang ke sopir untuk berhenti.";
      tone = alert = "turun";
    } else if (state.alert === "siap") {
      title = `Siap-siap turun di ${place}, ${far} lagi`;
      detail = "Siapkan ongkos dan barang bawaanmu.";
      tone = alert = "siap";
    } else {
      title = `${far} lagi turun di ${place}`;
      detail = `Kamu di angkot ${ride.route.nomor} arah ${ride.towards}.`;
    }
  } else if (phase === "ke-tujuan") {
    title = `Jalan kaki ke ${place}${far && `, ${far} lagi`}`;
    detail = "Ikuti garis titik-titik di peta.";
  } else {
    title = `Sampai di ${place}`;
    detail = "Perjalananmu selesai.";
    alert = "sampai";
    if (trackingWatchId !== null) navigator.geolocation.clearWatch(trackingWatchId);
    trackingWatchId = null;
    // Pengatur waktu "sinyal terputus" dimatikan setelah titik terakhir ini selesai diproses.
    setTimeout(() => clearTimeout(trackingQuiet));
  }
  if (state.weak) detail = `Sinyal GPS lemah, bisa meleset ${formatMeters(state.accuracy)}. Petunjuk menunggu sinyal lebih baik.`;
  setTrackingText(title, detail, tone);
  updateStepButton(phase);

  // Getar sekali tiap kali ada hal baru yang perlu diperhatikan.
  const key = alert && `${alert}|${place}`;
  if (key && key !== trackingAlert) navigator.vibrate?.(alert === "turun" ? [300, 120, 300, 120, 300] : 250);
  trackingAlert = key;
}

// Layar tetap menyala selama memantau, supaya GPS tidak berhenti karena HP terkunci.
async function keepAwake() {
  if (!trackingTrip || document.visibilityState !== "visible") return;
  try {
    const lock = await navigator.wakeLock?.request("screen");
    if (trackingTrip) wakeLock = lock; else lock?.release();
  } catch { /* tidak didukung atau baterai hemat */ }
}
document.addEventListener("visibilitychange", keepAwake);

function stopTracking() {
  // Kembali lewat riwayat, supaya tombol Kembali sesudahnya tidak membuka mode pantau lagi.
  if (history.state?.pantau) history.back();
  else { endTracking(); switchView("result"); }
}

function endTracking() {
  if (trackingWatchId !== null) navigator.geolocation.clearWatch(trackingWatchId);
  clearTimeout(trackingQuiet);
  trackingWatchId = null;
  trackingTrip = null;
  tracker = null;
  wakeLock?.release().catch(() => {});
  wakeLock = null;
  trackingMap?.remove();
  trackingMap = null;
}

async function initApp() {
  lucide.createIcons();
  try {
    await loadData();
  } catch {
    showSearchError("Data trayek tidak bisa dimuat. Periksa koneksi internet, lalu muat ulang halaman.");
    const count = document.getElementById("explorer-count");
    if (count) count.textContent = "Data trayek tidak bisa dimuat. Periksa koneksi internet, lalu muat ulang halaman.";
    applyLang(currentLang);
    if (!document.getElementById("search-form")) return;
  }
  document.dispatchEvent(new Event("angkot:data"));
  renderPopularRoutes();

  // Angka di hero diambil dari data, supaya tidak tertinggal saat data berubah.
  const heroStops = document.getElementById("hero-stops-count");
  if (heroStops && ALL_STOPS.length > 0) heroStops.textContent = ALL_STOPS.length;

  applyLang(currentLang);

  const langToggle = document.getElementById('lang-toggle');
  const langDropdown = document.getElementById('lang-dropdown');
  if (langToggle && langDropdown) {
    langToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const hidden = langDropdown.classList.toggle('hidden');
      langToggle.setAttribute('aria-expanded', String(!hidden));
    });
    document.querySelectorAll('.lang-option').forEach(btn => {
      btn.addEventListener('click', () => {
        applyLang(btn.dataset.lang);
        langDropdown.classList.add('hidden');
      });
    });
    const closeLang = () => { langDropdown.classList.add('hidden'); langToggle.setAttribute('aria-expanded', 'false'); };
    document.addEventListener('click', closeLang);
    langDropdown.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeLang(); langToggle.focus(); } });
  }

  setupSuggestions(document.getElementById("origin-input"), document.getElementById("origin-resolved"), document.getElementById("origin-suggestions"), { gps: true });
  setupSuggestions(document.getElementById("dest-input"), document.getElementById("dest-resolved"), document.getElementById("dest-suggestions"));

  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      performSearch();
    });
  }

  const swapBtn = document.getElementById("swap-btn");
  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      const oInput = document.getElementById("origin-input");
      const dInput = document.getElementById("dest-input");
      const oRes = document.getElementById("origin-resolved");
      const dRes = document.getElementById("dest-resolved");
      
      const tempVal = oInput.value; oInput.value = dInput.value; dInput.value = tempVal;
      const tempRes = oRes.value; oRes.value = dRes.value; dRes.value = tempRes;
      showGpsStatus("wait", "");
    });
  }

  const geolocBtn = document.getElementById("geoloc-btn");
  if (geolocBtn) {
    geolocBtn.addEventListener("click", () => useMyLocation());
    document.getElementById("origin-input").addEventListener("input", () => showGpsStatus("wait", ""));
    // Izin sudah pernah diberikan: kolom asal langsung terisi, tidak perlu menekan apa-apa.
    const query = new URLSearchParams(window.location.search);
    if (!query.get("origin") && (await Lokasi.permission()) === "granted" && !document.getElementById("origin-input").value) useMyLocation({ auto: true });
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-home]")) goHome();
    if (e.target.closest("#share-btn")) shareResult(e.target.closest("#share-btn"));
    const trackBtn = e.target.closest(".track-route-btn");
    if (trackBtn && searchResults) {
      startTracking(searchResults.itineraries[Number(trackBtn.dataset.index)]);
    }
  });

  const stopBtn = document.getElementById("tracking-stop-btn");
  if (stopBtn) stopBtn.addEventListener("click", stopTracking);

  const centerBtn = document.getElementById("tracking-center-btn");
  if (centerBtn) {
    centerBtn.addEventListener("click", () => {
      setFollow(true);
      if (trackingLast) trackingMap?.goTo(trackingLast.coords.latitude, trackingLast.coords.longitude, 16);
    });
  }
  document.getElementById("tracking-step-btn")?.addEventListener("click", () => {
    if (tracker) showTrackingState(tracker.advance());
  });
  document.getElementById("tracking-retry-btn")?.addEventListener("click", startGPSWatch);

  const modalClose = document.getElementById("modal-close");
  const modalBackdrop = document.getElementById("modal-backdrop");
  if (modalClose) modalClose.addEventListener("click", closeRouteDetail);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeRouteDetail);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.fullscreenElement && !document.getElementById("route-detail-modal")?.classList.contains("hidden")) closeRouteDetail();
  });

  const countBadge = document.getElementById("route-count-badge");
  if (countBadge && typeof ANGKOT_ROUTES !== 'undefined') {
    countBadge.textContent = ANGKOT_ROUTES.length;
  }

  if (document.getElementById("search-form") && fillFromUrl()) performSearch({ push: false });
}

document.addEventListener("DOMContentLoaded", initApp);