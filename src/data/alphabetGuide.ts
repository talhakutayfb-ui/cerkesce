// Otomatik uretilmis ve lexemes.json ile dogrulanmis alfabe & sesletim rehberi verisi.
// Kaynak atfi: Samil Emre Aydin (Жыкъуэ Щамил), Cerkes Alfabeleri (2015), ISBN 978-605-65691-0-4.

export type LetterCategory = 'vowel' | 'consonant' | 'ejective' | 'digraph' | 'trigraph' | 'quadgraph' | 'sign';

export interface AlphabetExample {
  id: string;
  form: string;
  meaning: string;
  audioUrl: string | null;
}

export interface AlphabetLetter {
  upper: string;
  lower: string;
  category: LetterCategory;
  ipa: string;
  trHint: string;
  dialectNote: string;
  examples: AlphabetExample[];
}

export interface ExtraSoundCluster {
  upper: string;
  lower: string;
  ipa: string;
  trHint: string;
  note: string;
  examples: AlphabetExample[];
}

export interface DialectCorrespondence {
  kbd: string;
  ady: string;
  soundNote: string;
  pairLabel: string;
}

export interface TimelineEvent {
  year: string;
  author: string;
  script: 'Kiril' | 'Arap' | 'Latin' | 'Karma';
  region: 'Çerkesya' | 'Diaspora';
  note: string;
}

export const EASTERN_ALPHABET: AlphabetLetter[] = [
  {
    "upper": "А",
    "lower": "а",
    "category": "vowel",
    "ipa": "/aː/",
    "trHint": "a (uzunca)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ADE",
        "form": "адэ",
        "meaning": "baba",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/3/32/%D0%90070%D0%B0%D0%B4%D1%8D.ogg"
      },
      {
        "id": "L-ANE",
        "form": "анэ",
        "meaning": "anne",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/44/%D0%90196%D0%B0%D0%BD%D1%8D.ogg"
      }
    ]
  },
  {
    "upper": "Б",
    "lower": "б",
    "category": "consonant",
    "ipa": "/b/",
    "trHint": "b",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-BANE",
        "form": "банэ",
        "meaning": "diken 1",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/3/30/%D0%91063%D0%B1%D0%B0%D0%BD%D1%8D.ogg"
      },
      {
        "id": "L-BZU",
        "form": "бзу",
        "meaning": "kuş",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/6/66/%D0%91659%D0%B1%D0%B7%D1%83.ogg"
      }
    ]
  },
  {
    "upper": "В",
    "lower": "в",
    "category": "consonant",
    "ipa": "/v/",
    "trHint": "v",
    "dialectNote": "Batıdaki жъ sesine çoğu kökte karşılık gelir (вагъуэ ↔ жъуагъо).",
    "examples": [
      {
        "id": "L-VAGHUE",
        "form": "вагъуэ",
        "meaning": "yıldız",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/e/e2/%D0%92016%D0%B2%D0%B0%D0%B3%D1%8A%D1%83%D1%8D.ogg"
      },
      {
        "id": "L-VY",
        "form": "вы",
        "meaning": "öküz",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/4d/%D0%92111%D0%B2%D1%8B.ogg"
      }
    ]
  },
  {
    "upper": "Г",
    "lower": "г",
    "category": "consonant",
    "ipa": "/ɣ/",
    "trHint": "g (yumuşak/sürtünmeli)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GYN-2",
        "form": "гын",
        "meaning": "Barut",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/2/2e/%D0%93107%D0%B3%D1%8B%D0%BD.ogg"
      },
      {
        "id": "L-GUE",
        "form": "гуэ-",
        "meaning": "olumsuzluk",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ГУ",
    "lower": "гу",
    "category": "digraph",
    "ipa": "/ɡʷ/",
    "trHint": "gu (dudaksıllaşmış)",
    "dialectNote": "Bileşik harf; ünlülerle gu / gü arası yuvarlak tınlar.",
    "examples": [
      {
        "id": "L-GU",
        "form": "гу",
        "meaning": "kalp, gönül, yürek",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f9/%D0%93%D1%83001%D0%B3%D1%83.ogg"
      },
      {
        "id": "L-GUZAVE",
        "form": "гузавэ",
        "meaning": "telaş",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/8/8e/%D0%93%D1%83252%D0%B3%D1%83%D0%B7%D0%B0%D0%B2%D1%8D.ogg"
      }
    ]
  },
  {
    "upper": "ГЪ",
    "lower": "гъ",
    "category": "digraph",
    "ipa": "/ʁ/",
    "trHint": "ğ (kalın gırtlak)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GHOGU",
        "form": "гъогу",
        "meaning": "yorucu",
        "audioUrl": null
      },
      {
        "id": "L-GHE",
        "form": "гъэ",
        "meaning": "Yıl / Yaz / Mevsim",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ГЪУ",
    "lower": "гъу",
    "category": "trigraph",
    "ipa": "/ʁʷ/",
    "trHint": "ğu (dudaksıllaşmış)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GHUNEGHU",
        "form": "гъунэгъу",
        "meaning": "komşu",
        "audioUrl": null
      },
      {
        "id": "L-GHUETYN",
        "form": "гъуэтын",
        "meaning": "bulmak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Д",
    "lower": "д",
    "category": "consonant",
    "ipa": "/d/",
    "trHint": "d",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-DYGHE",
        "form": "дыгъэ",
        "meaning": "güneş",
        "audioUrl": null
      },
      {
        "id": "L-DE",
        "form": "дэ",
        "meaning": "biz",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ДЖ",
    "lower": "дж",
    "category": "digraph",
    "ipa": "/d͡ʒ/",
    "trHint": "c (ince/damak c)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-DZHEGU",
        "form": "джэгу",
        "meaning": "düğün",
        "audioUrl": null
      },
      {
        "id": "L-DZHED",
        "form": "джэд",
        "meaning": "tavuk",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ДЗ",
    "lower": "дз",
    "category": "digraph",
    "ipa": "/d͡z/",
    "trHint": "dz (d-z bitişik)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-DZE",
        "form": "дзэ",
        "meaning": "diş",
        "audioUrl": null
      },
      {
        "id": "L-DZA",
        "form": "дза",
        "meaning": "Ordu, askerlik, sıra, diş",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Е",
    "lower": "е",
    "category": "vowel",
    "ipa": "/ja/ ~ /e/",
    "trHint": "ye / e",
    "dialectNote": "Söz başında 'ye', ünsüzden sonra 'e/ye' okunur.",
    "examples": [
      {
        "id": "L-EPLHYN",
        "form": "еплъын",
        "meaning": "bakmak, görmek, tatmak, düşünmek, saymak",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/42/%D0%950552%D0%B5%D0%BF%D0%BB%D1%8A%D1%8B%D0%BD.ogg"
      },
      {
        "id": "L-EZHEN",
        "form": "ежьэн",
        "meaning": "iltica, siğinmak",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/6/6e/%D0%950339%D0%B5%D0%B6%D1%8C%D1%8D%D0%BD.ogg"
      }
    ]
  },
  {
    "upper": "Ё",
    "lower": "ё",
    "category": "vowel",
    "ipa": "/jo/",
    "trHint": "yo",
    "dialectNote": "Yalnızca Rusça/yabancı alıntılarda ve özel adlarda kullanılır.",
    "examples": [
      {
        "id": "L-WIKT-KBD-29590",
        "form": "ёлкэ",
        "meaning": "yılbaşı ağacı, çam ağacı",
        "audioUrl": null
      },
      {
        "id": "L-SHOFYOR",
        "form": "шофёр",
        "meaning": "sürücü",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ж",
    "lower": "ж",
    "category": "consonant",
    "ipa": "/ʒ/",
    "trHint": "j (kalın/sürtünmeli)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ZHYG",
        "form": "жыг",
        "meaning": "ağaç",
        "audioUrl": null
      },
      {
        "id": "L-ZHE",
        "form": "жьэ",
        "meaning": "Ağız",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЖЬ",
    "lower": "жь",
    "category": "digraph",
    "ipa": "/ʑ/",
    "trHint": "j (ince/damaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ZHY",
        "form": "жьы",
        "meaning": "rüzgar",
        "audioUrl": null
      },
      {
        "id": "L-ZHA",
        "form": "жьа",
        "meaning": "iyice kızarmış, kavrulmuş",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "З",
    "lower": "з",
    "category": "consonant",
    "ipa": "/z/",
    "trHint": "z",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ZE",
        "form": "зэ",
        "meaning": "bir",
        "audioUrl": null
      },
      {
        "id": "L-ZEV-2",
        "form": "зэв",
        "meaning": "Dar, ensiz",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "И",
    "lower": "и",
    "category": "vowel",
    "ipa": "/jə/ ~ /i/",
    "trHint": "yi / i",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-IN",
        "form": "ин",
        "meaning": "büyük",
        "audioUrl": null
      },
      {
        "id": "L-IXYN",
        "form": "ихын",
        "meaning": "anlamak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Й",
    "lower": "й",
    "category": "consonant",
    "ipa": "/j/",
    "trHint": "y (yarı ünlü)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-YABGE",
        "form": "ябгэ",
        "meaning": "hırçın",
        "audioUrl": null
      },
      {
        "id": "L-YOD",
        "form": "йод",
        "meaning": "iyot, tentürdiyot",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "К",
    "lower": "к",
    "category": "consonant",
    "ipa": "/k/",
    "trHint": "k",
    "dialectNote": "Genellikle alıntı sözcüklerde veya öneklerde geçer.",
    "examples": [
      {
        "id": "L-K1UE-IMP",
        "form": "кӀуэ",
        "meaning": "git!",
        "audioUrl": null
      },
      {
        "id": "L-KRIT",
        "form": "крит",
        "meaning": "ada",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КУ",
    "lower": "ку",
    "category": "digraph",
    "ipa": "/kʷ/",
    "trHint": "ku (dudaksıllaşmış)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KU",
        "form": "ку",
        "meaning": "Yük/at arabası",
        "audioUrl": null
      },
      {
        "id": "L-KUED",
        "form": "куэд",
        "meaning": "bol",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КЪ",
    "lower": "къ",
    "category": "digraph",
    "ipa": "/q/",
    "trHint": "q (kalın küçük dil)",
    "dialectNote": "Arapça ق sesine yakın boğazlı kalın k.",
    "examples": [
      {
        "id": "L-KERYM",
        "form": "кърым",
        "meaning": "hakanlık",
        "audioUrl": null
      },
      {
        "id": "L-WIKT-KBD-28300",
        "form": "къаис",
        "meaning": "kayisi",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КЪУ",
    "lower": "къу",
    "category": "trigraph",
    "ipa": "/qʷ/",
    "trHint": "qu (dudaksıllaşmış)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-VERIFIED-02235",
        "form": "къуэдз",
        "meaning": "ileride",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КХЪ",
    "lower": "кхъ",
    "category": "trigraph",
    "ipa": "/q͡χ/",
    "trHint": "kxh (soluklu küçük dil)",
    "dialectNote": "Doğu Çerkesçesine özgü üçlü ünsüz.",
    "examples": [
      {
        "id": "L-KHUEKHUS",
        "form": "кхъуэхъус",
        "meaning": "iri yaban domuzu",
        "audioUrl": null
      },
      {
        "id": "L-KHUZH-2",
        "form": "кхъужь",
        "meaning": "armut",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КХЪУ",
    "lower": "кхъу",
    "category": "quadgraph",
    "ipa": "/q͡χʷ/",
    "trHint": "kxhu (dudaksıl)",
    "dialectNote": "Doğu Çerkesçesinin 4 harfli bileşik sesi.",
    "examples": [
      {
        "id": "L-KHUEKHUS",
        "form": "кхъуэхъус",
        "meaning": "iri yaban domuzu",
        "audioUrl": null
      },
      {
        "id": "L-KHUZH-2",
        "form": "кхъужь",
        "meaning": "armut",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КӀ",
    "lower": "кӀ",
    "category": "ejective",
    "ipa": "/t͡ʃʼ/ ~ /kʲʼ/",
    "trHint": "ç' / k' (sıkmalı)",
    "dialectNote": "Doğu alfabesinde gırtlaklı ç'/k' sesi.",
    "examples": [
      {
        "id": "L-SHCHAK-UE",
        "form": "щакӀуэ",
        "meaning": "avcı",
        "audioUrl": null
      },
      {
        "id": "L-K1UE-IMP",
        "form": "кӀуэ",
        "meaning": "git!",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КӀУ",
    "lower": "кӀу",
    "category": "ejective",
    "ipa": "/kʷʼ/",
    "trHint": "k'u (sıkmalı-dudaksıl)",
    "dialectNote": "'э' ile birleşince k'ue (кӀуэ) duyulur.",
    "examples": [
      {
        "id": "L-SHCHAK-UE",
        "form": "щакӀуэ",
        "meaning": "avcı",
        "audioUrl": null
      },
      {
        "id": "L-K1UE-IMP",
        "form": "кӀуэ",
        "meaning": "git!",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Л",
    "lower": "л",
    "category": "consonant",
    "ipa": "/ɮ/ ~ /l/",
    "trHint": "l (sürtünmeli/yumuşak)",
    "dialectNote": "Alıntılarda Türkçedeki l, yerli kelimelerde sürtünmeli dl/l tınlar.",
    "examples": [
      {
        "id": "L-LY",
        "form": "лы",
        "meaning": "et",
        "audioUrl": null
      },
      {
        "id": "L-LEZHEN",
        "form": "лэжьэн",
        "meaning": "Silinmek",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЛЪ",
    "lower": "лъ",
    "category": "digraph",
    "ipa": "/ɬ/",
    "trHint": "lh (soluklu yan)",
    "dialectNote": "Diş etinden üflenerek çıkarılan l-h arası ses.",
    "examples": [
      {
        "id": "L-LHE",
        "form": "лъэ",
        "meaning": "ayak",
        "audioUrl": null
      },
      {
        "id": "L-LHAGHUNYGHE",
        "form": "лъагъуныгъэ",
        "meaning": "sevgi",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЛӀ",
    "lower": "лӀ",
    "category": "ejective",
    "ipa": "/ɬʼ/",
    "trHint": "l' (sıkmalı yan)",
    "dialectNote": "Sıkmalı ve sert nefesli лъ sesi.",
    "examples": [
      {
        "id": "L-L1Y",
        "form": "лӀы",
        "meaning": "erkek",
        "audioUrl": null
      },
      {
        "id": "L-KBD-03290",
        "form": "лӀакъуэ",
        "meaning": "oymak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "М",
    "lower": "м",
    "category": "consonant",
    "ipa": "/m/",
    "trHint": "m",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-MAKHUE",
        "form": "махуэ",
        "meaning": "gün",
        "audioUrl": null
      },
      {
        "id": "L-VERIFIED-00724",
        "form": "мэс",
        "meaning": "haril haril",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Н",
    "lower": "н",
    "category": "consonant",
    "ipa": "/n/",
    "trHint": "n",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-NE",
        "form": "нэ",
        "meaning": "göz",
        "audioUrl": null
      },
      {
        "id": "L-NANE",
        "form": "нанэ",
        "meaning": "nine",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "О",
    "lower": "о",
    "category": "vowel",
    "ipa": "/o/ ~ /wa/",
    "trHint": "o",
    "dialectNote": "Çoğu yerli Doğu kelimesinde уэ ile nöbetleşir.",
    "examples": [
      {
        "id": "L-FO",
        "form": "фо",
        "meaning": "bal",
        "audioUrl": null
      },
      {
        "id": "L-VERIFIED-01384",
        "form": "ощхы",
        "meaning": "Yağmur",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "П",
    "lower": "п",
    "category": "consonant",
    "ipa": "/p/",
    "trHint": "p",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-PE",
        "form": "пэ",
        "meaning": "burun",
        "audioUrl": null
      },
      {
        "id": "L-PSY",
        "form": "псы",
        "meaning": "su, nehir",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ПӀ",
    "lower": "пӀ",
    "category": "ejective",
    "ipa": "/pʼ/",
    "trHint": "p' (sıkmalı)",
    "dialectNote": "Dudaklar sıkılıp patlatılarak çıkarılan p.",
    "examples": [
      {
        "id": "L-P-UNYGHE",
        "form": "пӀуныгъэ",
        "meaning": "Eğitme, yetiştirme",
        "audioUrl": null
      },
      {
        "id": "L-WIKT-KBD-29280",
        "form": "пӀийуэ",
        "meaning": "dik olarak, dimdik",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Р",
    "lower": "р",
    "category": "consonant",
    "ipa": "/r/",
    "trHint": "r",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-VERIFIED-01150",
        "form": "рену",
        "meaning": "daima",
        "audioUrl": null
      },
      {
        "id": "L-WIKT-KBD-28169",
        "form": "ротэ",
        "meaning": "şirket",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "С",
    "lower": "с",
    "category": "consonant",
    "ipa": "/s/",
    "trHint": "s",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-SE",
        "form": "сэ",
        "meaning": "Ben (şahıs zamiri) / Bıçak (isim)",
        "audioUrl": null
      },
      {
        "id": "L-SANE",
        "form": "санэ",
        "meaning": "üzüm",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Т",
    "lower": "т",
    "category": "consonant",
    "ipa": "/t/",
    "trHint": "t",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-TE",
        "form": "тэ",
        "meaning": "Nerede / Nereye",
        "audioUrl": null
      },
      {
        "id": "L-TYGHE",
        "form": "тыгъэ",
        "meaning": "hediye, armağan",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ТӀ",
    "lower": "тӀ",
    "category": "ejective",
    "ipa": "/tʼ/",
    "trHint": "t' (sıkmalı)",
    "dialectNote": "Dil ucu sertçe vurularak çıkarılan t.",
    "examples": [
      {
        "id": "L-T1U",
        "form": "тӀу",
        "meaning": "İki (2)",
        "audioUrl": null
      },
      {
        "id": "L-T1YSYN",
        "form": "тӀысын",
        "meaning": "oturmak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "У",
    "lower": "у",
    "category": "vowel",
    "ipa": "/w/ ~ /u/",
    "trHint": "w / u",
    "dialectNote": "Ünlü yanında yarı ünlü w, kapalı hecede u.",
    "examples": [
      {
        "id": "L-UNE",
        "form": "Ӏунэ",
        "meaning": "Çivi, mıh",
        "audioUrl": null
      },
      {
        "id": "L-UEN",
        "form": "уэн",
        "meaning": "patlamak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ф",
    "lower": "ф",
    "category": "consonant",
    "ipa": "/f/",
    "trHint": "f",
    "dialectNote": "Batıdaki шъ (ve bazen шӀ) sesine Doğu'da ф karşılık gelir.",
    "examples": [
      {
        "id": "L-FO",
        "form": "фо",
        "meaning": "bal",
        "audioUrl": null
      },
      {
        "id": "L-FYZ",
        "form": "фыз",
        "meaning": "kadın",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ФӀ",
    "lower": "фӀ",
    "category": "ejective",
    "ipa": "/fʼ/",
    "trHint": "f' (sıkmalı)",
    "dialectNote": "Doğu'ya özgü; Batıdaki шӀ sesinin karşılığıdır (фӀы ↔ шӀу).",
    "examples": [
      {
        "id": "L-F1Y",
        "form": "фӀы",
        "meaning": "iyi",
        "audioUrl": null
      },
      {
        "id": "L-F1AGE",
        "form": "фӀагъэ",
        "meaning": "fayda, yarar, üstünlük",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Х",
    "lower": "х",
    "category": "consonant",
    "ipa": "/x/",
    "trHint": "x (hırıltılı h)",
    "dialectNote": "Damak arkasından çıkarılan sert h.",
    "examples": [
      {
        "id": "L-XADE",
        "form": "хадэ",
        "meaning": "bahçe",
        "audioUrl": null
      },
      {
        "id": "L-KHUGU",
        "form": "хугу",
        "meaning": "darı",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХУ",
    "lower": "ху",
    "category": "digraph",
    "ipa": "/xʷ/",
    "trHint": "xu (dudaksıl)",
    "dialectNote": "Batıdaki ф sesine çoğu kökte karşılık gelir (махуэ ↔ мафэ).",
    "examples": [
      {
        "id": "L-MAKHUE",
        "form": "махуэ",
        "meaning": "gün",
        "audioUrl": null
      },
      {
        "id": "L-XUEM",
        "form": "хуэм",
        "meaning": "yavaş",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХЪ",
    "lower": "хъ",
    "category": "digraph",
    "ipa": "/χ/",
    "trHint": "xh (küçük dil h)",
    "dialectNote": "Гъ sesinin ötümsüz (kalın h) karşılığı.",
    "examples": [
      {
        "id": "L-XUE",
        "form": "хуэ",
        "meaning": "Bağ, kiriş",
        "audioUrl": null
      },
      {
        "id": "L-KHER",
        "form": "хъер",
        "meaning": "fayda",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХЪУ",
    "lower": "хъу",
    "category": "trigraph",
    "ipa": "/χʷ/",
    "trHint": "xhu (dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KHUNUSHCH",
        "form": "хъунущ",
        "meaning": "normal",
        "audioUrl": null
      },
      {
        "id": "L-KBD-04794",
        "form": "хъуп",
        "meaning": "kalmukçay",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХЬ",
    "lower": "хь",
    "category": "digraph",
    "ipa": "/ħ/",
    "trHint": "h (boğaz h)",
    "dialectNote": "Arapça ح sesine yakın derin nefesli h.",
    "examples": [
      {
        "id": "L-HEBLE",
        "form": "хьэблэ",
        "meaning": "mahalle",
        "audioUrl": null
      },
      {
        "id": "L-HEL",
        "form": "хьэл",
        "meaning": "alışkanlık",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ц",
    "lower": "ц",
    "category": "consonant",
    "ipa": "/t͡s/",
    "trHint": "ts",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-TSE",
        "form": "цэ",
        "meaning": "diş",
        "audioUrl": null
      },
      {
        "id": "L-TSY",
        "form": "цы",
        "meaning": "yün",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЦӀ",
    "lower": "цӀ",
    "category": "ejective",
    "ipa": "/t͡sʼ/",
    "trHint": "ts' (sıkmalı)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-WIKT-KBD-28010",
        "form": "цӀу",
        "meaning": "parlak",
        "audioUrl": null
      },
      {
        "id": "L-WIKT-KBD-29340",
        "form": "цӀычу",
        "meaning": "çatırdayarak, çatırtıyla",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ч",
    "lower": "ч",
    "category": "consonant",
    "ipa": "/t͡ʃ/",
    "trHint": "ç",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-CHAN",
        "form": "чан",
        "meaning": "keskin, sivri, çevik",
        "audioUrl": null
      },
      {
        "id": "L-CHET",
        "form": "чэт",
        "meaning": "ağıl, koyun ağılı",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ш",
    "lower": "ш",
    "category": "consonant",
    "ipa": "/ɕ/ ~ /ʃ/",
    "trHint": "ş (Doğu'da ince)",
    "dialectNote": "Doğu'da ince/ıslıklıdır (Batıdaki щ gibidir).",
    "examples": [
      {
        "id": "L-SHY",
        "form": "шы",
        "meaning": "at",
        "audioUrl": null
      },
      {
        "id": "L-SHE",
        "form": "шэ",
        "meaning": "süt",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Щ",
    "lower": "щ",
    "category": "consonant",
    "ipa": "/ɕ/ ~ /ʂ/",
    "trHint": "şş (Doğu'da kalın)",
    "dialectNote": "Doğu'da kalın, Batı'da ise ince щ sesidir.",
    "examples": [
      {
        "id": "L-SHCHABE",
        "form": "щабэ",
        "meaning": "yumuşak, narin, esnek",
        "audioUrl": null
      },
      {
        "id": "L-SHCHYGU",
        "form": "щӀыгу",
        "meaning": "toprak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЩӀ",
    "lower": "щӀ",
    "category": "ejective",
    "ipa": "/ɕʼ/",
    "trHint": "ş' (sıkmalı)",
    "dialectNote": "Batıdaki чӀ sesinin Doğu karşılığıdır (щӀыгу ↔ чӀыгу).",
    "examples": [
      {
        "id": "L-SHCHYGU",
        "form": "щӀыгу",
        "meaning": "toprak",
        "audioUrl": null
      },
      {
        "id": "L-SHCH-YN",
        "form": "щӀын",
        "meaning": "Yapmak, etmek",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ы",
    "lower": "ы",
    "category": "vowel",
    "ipa": "/ə/",
    "trHint": "ı (kısa/orta ünlü)",
    "dialectNote": "Türkçedeki 'ı'dan daha kısa ve merkezîdir.",
    "examples": [
      {
        "id": "L-PSY",
        "form": "псы",
        "meaning": "su, nehir",
        "audioUrl": null
      },
      {
        "id": "L-SHY",
        "form": "шы",
        "meaning": "at",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Э",
    "lower": "э",
    "category": "vowel",
    "ipa": "/ɐ/ ~ /a/",
    "trHint": "e / açık a",
    "dialectNote": "Türkçedeki e ile a arası kısa açık ünlü.",
    "examples": [
      {
        "id": "L-SANE",
        "form": "санэ",
        "meaning": "üzüm",
        "audioUrl": null
      },
      {
        "id": "L-EY-KBD",
        "form": "эй",
        "meaning": "hey!, ey!",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ю",
    "lower": "ю",
    "category": "vowel",
    "ipa": "/ju/",
    "trHint": "yu",
    "dialectNote": "Alıntı/özel adlarda veya birleşimlerde.",
    "examples": [
      {
        "id": "L-YUG",
        "form": "юг",
        "meaning": "Güney",
        "audioUrl": null
      },
      {
        "id": "L-YUMOR",
        "form": "юмор",
        "meaning": "mizah",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Я",
    "lower": "я",
    "category": "vowel",
    "ipa": "/jaː/",
    "trHint": "ya",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-YABGE",
        "form": "ябгэ",
        "meaning": "hırçın",
        "audioUrl": null
      },
      {
        "id": "L-YAUZH",
        "form": "яужь",
        "meaning": "sonra",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ъ",
    "lower": "ъ",
    "category": "sign",
    "ipa": "—",
    "trHint": "sertleştirme işareti",
    "dialectNote": "Tek başına okunmaz; гъ, къ, хъ bileşiklerini ve alıntıları ayırır.",
    "examples": [
      {
        "id": "L-VAGHUE",
        "form": "вагъуэ",
        "meaning": "yıldız",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/e/e2/%D0%92016%D0%B2%D0%B0%D0%B3%D1%8A%D1%83%D1%8D.ogg"
      },
      {
        "id": "L-LHE",
        "form": "лъэ",
        "meaning": "ayak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ь",
    "lower": "ь",
    "category": "sign",
    "ipa": "—",
    "trHint": "inceltme işareti",
    "dialectNote": "Tek başına okunmaz; жь, хь, лъ, Ӏ seslerinin oluşumunda ve yumuşatmada kullanılır.",
    "examples": [
      {
        "id": "L-ZHY",
        "form": "жьы",
        "meaning": "rüzgar",
        "audioUrl": null
      },
      {
        "id": "L-GUBZH-KBD",
        "form": "губжь",
        "meaning": "öfke, kızgınlık",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/e/ed/%D0%93%D1%83188%D0%B3%D1%83%D0%B1%D0%B6%D1%8C.ogg"
      }
    ]
  },
  {
    "upper": "Ӏ",
    "lower": "Ӏ",
    "category": "sign",
    "ipa": "/ʔ/",
    "trHint": "paloçka (gırtlak vuruşu)",
    "dialectNote": "Sert kesme işareti (hemze) ve sıkmalı ünsüz üreticisi.",
    "examples": [
      {
        "id": "L-1E",
        "form": "Ӏэ",
        "meaning": "el",
        "audioUrl": null
      },
      {
        "id": "L-1ENE",
        "form": "Ӏэнэ",
        "meaning": "masa, sofra",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ӀУ",
    "lower": "Ӏу",
    "category": "digraph",
    "ipa": "/ʔʷ/",
    "trHint": "‘u (dudaksıl kesme)",
    "dialectNote": "Dudaklar yuvarlanarak çıkarılan gırtlak vuruşu.",
    "examples": [
      {
        "id": "L-UGHUE",
        "form": "Ӏугъуэ",
        "meaning": "icmek",
        "audioUrl": null
      },
      {
        "id": "L-USHCH-KBD",
        "form": "Ӏущ",
        "meaning": "akilli",
        "audioUrl": null
      }
    ]
  }
];

export const WESTERN_ALPHABET: AlphabetLetter[] = [
  {
    "upper": "А",
    "lower": "а",
    "category": "vowel",
    "ipa": "/aː/",
    "trHint": "a (uzunca)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ADE",
        "form": "адэ",
        "meaning": "baba",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/3/32/%D0%90070%D0%B0%D0%B4%D1%8D.ogg"
      },
      {
        "id": "L-ANE",
        "form": "анэ",
        "meaning": "anne",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/44/%D0%90196%D0%B0%D0%BD%D1%8D.ogg"
      }
    ]
  },
  {
    "upper": "Б",
    "lower": "б",
    "category": "consonant",
    "ipa": "/b/",
    "trHint": "b",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-BANE",
        "form": "банэ",
        "meaning": "diken 1",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/3/30/%D0%91063%D0%B1%D0%B0%D0%BD%D1%8D.ogg"
      },
      {
        "id": "L-BZU",
        "form": "бзу",
        "meaning": "kuş",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/6/66/%D0%91659%D0%B1%D0%B7%D1%83.ogg"
      }
    ]
  },
  {
    "upper": "В",
    "lower": "в",
    "category": "consonant",
    "ipa": "/v/",
    "trHint": "v",
    "dialectNote": "Batı'da çoğunlukla alıntılarda görülür (yerli kökte karşılığı жъ'dir).",
    "examples": [
      {
        "id": "L-VY",
        "form": "вы",
        "meaning": "öküz",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/4d/%D0%92111%D0%B2%D1%8B.ogg"
      },
      {
        "id": "L-VERIFIED-01945",
        "form": "ву",
        "meaning": "uğultu, vızıltı, kulak çınlaması",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/a/a4/%D0%92106%D0%B2%D1%83.ogg"
      }
    ]
  },
  {
    "upper": "Г",
    "lower": "г",
    "category": "consonant",
    "ipa": "/ɣ/",
    "trHint": "g",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GU",
        "form": "гу",
        "meaning": "kalp, gönül, yürek",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f9/%D0%93%D1%83001%D0%B3%D1%83.ogg"
      },
      {
        "id": "L-GYN-2",
        "form": "гын",
        "meaning": "Barut",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/2/2e/%D0%93107%D0%B3%D1%8B%D0%BD.ogg"
      }
    ]
  },
  {
    "upper": "ГУ",
    "lower": "гу",
    "category": "digraph",
    "ipa": "/ɡʷ/",
    "trHint": "gu (dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GUZHZHON-ADY",
        "form": "гужъон",
        "meaning": "gecikmek",
        "audioUrl": null
      },
      {
        "id": "L-GUZAZHZHO-ADY",
        "form": "гузажъо",
        "meaning": "telaş, acele",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ГЪ",
    "lower": "гъ",
    "category": "digraph",
    "ipa": "/ʁ/",
    "trHint": "ğ (kalın gırtlak)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GHEMAFE-ADY",
        "form": "гъэмафэ",
        "meaning": "yaz",
        "audioUrl": null
      },
      {
        "id": "L-GHOGU",
        "form": "гъогу",
        "meaning": "yorucu",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ГЪУ",
    "lower": "гъу",
    "category": "trigraph",
    "ipa": "/ʁʷ/",
    "trHint": "ğu (dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-GHOGU",
        "form": "гъогу",
        "meaning": "yorucu",
        "audioUrl": null
      },
      {
        "id": "L-GHEMAFE-ADY",
        "form": "гъэмафэ",
        "meaning": "yaz",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Д",
    "lower": "д",
    "category": "consonant",
    "ipa": "/d/",
    "trHint": "d",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-DESHXUEY",
        "form": "дае",
        "meaning": "ceviz ağacı",
        "audioUrl": null
      },
      {
        "id": "L-DED",
        "form": "дэд",
        "meaning": "bambaşka",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ДЖ",
    "lower": "дж",
    "category": "digraph",
    "ipa": "/d͡ʒ/",
    "trHint": "c",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-DZHASHCH",
        "form": "джащ",
        "meaning": "ayniyla",
        "audioUrl": null
      },
      {
        "id": "L-DZHYRI",
        "form": "джыри",
        "meaning": "Son",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ДЗ",
    "lower": "дз",
    "category": "digraph",
    "ipa": "/d͡z/",
    "trHint": "dz",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-DZYO",
        "form": "дзыо",
        "meaning": "Çuval, torba",
        "audioUrl": null
      },
      {
        "id": "L-DZEL-ADY",
        "form": "дзэлӀ",
        "meaning": "savaşçı, asker",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ДЗУ",
    "lower": "дзу",
    "category": "trigraph",
    "ipa": "/d͡zʷ/",
    "trHint": "dzu (dudaksıl)",
    "dialectNote": "Batı alfabesine özgü dudaksıl ünsüz.",
    "examples": [
      {
        "id": "L-VERIFIED-02597",
        "form": "хьандзу",
        "meaning": "Tınaz",
        "audioUrl": null
      },
      {
        "id": "L-VERIFIED-01953",
        "form": "бдзумэ",
        "meaning": "Tokmak",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/0/06/%D0%91447%D0%B1%D0%B4%D0%B7%D1%83%D0%BC%D1%8D.ogg"
      }
    ]
  },
  {
    "upper": "Е",
    "lower": "е",
    "category": "vowel",
    "ipa": "/ja/ ~ /e/",
    "trHint": "ye / e",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-VERIFIED-00682",
        "form": "езэон",
        "meaning": "beraber dövüşmek",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/a/a2/%D0%950352%D0%B5%D0%B7%D1%8D%D1%83%D1%8D%D0%BD.ogg"
      },
      {
        "id": "L-VERIFIED-02372",
        "form": "едэон",
        "meaning": "dava etmek",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/5/54/%D0%950286%D0%B5%D0%B4%D1%8D%D1%83%D1%8D%D0%BD.ogg"
      }
    ]
  },
  {
    "upper": "Ё",
    "lower": "ё",
    "category": "vowel",
    "ipa": "/jo/",
    "trHint": "yo",
    "dialectNote": "Yalnızca Rusça/yabancı alıntı ve özel adlarda kullanılır.",
    "examples": [
      {
        "id": "L-SHOFYOR",
        "form": "шофёр",
        "meaning": "sürücü",
        "audioUrl": null
      },
      {
        "id": "L-WIKT-KBD-29590",
        "form": "ёлкэ",
        "meaning": "yılbaşı ağacı, çam ağacı",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ж",
    "lower": "ж",
    "category": "consonant",
    "ipa": "/ʒ/",
    "trHint": "j (orta)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ZHZHY-ADY",
        "form": "жъы",
        "meaning": "eski, yaşlı",
        "audioUrl": null
      },
      {
        "id": "L-ZHEU",
        "form": "жьэу",
        "meaning": "eskiden",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЖЪ",
    "lower": "жъ",
    "category": "digraph",
    "ipa": "/ʐ/",
    "trHint": "jjj (kalın/geriye kıvrık j)",
    "dialectNote": "Batı'ya özgü; Doğu'da çoğu kelimede в karşılık gelir.",
    "examples": [
      {
        "id": "L-ZHZHY-ADY",
        "form": "жъы",
        "meaning": "eski, yaşlı",
        "audioUrl": null
      },
      {
        "id": "L-BZHZHE-HORN-ADY",
        "form": "бжъэ",
        "meaning": "boynuz",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЖЪУ",
    "lower": "жъу",
    "category": "trigraph",
    "ipa": "/ʐʷ/",
    "trHint": "jü / jw (dudaksıl)",
    "dialectNote": "Örn. жъуагъо (yıldız) ↔ KBD вагъуэ.",
    "examples": [
      {
        "id": "L-ZHZHUAGHO-ADY",
        "form": "жъуагъо",
        "meaning": "yıldız",
        "audioUrl": null
      },
      {
        "id": "L-ZEZHZHU-ADY",
        "form": "зэжъу",
        "meaning": "dar",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЖЬ",
    "lower": "жь",
    "category": "digraph",
    "ipa": "/ʑ/",
    "trHint": "j (ince)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ZHY",
        "form": "жьы",
        "meaning": "rüzgar",
        "audioUrl": null
      },
      {
        "id": "L-NANEZH-ADY",
        "form": "нанэжь",
        "meaning": "nine, büyükanne",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "З",
    "lower": "з",
    "category": "consonant",
    "ipa": "/z/",
    "trHint": "z",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-ZAO",
        "form": "зао",
        "meaning": "hengame",
        "audioUrl": null
      },
      {
        "id": "L-ZEU-ADY",
        "form": "зэу",
        "meaning": "ani",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "И",
    "lower": "и",
    "category": "vowel",
    "ipa": "/jə/ ~ /i/",
    "trHint": "yi / i",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-INY",
        "form": "ины",
        "meaning": "İri",
        "audioUrl": null
      },
      {
        "id": "L-IEU",
        "form": "иеу",
        "meaning": "devletleştirmek",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Й",
    "lower": "й",
    "category": "consonant",
    "ipa": "/j/",
    "trHint": "y",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-BAY",
        "form": "бай",
        "meaning": "zengin",
        "audioUrl": null
      },
      {
        "id": "L-PYY",
        "form": "пый",
        "meaning": "antagonist",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "К",
    "lower": "к",
    "category": "consonant",
    "ipa": "/k/",
    "trHint": "k",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KUP",
        "form": "куп",
        "meaning": "grup",
        "audioUrl": null
      },
      {
        "id": "L-KEIN",
        "form": "къин",
        "meaning": "CEFALl",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КУ",
    "lower": "ку",
    "category": "digraph",
    "ipa": "/kʷ/",
    "trHint": "ku (dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KUP",
        "form": "куп",
        "meaning": "grup",
        "audioUrl": null
      },
      {
        "id": "L-KUON",
        "form": "куон",
        "meaning": "bağirmak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КЪ",
    "lower": "къ",
    "category": "digraph",
    "ipa": "/q/",
    "trHint": "q (kalın)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-QUZHZHY-ADY",
        "form": "къужъы",
        "meaning": "armut",
        "audioUrl": null
      },
      {
        "id": "L-L1AQHU-ADY",
        "form": "лӀакъу",
        "meaning": "sülale, soy",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КЪУ",
    "lower": "къу",
    "category": "trigraph",
    "ipa": "/qʷ/",
    "trHint": "qu (dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-QUZHZHY-ADY",
        "form": "къужъы",
        "meaning": "armut",
        "audioUrl": null
      },
      {
        "id": "L-L1AQHU-ADY",
        "form": "лӀакъу",
        "meaning": "sülale, soy",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КӀ",
    "lower": "кӀ",
    "category": "ejective",
    "ipa": "/t͡ʃʼ/ ~ /kʼ/",
    "trHint": "ç' / k' (sıkmalı)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KYMAF-ADY",
        "form": "кӀымаф",
        "meaning": "kış",
        "audioUrl": null
      },
      {
        "id": "L-SHAKO-ADY",
        "form": "шакӀо",
        "meaning": "avcı",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "КӀУ",
    "lower": "кӀу",
    "category": "ejective",
    "ipa": "/kʷʼ/",
    "trHint": "k'u (sıkmalı-dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-SHAKO-ADY",
        "form": "шакӀо",
        "meaning": "avcı",
        "audioUrl": null
      },
      {
        "id": "L-K-ELETS-YK-U",
        "form": "кӀэлэцӀыкӀу",
        "meaning": "Yemlik",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Л",
    "lower": "л",
    "category": "consonant",
    "ipa": "/ɮ/ ~ /l/",
    "trHint": "l",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-LYE",
        "form": "лые",
        "meaning": "fazlalık",
        "audioUrl": null
      },
      {
        "id": "L-LEZH",
        "form": "лэжь",
        "meaning": "calis",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЛЪ",
    "lower": "лъ",
    "category": "digraph",
    "ipa": "/ɬ/",
    "trHint": "lh (soluklu yan)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-LHESH",
        "form": "лъэш",
        "meaning": "has",
        "audioUrl": null
      },
      {
        "id": "L-VERIFIED-02589",
        "form": "лъэб",
        "meaning": "ayak topuğu",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЛӀ",
    "lower": "лӀ",
    "category": "ejective",
    "ipa": "/ɬʼ/",
    "trHint": "l' (sıkmalı yan)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-L1AQHU-ADY",
        "form": "лӀакъу",
        "meaning": "sülale, soy",
        "audioUrl": null
      },
      {
        "id": "L-L-EUZH",
        "form": "лӀэуж",
        "meaning": "uruk",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "М",
    "lower": "м",
    "category": "consonant",
    "ipa": "/m/",
    "trHint": "m",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-VERIFIED-00543",
        "form": "мэу",
        "meaning": "şimdicik",
        "audioUrl": null
      },
      {
        "id": "L-MEZY",
        "form": "мэзы",
        "meaning": "orman",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Н",
    "lower": "н",
    "category": "consonant",
    "ipa": "/n/",
    "trHint": "n",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-NEBZYTS-ADY",
        "form": "нэбзыц",
        "meaning": "kirpik",
        "audioUrl": null
      },
      {
        "id": "L-NANEZH-ADY",
        "form": "нанэжь",
        "meaning": "nine, büyükanne",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "О",
    "lower": "о",
    "category": "vowel",
    "ipa": "/o/ ~ /wa/",
    "trHint": "o / wo",
    "dialectNote": "Batı'da çok sık kullanılır (ör. гъогу, жъуагъо).",
    "examples": [
      {
        "id": "L-GHOGU",
        "form": "гъогу",
        "meaning": "yorucu",
        "audioUrl": null
      },
      {
        "id": "L-SHSHOU-ADY",
        "form": "шъоу",
        "meaning": "bal",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "П",
    "lower": "п",
    "category": "consonant",
    "ipa": "/p/",
    "trHint": "p",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-PAE",
        "form": "пае",
        "meaning": "İçin",
        "audioUrl": null
      },
      {
        "id": "L-PYY",
        "form": "пый",
        "meaning": "antagonist",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ПӀ",
    "lower": "пӀ",
    "category": "ejective",
    "ipa": "/pʼ/",
    "trHint": "p' (sıkmalı)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-P-UN",
        "form": "пӀун",
        "meaning": "gözaltı",
        "audioUrl": null
      },
      {
        "id": "L-P-EGU",
        "form": "ПӀэгу",
        "meaning": "Yatak ortası",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ПӀУ",
    "lower": "пӀу",
    "category": "ejective",
    "ipa": "/pʷʼ/",
    "trHint": "p'u (sıkmalı-dudaksıl)",
    "dialectNote": "Batı alfabesinde ayrı harf sayılır.",
    "examples": [
      {
        "id": "L-P-UN",
        "form": "пӀун",
        "meaning": "gözaltı",
        "audioUrl": null
      },
      {
        "id": "L-P-UAK-E",
        "form": "пӀуакӀэ",
        "meaning": "akici",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Р",
    "lower": "р",
    "category": "consonant",
    "ipa": "/r/",
    "trHint": "r",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-RAM",
        "form": "рам",
        "meaning": "çerçeve",
        "audioUrl": null
      },
      {
        "id": "L-RAZE",
        "form": "разэ",
        "meaning": "memnuniyet",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "С",
    "lower": "с",
    "category": "consonant",
    "ipa": "/s/",
    "trHint": "s",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-SYD",
        "form": "сыд",
        "meaning": "Ne",
        "audioUrl": null
      },
      {
        "id": "L-SAD",
        "form": "сад",
        "meaning": "bahçe",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Т",
    "lower": "т",
    "category": "consonant",
    "ipa": "/t/",
    "trHint": "t",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-TYGHE-SUN-ADY",
        "form": "тыгъэ",
        "meaning": "güneş",
        "audioUrl": null
      },
      {
        "id": "L-TYGHON-ADY",
        "form": "тыгъон",
        "meaning": "çalmak (hırsızlık)",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ТӀ",
    "lower": "тӀ",
    "category": "ejective",
    "ipa": "/tʼ/",
    "trHint": "t' (sıkmalı)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-T1ORE-ADY",
        "form": "тӀорэ",
        "meaning": "iki kere",
        "audioUrl": null
      },
      {
        "id": "L-T1UAZE-ADY",
        "form": "тӀуазэ",
        "meaning": "ikiz",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ТӀУ",
    "lower": "тӀу",
    "category": "ejective",
    "ipa": "/tʷʼ/",
    "trHint": "t'u (sıkmalı-dudaksıl)",
    "dialectNote": "Batı alfabesinde ayrı harf sayılır.",
    "examples": [
      {
        "id": "L-T1UAZE-ADY",
        "form": "тӀуазэ",
        "meaning": "ikiz",
        "audioUrl": null
      },
      {
        "id": "L-T-URYS",
        "form": "тӀурыс",
        "meaning": "kullanılmış",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "У",
    "lower": "у",
    "category": "vowel",
    "ipa": "/w/ ~ /u/",
    "trHint": "w / u",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-UN",
        "form": "ун",
        "meaning": "yatak odası",
        "audioUrl": null
      },
      {
        "id": "L-UDY-ADY",
        "form": "уды",
        "meaning": "afsuncu",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ф",
    "lower": "ф",
    "category": "consonant",
    "ipa": "/f/",
    "trHint": "f",
    "dialectNote": "Batı'da birçok kelimede Doğu'daki ху sesine denk gelir (мафэ ↔ махуэ).",
    "examples": [
      {
        "id": "L-GHEMAFE-ADY",
        "form": "гъэмафэ",
        "meaning": "yaz",
        "audioUrl": null
      },
      {
        "id": "L-KYMAF-ADY",
        "form": "кӀымаф",
        "meaning": "kış",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Х",
    "lower": "х",
    "category": "consonant",
    "ipa": "/x/",
    "trHint": "x (hırıltılı h)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KHE",
        "form": "хъэ",
        "meaning": "Ağ / File",
        "audioUrl": null
      },
      {
        "id": "L-XYM",
        "form": "хым",
        "meaning": "Derinlik",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХЪ",
    "lower": "хъ",
    "category": "digraph",
    "ipa": "/χ/",
    "trHint": "xh (kalın h)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KHE",
        "form": "хъэ",
        "meaning": "Ağ / File",
        "audioUrl": null
      },
      {
        "id": "L-KHOU",
        "form": "хъоу",
        "meaning": "yatağa düşmek",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХЪУ",
    "lower": "хъу",
    "category": "trigraph",
    "ipa": "/χʷ/",
    "trHint": "xhu (dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-KHUAT",
        "form": "хъуат",
        "meaning": "ravine",
        "audioUrl": null
      },
      {
        "id": "L-KHURAY",
        "form": "хъурай",
        "meaning": "Çevre",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ХЬ",
    "lower": "хь",
    "category": "digraph",
    "ipa": "/ħ/",
    "trHint": "h (boğaz h)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-HABL-ADY",
        "form": "хьабл",
        "meaning": "mahalle",
        "audioUrl": null
      },
      {
        "id": "L-SHYNAHYZHZH-ADY",
        "form": "шынахьыжъ",
        "meaning": "ağabey, abi",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ц",
    "lower": "ц",
    "category": "consonant",
    "ipa": "/t͡s/",
    "trHint": "ts",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-TSYZE",
        "form": "цызэ",
        "meaning": "Vizon",
        "audioUrl": null
      },
      {
        "id": "L-TSYDY",
        "form": "цыды",
        "meaning": "yapiskan",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЦУ",
    "lower": "цу",
    "category": "digraph",
    "ipa": "/t͡sʷ/",
    "trHint": "tsü / tsu (dudaksıl)",
    "dialectNote": "Batı alfabesinde ayrı harf sayılır.",
    "examples": [
      {
        "id": "L-TSUNDY-ADY",
        "form": "цунды",
        "meaning": "kuzgun",
        "audioUrl": null
      },
      {
        "id": "L-TSU",
        "form": "цу",
        "meaning": "öküz, sığır",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЦӀ",
    "lower": "цӀ",
    "category": "ejective",
    "ipa": "/t͡sʼ/",
    "trHint": "ts' (sıkmalı)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-TS-YF",
        "form": "цӀыф",
        "meaning": "hazımlı",
        "audioUrl": null
      },
      {
        "id": "L-TS1YN",
        "form": "цӀын",
        "meaning": "dışkılamak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ч",
    "lower": "ч",
    "category": "consonant",
    "ipa": "/t͡ʃ/",
    "trHint": "ç",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-CHAN",
        "form": "чан",
        "meaning": "keskin, sivri, çevik",
        "audioUrl": null
      },
      {
        "id": "L-CHYY",
        "form": "чый",
        "meaning": "Öksürük",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЧЪ",
    "lower": "чъ",
    "category": "digraph",
    "ipa": "/ʈ͡ʂ/",
    "trHint": "çç (kalın ç)",
    "dialectNote": "Batı'ya özgü; Doğu'da ж / дж karşılığına denk gelebilir (чъыгы ↔ жыг).",
    "examples": [
      {
        "id": "L-CHYGY",
        "form": "чъыгы",
        "meaning": "Ağızlık imalinde kullanılan ağaç türü",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/46/Ady-%D1%87%D1%8A%D1%8B%D0%B3%D1%8B.oga?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original"
      },
      {
        "id": "L-CHCHYR-ADY",
        "form": "чъыр",
        "meaning": "çelik",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЧӀ",
    "lower": "чӀ",
    "category": "ejective",
    "ipa": "/t͡ʂʼ/",
    "trHint": "ç' (kalın sıkmalı)",
    "dialectNote": "Batı'ya özgü; Doğu'daki щӀ sesine karşılık gelir (чӀыгу ↔ щӀыгу).",
    "examples": [
      {
        "id": "L-CH1YGU-ADY",
        "form": "чӀыгу",
        "meaning": "toprak, arazi",
        "audioUrl": null
      },
      {
        "id": "L-CH1EGH-ADY",
        "form": "чӀэгъ",
        "meaning": "alt, dip",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ш",
    "lower": "ш",
    "category": "consonant",
    "ipa": "/ʃ/",
    "trHint": "ş (orta)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-SHAKO-ADY",
        "form": "шакӀо",
        "meaning": "avcı",
        "audioUrl": null
      },
      {
        "id": "L-SHE",
        "form": "шэ",
        "meaning": "süt; yağ, iç yağı",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШЪ",
    "lower": "шъ",
    "category": "digraph",
    "ipa": "/ʂ/",
    "trHint": "şşş (kalın/sürtünmeli ş)",
    "dialectNote": "Batı'ya özgü; Doğu'da çoğunlukla ф veya щ karşılık gelir.",
    "examples": [
      {
        "id": "L-SHSHABE-ADY",
        "form": "шъабэ",
        "meaning": "yumuşak, nârin",
        "audioUrl": null
      },
      {
        "id": "L-SHSHOU-ADY",
        "form": "шъоу",
        "meaning": "bal",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШЪУ",
    "lower": "шъу",
    "category": "trigraph",
    "ipa": "/ʂʷ/",
    "trHint": "şü (dudaksıl kalın ş)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-SHSHUIN-ADY",
        "form": "шъуин",
        "meaning": "ıslık çalmak, ötmek",
        "audioUrl": null
      },
      {
        "id": "L-HAKUNOV-PLANT-186",
        "form": "пхъэмышъу",
        "meaning": "mantar meşesi",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШӀ",
    "lower": "шӀ",
    "category": "ejective",
    "ipa": "/ʂʼ/",
    "trHint": "ş' (sıkmalı)",
    "dialectNote": "Batı'ya özgü; Doğu'daki фӀ sesinin karşılığıdır (шӀу ↔ фӀы).",
    "examples": [
      {
        "id": "L-SH1YN-ADY",
        "form": "шӀын",
        "meaning": "yapmak, etmek",
        "audioUrl": null
      },
      {
        "id": "L-SH1EN-ADY",
        "form": "шӀэн",
        "meaning": "bilmek",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШӀУ",
    "lower": "шӀу",
    "category": "ejective",
    "ipa": "/ʂʷʼ/",
    "trHint": "ş'ü (sıkmalı-dudaksıl)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-SH1U-ADY",
        "form": "шӀу",
        "meaning": "iyi",
        "audioUrl": null
      },
      {
        "id": "L-SH1UFES-ADY",
        "form": "шӀуфэс",
        "meaning": "selam",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Щ",
    "lower": "щ",
    "category": "consonant",
    "ipa": "/ɕ/",
    "trHint": "ş (ince/yumuşak)",
    "dialectNote": "Batı'da ince щ, Doğu'daki kalın щ'den yumuşaktır.",
    "examples": [
      {
        "id": "L-SHCHECH",
        "form": "щэч",
        "meaning": "gerçekli",
        "audioUrl": null
      },
      {
        "id": "L-SHCHYR",
        "form": "щыр",
        "meaning": "Köpek yavrusu, enik",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ы",
    "lower": "ы",
    "category": "vowel",
    "ipa": "/ə/",
    "trHint": "ı",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-FYZHY",
        "form": "фыжьы",
        "meaning": "Beyaz",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/e/e3/Ady-%D1%84%D1%8B%D0%B6%D1%8C%D1%8B.oga?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original"
      },
      {
        "id": "L-VERIFIED-00590",
        "form": "гохын",
        "meaning": "karelemek",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/40/%D0%93%D1%83157%D0%B3%D1%83%D1%8D%D1%85%D1%8B%D0%BD.ogg"
      }
    ]
  },
  {
    "upper": "Э",
    "lower": "э",
    "category": "vowel",
    "ipa": "/ɐ/ ~ /a/",
    "trHint": "e / açık a",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-VERIFIED-01594",
        "form": "гууэ",
        "meaning": "nabız",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/2/21/%D0%93%D1%83330%D0%B3%D1%83%D0%BE.ogg"
      },
      {
        "id": "L-VERIFIED-00682",
        "form": "езэон",
        "meaning": "beraber dövüşmek",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/a/a2/%D0%950352%D0%B5%D0%B7%D1%8D%D1%83%D1%8D%D0%BD.ogg"
      }
    ]
  },
  {
    "upper": "Ю",
    "lower": "ю",
    "category": "vowel",
    "ipa": "/ju/",
    "trHint": "yu",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-AUTO-01241",
        "form": "юстицэ",
        "meaning": "sistem",
        "audioUrl": null
      },
      {
        "id": "L-VERIFIED-02049",
        "form": "бюджет",
        "meaning": "bütçe",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/3/33/%D0%91897%D0%B1%D1%8E%D0%B4%D0%B6%D0%B5%D1%82.ogg"
      }
    ]
  },
  {
    "upper": "Я",
    "lower": "я",
    "category": "vowel",
    "ipa": "/jaː/",
    "trHint": "ya",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-YAT",
        "form": "ят",
        "meaning": "fitre",
        "audioUrl": null
      },
      {
        "id": "L-YAN",
        "form": "ян",
        "meaning": "baba anne",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ъ",
    "lower": "ъ",
    "category": "sign",
    "ipa": "—",
    "trHint": "sertleştirme işareti",
    "dialectNote": "жъ, чъ, шъ bileşiklerinde ve alıntılarda kullanılır.",
    "examples": [
      {
        "id": "L-PCHE",
        "form": "пчъэ",
        "meaning": "kapı",
        "audioUrl": null
      },
      {
        "id": "L-CHYGY",
        "form": "чъыгы",
        "meaning": "Ağızlık imalinde kullanılan ağaç türü",
        "audioUrl": "https://upload.wikimedia.org/wikipedia/commons/4/46/Ady-%D1%87%D1%8A%D1%8B%D0%B3%D1%8B.oga?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original"
      }
    ]
  },
  {
    "upper": "Ь",
    "lower": "ь",
    "category": "sign",
    "ipa": "—",
    "trHint": "inceltme işareti",
    "dialectNote": "жь, хь, лъ, Ӏ bileşiklerinde ince/özel ses kurar.",
    "examples": [
      {
        "id": "L-NANEZH-ADY",
        "form": "нанэжь",
        "meaning": "nine, büyükanne",
        "audioUrl": null
      },
      {
        "id": "L-SHYNAHYZHZH-ADY",
        "form": "шынахьыжъ",
        "meaning": "ağabey, abi",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "Ӏ",
    "lower": "Ӏ",
    "category": "sign",
    "ipa": "/ʔ/",
    "trHint": "paloçka",
    "dialectNote": "Gırtlak durması ve sıkmalı ünsüz üreticisi.",
    "examples": [
      {
        "id": "L-1E",
        "form": "Ӏэ",
        "meaning": "el",
        "audioUrl": null
      },
      {
        "id": "L-L1AQHU-ADY",
        "form": "лӀакъу",
        "meaning": "sülale, soy",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ӀУ",
    "lower": "Ӏу",
    "category": "digraph",
    "ipa": "/ʔʷ/",
    "trHint": "‘u (dudaksıl kesme)",
    "dialectNote": "",
    "examples": [
      {
        "id": "L-USH",
        "form": "Ӏуш",
        "meaning": "bilge",
        "audioUrl": null
      },
      {
        "id": "L-UGHO",
        "form": "Ӏугъо",
        "meaning": "duhan",
        "audioUrl": null
      }
    ]
  }
];

export const WESTERN_EXTRA_CLUSTERS: ExtraSoundCluster[] = [
  {
    "upper": "ЖЪО",
    "lower": "жъо",
    "ipa": "/ʐʷə/ ~ /ʐo/",
    "trHint": "jö",
    "note": "Alfabede yer almayan -о bileşimi (жъу + э).",
    "examples": [
      {
        "id": "L-MYZHZHO-ADY",
        "form": "мыжъо",
        "meaning": "taş",
        "audioUrl": null
      },
      {
        "id": "L-GUZHZHON-ADY",
        "form": "гужъон",
        "meaning": "gecikmek",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЖЪУ",
    "lower": "жъу",
    "ipa": "/ʐʷ/",
    "trHint": "jü / jw",
    "note": "Batı alfabesinde yer alan yuvarlak жъ sesi.",
    "examples": [
      {
        "id": "L-ZHZHUAGHO-ADY",
        "form": "жъуагъо",
        "meaning": "yıldız",
        "audioUrl": null
      },
      {
        "id": "L-ZEZHZHU-ADY",
        "form": "зэжъу",
        "meaning": "dar",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЦО",
    "lower": "цо",
    "ipa": "/t͡sʷə/ ~ /t͡so/",
    "trHint": "tsö",
    "note": "Alfabede yer almayan -о bileşimi (цу + э).",
    "examples": [
      {
        "id": "L-IUTSON",
        "form": "иуцон",
        "meaning": "devletleşmek",
        "audioUrl": null
      },
      {
        "id": "L-TEUTSON",
        "form": "теуцон",
        "meaning": "basmak",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ЦУ",
    "lower": "цу",
    "ipa": "/t͡sʷ/",
    "trHint": "tsü / tsu",
    "note": "Batı alfabesinde yer alan yuvarlak ц sesi.",
    "examples": [
      {
        "id": "L-TSUNDY-ADY",
        "form": "цунды",
        "meaning": "kuzgun",
        "audioUrl": null
      },
      {
        "id": "L-TSU",
        "form": "цу",
        "meaning": "öküz, sığır",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШЪО",
    "lower": "шъо",
    "ipa": "/ʂʷə/ ~ /ʂo/",
    "trHint": "şö",
    "note": "Alfabede yer almayan -о bileşimi (шъу + э).",
    "examples": [
      {
        "id": "L-SHSHOU-ADY",
        "form": "шъоу",
        "meaning": "bal",
        "audioUrl": null
      },
      {
        "id": "L-BITKI-00232",
        "form": "Шъоучъыг",
        "meaning": "gladiçya",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШЪУ",
    "lower": "шъу",
    "ipa": "/ʂʷ/",
    "trHint": "şü / şw",
    "note": "Batı alfabesinde yer alan yuvarlak шъ sesi.",
    "examples": [
      {
        "id": "L-SHSHUIN-ADY",
        "form": "шъуин",
        "meaning": "ıslık çalmak, ötmek",
        "audioUrl": null
      },
      {
        "id": "L-HAKUNOV-PLANT-186",
        "form": "пхъэмышъу",
        "meaning": "mantar meşesi",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШӀО",
    "lower": "шӀо",
    "ipa": "/ʂʷʼə/ ~ /ʂʼo/",
    "trHint": "ş'ö",
    "note": "Alfabede yer almayan -о bileşimi (шӀу + э); KBD фӀэ karşılığı.",
    "examples": [
      {
        "id": "L-SH1U-ADY",
        "form": "шӀу",
        "meaning": "iyi",
        "audioUrl": null
      },
      {
        "id": "L-SH1UFES-ADY",
        "form": "шӀуфэс",
        "meaning": "selam",
        "audioUrl": null
      }
    ]
  },
  {
    "upper": "ШӀУ",
    "lower": "шӀу",
    "ipa": "/ʂʷʼ/",
    "trHint": "ş'ü / ş'w",
    "note": "Batı alfabesinde yer alan sıkmalı-dudaksıl ş' sesi.",
    "examples": [
      {
        "id": "L-SH1U-ADY",
        "form": "шӀу",
        "meaning": "iyi",
        "audioUrl": null
      },
      {
        "id": "L-SH1UFES-ADY",
        "form": "шӀуфэс",
        "meaning": "selam",
        "audioUrl": null
      }
    ]
  }
];

export const DIALECT_SOUND_CORRESPONDENCES: DialectCorrespondence[] = [
  { kbd: 'В / в', ady: 'ЖЪ / жъ', soundNote: 'Doğu v sesi çoğu ortak kökte Batı жъ sesine denk gelir.', pairLabel: 'вагъуэ ↔ жъуагъо (yıldız)' },
  { kbd: 'Ф / ф', ady: 'ШЪ / шъ', soundNote: 'Doğu ф sesi pek çok kökte Batı sürtünmeli шъ sesine karşılık gelir.', pairLabel: 'фо ↔ шъоу (bal) · мафэ (Batı ф) ↔ махуэ (Doğu ху)' },
  { kbd: 'ФӀ / фӀ', ady: 'ШӀ / шӀ', soundNote: 'Sıkmalı dudağa karşı sıkmalı sürtünmeli ş’ düzenli ses denkliğidir.', pairLabel: 'фӀы ↔ шӀу (iyi) · фӀэхъус ↔ шӀуфэс (selam)' },
  { kbd: 'ЩӀ / щӀ', ady: 'ЧӀ / чӀ', soundNote: 'Doğu sıkmalı щӀ sesi Batı’da kalın sıkmalı чӀ olur.', pairLabel: 'щӀыгу ↔ чӀыгу (toprak) · щӀагъ ↔ чӀэгъ (alt)' },
  { kbd: 'Ж / ж', ady: 'ЧЪ / чъ', soundNote: 'Ortak kelimelerde Doğu ж/дж ile Batı kalın чъ arasında geçiş görülür.', pairLabel: 'жыг ↔ чъыгы (ağaç)' },
  { kbd: 'ХУ / ху', ady: 'Ф / ф', soundNote: 'Doğu dudaksıl ху bileşimi Batı’da f (ф) olarak gerçekleşir.', pairLabel: 'махуэ ↔ мафэ (gün) · хуабэ ↔ фабэ (sıcak)' },
  { kbd: 'Ш vs Щ', ady: 'Щ vs Шъ', soundNote: 'Aynı Kiril harfi iki lehçede farklı tonlanır: Doğu’da ш ince, щ kalın; Batı’da щ ince, шъ kalındır.', pairLabel: 'щхьэ ↔ шъхьэ (baş)' },
  { kbd: 'Уэ / Ӏуэ', ady: 'О / Ӏо', soundNote: 'Batı alfabesindeki о / Ӏо sesleri Doğu yazımında genellikle уэ / Ӏуэ biçimindedir.', pairLabel: 'гъуэгу ↔ гъогу (yol) · Ӏуэху ↔ Ӏоф (iş)' },
];

export const ALPHABET_TIMELINE: TimelineEvent[] = [
  { year: '1840', author: 'Negume Şore (Нэгумэ Шорэ)', script: 'Kiril', region: 'Çerkesya', note: 'İlk sistematik Kiril temelli Çerkes alfabesi denemesi.' },
  { year: '1843', author: 'Negume Şore (Нэгумэ Шорэ)', script: 'Arap', region: 'Çerkesya', note: 'Arap-Fars harflerine dayalı alfabe çalışması.' },
  { year: '1853–1855', author: 'Bırsey Wumar (Бырсей Умар)', script: 'Arap', region: 'Çerkesya', note: 'Tiflis’te 14 Mart 1853’te ilk Çerkesçe okuma kitabını yayımladı; Adıgey ve KÇC’de yazı dili günü sayılır.' },
  { year: '1861–1865', author: 'Bırsey Wumar, P. K. Uslar, Hat’oxhuşoque Qaziy', script: 'Kiril', region: 'Çerkesya', note: 'Kafkas dilleri araştırmaları çerçevesinde geliştirilen erken Kiril uyarlamaları.' },
  { year: '1878–1920', author: 'Ançoqu Hejıbeç, Paş’e Beçmırze, G. Lopatinski, Fenziy Mejid, Ts’ağue Nuriy, Bekux Ahmed, Şerel’oque Talhusten', script: 'Karma', region: 'Çerkesya', note: '1922 öncesi Çerkesya’da Kiril ve Arap temelli çoklu alfabe denemeleri.' },
  { year: '1897–1921', author: 'Tharxet Ahmet Cavit Paşa, Dr. Pçıhal’ıqu Mehmet Ali, Neğuç Yusuf Suat, Huvaj Kemal, Şemsettin Bey, Met Çünatıque Yusuf İzzet Paşa, Blenaw Bateque Harun, Xıdzel’ İbrahim', script: 'Arap', region: 'Diaspora', note: 'Osmanlı ve Şam/Suriye çevresinde hazırlanan Arap (ve özgün) harfli alfabeler ve Ğuaze gazetesi.' },
  { year: '1912–1926', author: 'Dr. Pçıhal’ıqu Mehmet Ali, Blenaw Bateque Harun, Tsey Ömer Hilmi', script: 'Latin', region: 'Diaspora', note: 'İstanbul, Kuneytra (Marc gazetesi) ve Halep’te hazırlanan erken Latin temelli Çerkes alfabeleri.' },
  { year: '1923–1927', author: 'N. F. Yakovlev, Xhuran Batiy, Borıquey T’ut’e, Bekux Ahmed, Aşhemaf Dawud', script: 'Latin', region: 'Çerkesya', note: 'Erken Sovyet döneminde Latin alfabesine geçiş; Batı’da 1927’de resmileşip 10 yıl kullanıldı.' },
  { year: '1936 / 1938', author: 'Borıquey T’ut’e (Doğu) & Resmî Reform (Batı)', script: 'Kiril', region: 'Çerkesya', note: 'Doğu (1936) ve Batı (1938) Çerkesçelerinde günümüzde hâlâ kullanılan Kiril alfabeleri resmileşti.' },
  { year: '1952–2012', author: 'K’ube Şaban (1952), Ortak Latin Komisyonu (2003), Naje Ali İhsan Tarı (2012)', script: 'Latin', region: 'Diaspora', note: 'Ürdün ve Türkiye’de (Özdemir Özbay, Fahri Huvaj, Murat Papşu, M. Emin Kaynar ve Konya denemesi) Latin alfabesi önerileri.' },
];
