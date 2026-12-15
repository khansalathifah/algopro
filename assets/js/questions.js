/**
 * Bank Soal Latihan Drill & Practice - Percabangan Bahasa C
 * Mata Pelajaran: Informatika Fase E (Kelas X SMA/SMK)
 * Elemen: Berpikir Komputasional
 */

const QUESTION_BANK = {
  level1: {
    id: 'level1',
    number: 1,
    title: 'Level 1 — Melengkapi Sintaks',
    shortTitle: 'Melengkapi Sintaks',
    subtitle: 'Isi bagian rumpang pada struktur if, else if, else, dan operator kondisi Bahasa C.',
    badgeColor: 'indigo',
    questions: [
      {
        id: 'L1-Q1',
        prompt: 'Lengkapi bagian rumpang pada kondisi if agar siswa dengan nilai minimal 75 (lebih besar atau sama dengan 75) dinyatakan lulus.',
        code: `#include <stdio.h>

int main() {
    int nilai = 75;
    if (nilai ___ 75) {
        printf("Selamat, Anda Lulus!\\n");
    }
    return 0;
}`,
        options: ['<=', '>=', '!=', '='],
        correctIndex: 1,
        explanation: 'Operator relasional ">=" berarti "lebih besar atau sama dengan". Karena nilai = 75 memenuhi kondisi 75 >= 75 (true), maka pesan lulus akan dicetak. Operator "=" adalah assignment (penugasan), bukan perbandingan.'
      },
      {
        id: 'L1-Q2',
        prompt: 'Lengkapi kata kunci percabangan Bahasa C yang tepat untuk memeriksa kondisi alternatif kedua setelah blok if.',
        code: `#include <stdio.h>

int main() {
    int suhu = 28;
    if (suhu > 32) {
        printf("Cuaca Panas\\n");
    } ___ (suhu >= 22) {
        printf("Cuaca Sejuk\\n");
    } else {
        printf("Cuaca Dingin\\n");
    }
    return 0;
}`,
        options: ['elseif', 'elif', 'else if', 'if else'],
        correctIndex: 2,
        explanation: 'Dalam Bahasa C, percabangan kondisi alternatif ditulis dengan dua kata terpisah spasi: "else if". Penulisan "elseif" atau "elif" akan menyebabkan compile error di C.'
      },
      {
        id: 'L1-Q3',
        prompt: 'Lengkapi operator perbandingan kesamaan yang benar pada Bahasa C untuk mengecek apakah variabel hari bernilai tepat 7.',
        code: `#include <stdio.h>

int main() {
    int hari = 7;
    if (hari ___ 7) {
        printf("Hari Minggu (Libur)\\n");
    } else {
        printf("Hari Sekolah\\n");
    }
    return 0;
}`,
        options: ['==', '=', ':=', '==='],
        correctIndex: 0,
        explanation: 'Di Bahasa C, operator perbandingan "sama dengan" adalah "==" (dua tanda sama dengan). Tanda "=" tunggal digunakan untuk mengisi nilai ke variabel, sedangkan ":=" dan "===" bukan operator C.'
      },
      {
        id: 'L1-Q4',
        prompt: 'Lengkapi operator logika DAN (AND) yang tepat agar kondisi bernilai benar hanya jika nilai berada pada rentang 75 hingga 89.',
        code: `#include <stdio.h>

int main() {
    int nilai = 82;
    if (nilai >= 75 ___ nilai < 90) {
        printf("Predikat: Baik (B)\\n");
    }
    return 0;
}`,
        options: ['||', '&', 'and', '&&'],
        correctIndex: 3,
        explanation: 'Operator logika AND standar di Bahasa C adalah "&&". Kondisi (82 >= 75 && 82 < 90) mengevaluasi true && true = true. Operator "||" berarti OR, sedangkan "&" adalah bitwise AND.'
      },
      {
        id: 'L1-Q5',
        prompt: 'Lengkapi kata kunci terakhir sebagai pilihan fallback tanpa syarat ketika seluruh kondisi di atasnya bernilai salah (false).',
        code: `#include <stdio.h>

int main() {
    int baterai = 15;
    if (baterai >= 50) {
        printf("Baterai Aman\\n");
    } else if (baterai >= 20) {
        printf("Baterai Sedang\\n");
    } ___ {
        printf("Segera Isi Daya!\\n");
    }
    return 0;
}`,
        options: ['default', 'else', 'else (baterai < 20)', 'otherwise'],
        correctIndex: 1,
        explanation: 'Blok "else" digunakan sebagai jalur cadangan terakhir tanpa syarat kondisi di dalam tanda kurung. Jika kondisi if dan else if bernilai false, program otomatis mengeksekusi blok else.'
      }
    ]
  },

  level2: {
    id: 'level2',
    number: 2,
    title: 'Level 2 — Code Tracing',
    shortTitle: 'Code Tracing',
    subtitle: 'Telusuri alur eksekusi kode Bahasa C dari atas ke bawah dan tentukan output printf yang tercetak.',
    badgeColor: 'teal',
    questions: [
      {
        id: 'L2-Q1',
        prompt: 'Telusuri kode berikut dengan nilai = 88. Output apa yang akan dicetak di layar?',
        code: `#include <stdio.h>

int main() {
    int nilai = 88;
    if (nilai >= 90) {
        printf("Grade A");
    } else if (nilai >= 75) {
        printf("Grade B");
    } else if (nilai >= 60) {
        printf("Grade C");
    } else {
        printf("Remedial");
    }
    return 0;
}`,
        options: ['Grade A', 'Grade BGrade C', 'Grade B', 'Grade C'],
        correctIndex: 2,
        explanation: 'Baris 5 (88 >= 90) bernilai false. Baris 7 (88 >= 75) bernilai true sehingga mencetak "Grade B". Karena memakai struktur else if, kondisi di bawahnya (nilai >= 60) tidak diperiksa lagi dan program langsung keluar dari rangkaian percabangan.'
      },
      {
        id: 'L2-Q2',
        prompt: 'Perhatikan penggunaan dua blok if yang berdiri sendiri. Apa output program jika angka = 12?',
        code: `#include <stdio.h>

int main() {
    int angka = 12;
    if (angka > 5) {
        printf("Besar ");
    }
    if (angka % 2 == 0) {
        printf("Genap");
    } else {
        printf("Ganjil");
    }
    return 0;
}`,
        options: ['Besar Genap', 'Besar ', 'Genap', 'Besar Ganjil'],
        correctIndex: 0,
        explanation: 'Terdapat dua struktur percabangan terpisah. Pada if pertama (12 > 5) bernilai true, mencetak "Besar ". Lalu program lanjut mengecek if kedua (12 % 2 == 0) yang juga true karena sisa bagi 12 oleh 2 adalah 0, sehingga mencetak "Genap". Hasilnya: "Besar Genap".'
      },
      {
        id: 'L2-Q3',
        prompt: 'Telusuri kondisi logika gabungan berikut dengan umur = 17 dan punyaSIM = 0. Apa output yang tercetak?',
        code: `#include <stdio.h>

int main() {
    int umur = 17;
    int punyaSIM = 0;
    if (umur >= 17 && punyaSIM == 1) {
        printf("Boleh Mengemudi");
    } else if (umur >= 17 && punyaSIM == 0) {
        printf("Buat SIM Dulu");
    } else {
        printf("Belum Cukup Umur");
    }
    return 0;
}`,
        options: ['Boleh Mengemudi', 'Belum Cukup Umur', 'Tidak ada output', 'Buat SIM Dulu'],
        correctIndex: 3,
        explanation: 'Pada baris 6, (17 >= 17 && 0 == 1) bernilai true && false = false. Program memeriksa else if di baris 8: (17 >= 17 && 0 == 0) bernilai true && true = true, sehingga mencetak "Buat SIM Dulu".'
      },
      {
        id: 'L2-Q4',
        prompt: 'Perhatikan percabangan bersarang (nested if) berikut. Apa output yang dihasilkan untuk belanja = 150000 dan member = 1?',
        code: `#include <stdio.h>

int main() {
    int belanja = 150000;
    int member = 1;
    if (belanja >= 100000) {
        if (member == 1) {
            printf("Diskon 20 Persen");
        } else {
            printf("Diskon 10 Persen");
        }
    } else {
        printf("Tidak Ada Diskon");
    }
    return 0;
}`,
        options: [
          'Diskon 10 Persen',
          'Diskon 20 Persen',
          'Tidak Ada Diskon',
          'Diskon 20 PersenDiskon 10 Persen'
        ],
        correctIndex: 1,
        explanation: 'Kondisi luar (150000 >= 100000) bernilai true, sehingga eksekusi masuk ke blok if bagian dalam. Kondisi dalam (member == 1) juga true, maka tercetak "Diskon 20 Persen".'
      },
      {
        id: 'L2-Q5',
        prompt: 'Perhatikan operator relasional ">" (lebih besar dari) pada batas nilai berikut. Apa output untuk poin = 50?',
        code: `#include <stdio.h>

int main() {
    int poin = 50;
    if (poin > 80) {
        printf("Emas");
    } else if (poin > 50) {
        printf("Perak");
    } else {
        printf("Perunggu");
    }
    return 0;
}`,
        options: ['Emas', 'Perak', 'Perunggu', 'PerakPerunggu'],
        correctIndex: 2,
        explanation: 'Baris 5 (50 > 80) bernilai false. Baris 7 (50 > 50) juga bernilai false karena operator ">" tidak menyertakan nilai batasnya (50 tidak lebih besar dari 50). Maka program masuk ke blok else dan mencetak "Perunggu".'
      }
    ]
  },

  level3: {
    id: 'level3',
    number: 3,
    title: 'Level 3 — Debugging Logika',
    shortTitle: 'Debugging Logika',
    subtitle: 'Temukan bug logika atau sintaks pada studi kasus kode C berikut, lalu pilih perbaikan yang paling tepat.',
    badgeColor: 'amber',
    questions: [
      {
        id: 'L3-Q1',
        prompt: 'Siswa memasukkan nilai = 95 dan berharap mendapat "Grade A", namun program malah mencetak "Grade C". Perbaikan apa yang tepat?',
        code: `#include <stdio.h>

int main() {
    int nilai = 95;
    if (nilai >= 60) {
        printf("Grade C");
    } else if (nilai >= 75) {
        printf("Grade B");
    } else if (nilai >= 90) {
        printf("Grade A");
    } else {
        printf("Remedial");
    }
    return 0;
}`,
        errorLine: 5,
        options: [
          'Mengurutkan kondisi dari batas tertinggi ke terendah (>= 90, lalu >= 75, lalu >= 60)',
          'Mengubah semua blok else if menjadi blok else biasa',
          'Menghapus blok else di baris ke-11',
          'Mengganti seluruh operator >= menjadi <='
        ],
        correctIndex: 0,
        explanation: 'Karena kondisi pertama memeriksa (nilai >= 60), angka 95 langsung memenuhi syarat tersebut dan berhenti di "Grade C". Pada rentang bertingkat dengan >=, urutan harus dimulai dari batas paling ketat/tinggi (>= 90) ke rendah (>= 60).'
      },
      {
        id: 'L3-Q2',
        prompt: 'Variabel status bernilai 0 (terkunci), tetapi program selalu mencetak "Pintu Terbuka". Apa penyebab dan perbaikan yang benar?',
        code: `#include <stdio.h>

int main() {
    int status = 0; // 0 = terkunci, 1 = terbuka
    if (status = 1) {
        printf("Pintu Terbuka");
    } else {
        printf("Pintu Terkunci");
    }
    return 0;
}`,
        errorLine: 5,
        options: [
          'Mengganti int status = 0; menjadi int status = 1;',
          'Mengganti if (status = 1) menjadi if (status == 1)',
          'Menambahkan titik koma (;) setelah if (status = 1)',
          'Mengganti blok else menjadi else if (status = 0)'
        ],
        correctIndex: 1,
        explanation: 'Ekspresi (status = 1) menggunakan operator assignment "=", bukan perbandingan "==". Akibatnya, status diisi angka 1 dan kondisi if selalu bernilai true (bukan nol). Perbaikannya adalah memakai "status == 1".'
      },
      {
        id: 'L3-Q3',
        prompt: 'Meskipun saldo (10000) kurang dari harga (50000), program tetap mencetak "Pembayaran Berhasil". Bagaimana cara memperbaikinya?',
        code: `#include <stdio.h>

int main() {
    int saldo = 10000;
    int harga = 50000;
    if (saldo >= harga); {
        printf("Pembayaran Berhasil");
    }
    return 0;
}`,
        errorLine: 6,
        options: [
          'Mengganti operator >= menjadi ==',
          'Menambahkan blok else tanpa mengubah baris 6',
          'Menghapus tanda titik koma (;) tepat setelah if (saldo >= harga)',
          'Memindahkan return 0; ke dalam kurung kurawal if'
        ],
        correctIndex: 2,
        explanation: 'Tanda titik koma ";" tepat setelah "if (saldo >= harga);" membuat pernyataan if berakhir sebagai blok kosong. Blok { printf("Pembayaran Berhasil"); } di belakangnya dianggap blok biasa yang selalu dijalankan tanpa syarat!'
      },
      {
        id: 'L3-Q4',
        prompt: 'Untuk umur = 10, program mencetak "Anak-anak Remaja ", padahal seharusnya hanya mencetak satu kategori ("Anak-anak "). Perbaikan mana yang benar?',
        code: `#include <stdio.h>

int main() {
    int umur = 10;
    if (umur < 12) {
        printf("Anak-anak ");
    }
    if (umur < 18) {
        printf("Remaja ");
    } else {
        printf("Dewasa");
    }
    return 0;
}`,
        errorLine: 8,
        options: [
          'Mengubah kondisi umur < 12 menjadi umur <= 12',
          'Menghapus kurung kurawal pada semua blok if',
          'Mengubah else pada baris 10 menjadi else if (umur > 18)',
          'Mengubah if (umur < 18) pada baris 8 menjadi else if (umur < 18)'
        ],
        correctIndex: 3,
        explanation: 'Karena baris 8 memakai "if" baru (bukan "else if"), kedua kondisi dievaluasi secara independen: 10 < 12 (true) dan 10 < 18 (juga true). Mengubahnya menjadi "else if (umur < 18)" membuat kategori saling eksklusif.'
      },
      {
        id: 'L3-Q5',
        prompt: 'Nilai 150 seharusnya tidak valid (rentang valid adalah 0 s.d. 100), tetapi program malah mencetak "Nilai Valid". Perbaikan apa yang tepat?',
        code: `#include <stdio.h>

int main() {
    int nilai = 150;
    if (nilai >= 0 || nilai <= 100) {
        printf("Nilai Valid");
    } else {
        printf("Nilai Tidak Valid");
    }
    return 0;
}`,
        errorLine: 5,
        options: [
          'Mengganti operator || menjadi && pada kondisi if',
          'Mengganti >= 0 menjadi > 0',
          'Menukar isi blok printf pada if dan else',
          'Mengganti <= 100 menjadi == 100'
        ],
        correctIndex: 0,
        explanation: 'Dengan operator OR (||), angka berapapun pasti memenuhi salah satu syarat (150 >= 0 bernilai true, atau -5 <= 100 juga true), sehingga else tidak akan pernah tercapai. Mengganti "||" menjadi "&&" memastikan kedua batas (0 <= nilai <= 100) harus terpenuhi bersamaan.'
      }
    ]
  }
};

/**
 * Bank Tantangan Live Coding Drill — Percabangan Bahasa C
 * 5 tantangan bertingkat dari dasar hingga mahir (masing-masing diuji >= 3 test case)
 */
const CODING_CHALLENGES = [
  {
    id: 'LC-1',
    number: 1,
    difficulty: 'Dasar',
    title: 'Cek Kelayakan Pembuatan KTP',
    story:
      'Di Indonesia, warga negara berhak membuat KTP jika telah berusia minimal 17 tahun. Buatlah program Bahasa C menggunakan variabel int usia untuk mengecek kelayakan tersebut.',
    inputSpec: 'Variabel int usia (contoh awal: 18). Nilai usia akan diuji otomatis dengan beberapa skenario.',
    outputSpec:
      'Cetak tepat "Boleh Membuat KTP" jika usia >= 17, atau "Belum Cukup Umur" jika kurang dari 17.',
    hint: 'Gunakan struktur if (usia >= 17) { printf("Boleh Membuat KTP"); } else { printf("Belum Cukup Umur"); }',
    starterCode: `#include <stdio.h>

int main() {
    int usia = 18;

    // Tulis logika percabangan if - else di bawah ini:
    

    return 0;
}`,
    testCases: [
      { label: 'Batas Atas (usia = 20)', inputs: { usia: 20 }, expected: 'Boleh Membuat KTP' },
      { label: 'Batas Tepat (usia = 17)', inputs: { usia: 17 }, expected: 'Boleh Membuat KTP' },
      { label: 'Batas Bawah / else (usia = 15)', inputs: { usia: 15 }, expected: 'Belum Cukup Umur' }
    ]
  },
  {
    id: 'LC-2',
    number: 2,
    difficulty: 'Menengah',
    title: 'Klasifikasi Tarif Parkir Mal',
    story:
      'Sebuah pusat perbelanjaan mengelompokkan tarif parkir kendaraan berdasarkan lama parkir dalam jam (variabel int jam): 5 jam atau lebih dikenakan "Tarif Maksimal", 2 hingga 4 jam dikenakan "Tarif Standar", dan di bawah 2 jam dikenakan "Tarif Singkat".',
    inputSpec: 'Variabel int jam (bilangan bulat, contoh awal: 3).',
    outputSpec:
      'Cetak "Tarif Maksimal" (jam >= 5), "Tarif Standar" (jam >= 2), atau "Tarif Singkat" (selain itu).',
    hint: 'Susun urutan dari batas tertinggi ke terendah: if (jam >= 5) ... else if (jam >= 2) ... else ...',
    starterCode: `#include <stdio.h>

int main() {
    int jam = 3;

    // Tulis logika if - else if - else di bawah ini:
    

    return 0;
}`,
    testCases: [
      { label: 'Batas Atas (jam = 6)', inputs: { jam: 6 }, expected: 'Tarif Maksimal' },
      { label: 'Batas Tepat 5 (jam = 5)', inputs: { jam: 5 }, expected: 'Tarif Maksimal' },
      { label: 'Batas Tengah (jam = 2)', inputs: { jam: 2 }, expected: 'Tarif Standar' },
      { label: 'Batas Bawah / else (jam = 1)', inputs: { jam: 1 }, expected: 'Tarif Singkat' }
    ]
  },
  {
    id: 'LC-3',
    number: 3,
    difficulty: 'Menengah',
    title: 'Deteksi Suhu Tubuh UKS (float)',
    story:
      'Unit Kesehatan Sekolah (UKS) mencatat suhu tubuh siswa menggunakan variabel pecahan float suhu. Jika suhu >= 37.5 cetak "Demam", jika suhu >= 36.0 cetak "Normal", dan jika kurang dari 36.0 cetak "Hipotermia".',
    inputSpec: 'Variabel float suhu (bilangan desimal, contoh awal: 36.8).',
    outputSpec:
      'Cetak tepat "Demam", "Normal", atau "Hipotermia" sesuai ambang suhu di atas.',
    hint: 'Pastikan tipe variabel tetap float suhu. Gunakan if (suhu >= 37.5) ... else if (suhu >= 36.0) ... else ...',
    starterCode: `#include <stdio.h>

int main() {
    float suhu = 36.8;

    // Tulis percabangan kondisi suhu tubuh di bawah ini:
    

    return 0;
}`,
    testCases: [
      { label: 'Suhu Tinggi (suhu = 38.2)', inputs: { suhu: 38.2 }, expected: 'Demam' },
      { label: 'Batas Demam (suhu = 37.5)', inputs: { suhu: 37.5 }, expected: 'Demam' },
      { label: 'Suhu Normal (suhu = 36.5)', inputs: { suhu: 36.5 }, expected: 'Normal' },
      { label: 'Batas Bawah / else (suhu = 35.0)', inputs: { suhu: 35.0 }, expected: 'Hipotermia' }
    ]
  },
  {
    id: 'LC-4',
    number: 4,
    difficulty: 'Lanjutan',
    title: 'Syarat Wahana Roller Coaster (&&)',
    story:
      'Pengunjung taman hiburan diizinkan menaiki Roller Coaster hanya jika memenuhi DUA syarat sekaligus: tinggi badan minimal 140 cm (int tinggi) DAN umur minimal 12 tahun (int umur).',
    inputSpec: 'Dua variabel: int tinggi dan int umur (contoh awal: tinggi = 145, umur = 14).',
    outputSpec:
      'Cetak "Boleh Naik Wahana" jika kedua syarat terpenuhi, atau "Tidak Memenuhi Syarat" jika salah satu/keduanya gagal.',
    hint: 'Gabungkan dua kondisi menggunakan operator logika AND (&&): if (tinggi >= 140 && umur >= 12) { ... }',
    starterCode: `#include <stdio.h>

int main() {
    int tinggi = 145;
    int umur = 14;

    // Cek kedua syarat sekaligus dengan operator &&:
    

    return 0;
}`,
    testCases: [
      { label: 'Memenuhi Keduanya (150 cm, 15 th)', inputs: { tinggi: 150, umur: 15 }, expected: 'Boleh Naik Wahana' },
      { label: 'Batas Tepat (140 cm, 12 th)', inputs: { tinggi: 140, umur: 12 }, expected: 'Boleh Naik Wahana' },
      { label: 'Umur Kurang (155 cm, 10 th)', inputs: { tinggi: 155, umur: 10 }, expected: 'Tidak Memenuhi Syarat' },
      { label: 'Tinggi Kurang (130 cm, 14 th)', inputs: { tinggi: 130, umur: 14 }, expected: 'Tidak Memenuhi Syarat' }
    ]
  },
  {
    id: 'LC-5',
    number: 5,
    difficulty: 'Mahir',
    title: 'Sistem Diskon Toko Buku (4 Cabang)',
    story:
      'Sebuah toko buku memberikan diskon bertingkat berdasarkan total belanja (int total): >= 500000 mendapat "Diskon 25 Persen", >= 250000 mendapat "Diskon 15 Persen", >= 100000 mendapat "Diskon 5 Persen", dan di bawah 100000 mendapat "Tidak Ada Diskon".',
    inputSpec: 'Variabel int total (contoh awal: 300000).',
    outputSpec:
      'Cetak salah satu: "Diskon 25 Persen", "Diskon 15 Persen", "Diskon 5 Persen", atau "Tidak Ada Diskon".',
    hint: 'Gunakan 4 cabang berurutan mulai dari >= 500000, lalu else if (total >= 250000), else if (total >= 100000), dan else.',
    starterCode: `#include <stdio.h>

int main() {
    int total = 300000;

    // Tulis 4 cabang penentuan diskon di bawah ini:
    

    return 0;
}`,
    testCases: [
      { label: 'Belanja Besar (total = 600000)', inputs: { total: 600000 }, expected: 'Diskon 25 Persen' },
      { label: 'Batas Menengah (total = 250000)', inputs: { total: 250000 }, expected: 'Diskon 15 Persen' },
      { label: 'Batas Awal Diskon (total = 120000)', inputs: { total: 120000 }, expected: 'Diskon 5 Persen' },
      { label: 'Batas Bawah / else (total = 75000)', inputs: { total: 75000 }, expected: 'Tidak Ada Diskon' }
    ]
  }
];
