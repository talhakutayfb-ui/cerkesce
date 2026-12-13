# TASK_TAXO_002_CAT_SOURCE_INVENTORY

- Incelenen CAT dosyasi: **10/10**
- Eksik CAT dosyasi: **yok**
- Toplam terim kaydi: **448**
- Uyari: NORMALIZED_MATCH, palochka varyanti birlesmesidir; otomatik kabul degil, gozden gecirme gerektirir.
- Uyari: MULTIPLE_MATCHES durumunda hicbir aday otomatik secilmemistir.

## 1. Dosya bazinda envanter ve eslesme oranlari

| Dosya | Terim | Ing. yok | UNPARSED | EXACT | NORMALIZED | MULTIPLE | NOT_FOUND |
|---|---:|---:|---:|---:|---:|---:|---:|
| CAT.Anatomy.md | 40 | 1 | 1 | 24 | 0 | 0 | 16 |
| CAT.Animal.md | 118 | 6 | 6 | 66 | 0 | 1 | 51 |
| CAT.Color.md | 53 | 5 | 5 | 12 | 0 | 0 | 41 |
| CAT.Family.md | 15 | 1 | 1 | 10 | 0 | 1 | 4 |
| CAT.Flora.md | 73 | 0 | 0 | 46 | 0 | 1 | 26 |
| CAT.Nature.md | 23 | 3 | 3 | 1 | 0 | 0 | 22 |
| CAT.Number.md | 55 | 0 | 0 | 11 | 0 | 0 | 44 |
| CAT.Occupation.md | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| CAT.People.md | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| CAT.Time.md | 70 | 1 | 1 | 44 | 0 | 0 | 26 |

## 2. Kavram registry dogrulamasi

- Gecerli conceptId (terim bazinda): **217**
- Registry'de bulunmayan / conceptId'siz eslesen terim: **0**
- concepts.json icinde mukerrer conceptId sayisi: **0**
- Tespit edilen lexeme alanlari: WF, _source, ady, adygheEquivalent, aliases, alternateMeanings, ar, audio, audioAuthor, audioDuration, audioFile, audioLicense, audioSource, audioStatus, audioUrl, audio_source, category, circassianDefinition, citation, compounds, concept, conceptId, conceptIdGecersiz, conceptNorm, corpusEvidence, corpusExamples, corpusFrequency, corpusFrequencyAdy, corpusFrequencyKbd, crossDialectEquivalents, derivation, derivedForms, derivedWords, dialect, dialectNote, dialectVariants, dictionaryEvidence, donorLanguage, eastForm, en, entry_type, etymology, etymologyType, examples, examplesCount, examplesSource, examples_arsiv, explanations, form, frequency, fromPDF, headword, homonymGroupId, homonymIndex, id, idiomCount, idioms, integrationPeriod, ipa, ipaSource, isExempt, isLemma, kaynakSayisi, kesisen, language, lastEdit, lastEditor, lastReason, latinName, layer, legacyIds, lemma, lemmaId, lemmaStatus, literalMeaning, literalMeaningAdy, literalMeaningSource, loanLayer, meaning, note, notes, oldFamily, partOfSpeech, pdfPage, pos, posConflict, posConflictConfidence, posConflictRule, pos_reason, pos_status, present, proverbs, relatedConcepts, root, rootForm, rootId, rootIds, rootIdsSource, ru, scientificName, secondaryPos, semanticDomain, senseNumber, senses, source, sources, status, subConceptId, synonyms, synthetic_reason, tags, taxonomyFamily, tr, trSource, tr_status, transitivity, translationSource, translations, uncertain_reason, updatedAt, variant, variants, verified, word, wordFamily, wordFamilyId, wordFamilySource
- Turkce etiket, acik tr alani bulunamazsa bos birakildi (uydurma etiket yok).

## 3. Mukerrer terimler

- Dosya ici mukerrer grup: **14**; dosyalar arasi mukerrer grup: **1**
- Toplam mukerrer terim grubu (birlesim): **15**

- IC: CAT.Animal.md :: хьэндырабгъуэ -> [('хьэндырабгъуэ', 98, '- _butterfly'), ('хьэндырабгъуэ', 104, 'жгъей_ - _moth')]
- IC: CAT.Animal.md :: bʁar -> [('bʁar', 166, 'qʷaːɮabzəw jən dədaɕ_ - _an eagle is a very big bird'), ('bʁar', 167, 'jəqʷətʃʼa qʷaːɮabzəw jənɕ_ - _an eagle is a very big bird')]
- IC: CAT.Color.md :: ʁʷa -> [('ʁʷa', 23, '- _ginger'), ('ʁʷa', 32, '- yellow')]
- IC: CAT.Family.md :: щыкъу -> [('щыкъу', 23, 'адэ_ "wife\'s father"'), ('щыкъу', 24, 'анэ_ "wife\'s mother"'), ('щыкъу', 25, 'щIалэ_ "wife\'s brother"'), ('щыкъу', 26, 'хъыджэбз_ "wife\'s sister"')]
- IC: CAT.Flora.md :: балыджэ -> [('балыджэ', 25, '- _turnip'), ('балыджэ', 45, '- _radish')]
- IC: CAT.Flora.md :: мэракiуэ -> [('мэракIуэ', 59, '- _berry_, _strawberry'), ('мэракIуэ', 60, '- _strawberry')]
- IC: CAT.Nature.md :: waʃx -> [('waʃx', 13, '- _rain'), ('waʃx', 16, 'qawʃx_ - _it rains'), ('waʃx', 17, 'qaʃxaːɕ_ - _it rained'), ('waʃx', 18, 'qaʃxənəw_ - _it will rain')]
- IC: CAT.Nature.md :: was -> [('was', 20, ''), ('was', 22, 'qaws_ - _it snows'), ('was', 23, 'qasaːɕ_ - _it snowed'), ('was', 24, 'qasənəw_ - _it will snow')]
- IC: CAT.Nature.md :: wa -> [('wa', 26, ''), ('wa', 28, 'qawx_ - _it hails'), ('wa', 29, 'qaxaːɕ_ - _it hailed'), ('wa', 30, 'qaxənəw_ - _it will hail')]
- IC: CAT.Time.md :: зэзэмызэ -> [('зэзэмызэ', 7, '- _sometimes'), ('зэзэмызэ', 15, 'къэхъу_, _гъуэтыгъуей')]
- IC: CAT.Time.md :: пщэдей -> [('пщэдей', 25, '- _tomorrow'), ('пщэдей', 26, 'жэщ_ - _tomorrow evening')]
- IC: CAT.Time.md :: тхьэмахуэ -> [('тхьэмахуэ', 56, '- _week'), ('тхьэмахуэ', 64, '- _Sunday')]
- IC: CAT.Time.md :: махуэм -> [('махуэм', 74, 'и кIыхьыгъуэ зэман_ - _summer solstice'), ('махуэм', 75, 'и кIэщIыгъуэ зэман_ - _winter solstice')]
- IC: CAT.Time.md :: гъатхэпэ -> [('гъатхэпэ', 85, '- _March'), ('гъатхэпэ', 101, '- _March')]
- ARASI: хьэ -> ['CAT.Animal.md', 'CAT.Flora.md']

## 4. Eslesmeyen terimler (NOT_FOUND)

- CAT.Anatomy.md:3 | - | 
- CAT.Anatomy.md:5 | дзажэналъэ_ - _rib | cf. _dzaːʒa_ _side_ + _naːɬa_ _fiber
- CAT.Anatomy.md:6 | Iупэ | - _lip
- CAT.Anatomy.md:9 | напIэ | - _eye lid
- CAT.Anatomy.md:10 | Iэпкълъэпкъ | - _body
- CAT.Anatomy.md:15 | тхьэкIумэ | - _ear
- CAT.Anatomy.md:18 | натIэ | - _foreheard
- CAT.Anatomy.md:20 | нэкIу | -
- CAT.Anatomy.md:23 | натIэзэрыхьэ | - _temple
- CAT.Anatomy.md:24 | нэзэрыхьэ | - _temple
- CAT.Anatomy.md:25 | нэкIущхьэ | - _cheek
- CAT.Anatomy.md:36 | Iэблэ | - _hand
- CAT.Anatomy.md:37 | Iэпщэ | - _wrist
- CAT.Anatomy.md:38 | Iэпэ | - _finger
- CAT.Anatomy.md:39 | Iэпхъуамбэ | - _finger on hand
- CAT.Anatomy.md:40 | IэфракIэ | - _elbow
- CAT.Animal.md:2 | Iэщышхуэ | - *cattle
- CAT.Animal.md:9 | виплIэкъу | 
- CAT.Animal.md:13 | тIы | sheep
- CAT.Animal.md:15 | тхущIэ | - _five years old sheep
- CAT.Animal.md:16 | тIущIэ | - _two years old sheep
- CAT.Animal.md:21 | гъэлъэхъутущIэ | 
- CAT.Animal.md:22 | гъэлъэхъущыщIэ | 
- CAT.Animal.md:23 | гъэлъэхъущIэ | 
- CAT.Animal.md:28 | чыцI | - _kid
- CAT.Animal.md:31 | хыщIэ | - _six years old castrated goat/sheep
- CAT.Animal.md:36 | кхъуэус | - *wild boar
- CAT.Animal.md:38 | кхъуэпIащэ_ - _boar | lit. _кхъуэ_ _pig_ + _пIащэ_ _big, massive
- CAT.Animal.md:39 | мэзыкхъуэ_ - _boar | lit. _мэз_ _forest_ + _кхъуэ_ _pig
- CAT.Animal.md:42 | шыщIэ_ - _foal | horse baby/child
- CAT.Animal.md:45 | хакIуэ | - _stallion
- CAT.Animal.md:46 | хакIуэпщIэ | - _3-4 years old stallion
- CAT.Animal.md:59 | дыгъужь_ - _wolf | lit. _old thief
- CAT.Animal.md:60 | бажэдзэ | - _lynx
- CAT.Animal.md:68 | кIэпхъ | - _squirrel
- CAT.Animal.md:72 | щIыIубнэф | - _mole
- CAT.Animal.md:73 | тхьэкIумэкIыхь_ - _rabbit | cf. _тхьэкIумэ_ _ear_ + _кIыхь_ _long
- CAT.Animal.md:77 | шындырхъэу | - _lizard
- CAT.Animal.md:80 | хьэндыркъуакъуэцIэнлъ | 
- CAT.Animal.md:82 | псышындырхъо | - _newt
- CAT.Animal.md:87 | цIэ | - _louse
- CAT.Animal.md:89 | цIыв | - _beetle
- CAT.Animal.md:91 | бадзэ_- | fly
- CAT.Animal.md:100 | хьэпIацIэ | - _worm_, _larva
- CAT.Animal.md:103 | щIыбжьэ | - _bumble bee_ (_ɕʼə_ _earth_ + _bʑa_ _bee_)
- CAT.Animal.md:105 | хьэдзыгъуанэшхуэ_ - _hornet | хьэдзыгъуанэ_ _wasp_ + _-шхуэ_ _big
- CAT.Animal.md:106 | бадзапцIэ_ - _midge | бадзэ_ _fly_ + _пцIэ_ _??
- CAT.Animal.md:107 | бадзэшхуэ_ - _horsefly | бадзэ_ _fly_ + _-шхуэ_ _big
- CAT.Animal.md:110 | хъумпIэцIэдж | - _ant
- CAT.Animal.md:115 | мэлхьэпIэтIэ | - _tick
- CAT.Animal.md:126 | бэбыщ | - _duck
- CAT.Animal.md:127 | псыджэд_ - _duck | псы_ _water_ + _джэд_ _chicken
- CAT.Animal.md:132 | къуэнщIэ_ | qʷaːɮa - _rook
- CAT.Animal.md:134 | вынд_ | къуалэжь_ - _raven
- CAT.Animal.md:147 | пцIэщхъуэ | - _swallow
- CAT.Animal.md:149 | жыгыуIу_ - _woodpecker | cf. _жыг_ _tree_ + _уIун
- CAT.Animal.md:150 | кIыгуугу | - _cuckoo
- CAT.Animal.md:154 | бдзэжьей_ - _fish | cf. orginally meant _small fish
- CAT.Animal.md:155 | бдзэ_ - _sturgeon | cf. in the past it probably meant _big fish
- CAT.Animal.md:160 | tʃʼaxʷ | - animals/birds with a white tail
- CAT.Animal.md:163 | qʷədaːmam | qʷaːrʁ tajsɕ_ - _a crow sits on the branch
- CAT.Animal.md:164 | wənaɕħam | tħarəqʷa tajsɕ_- _a pidgeon sits on the roof
- CAT.Animal.md:165 | жыгым | жьынду тесщ_ - _an owl sits on the tree
- CAT.Animal.md:166 | bʁar | qʷaːɮabzəw jən dədaɕ_ - _an eagle is a very big bird
- CAT.Animal.md:167 | bʁar | jəqʷətʃʼa qʷaːɮabzəw jənɕ_ - _an eagle is a very big bird
- CAT.Animal.md:168 | ʒəɣəwəʔʷər | qʷaːɮabzəw pʼaːɕaɕ_ -
- CAT.Animal.md:170 | sət | xʷada qʷaːɮabzəwxa ʁatxam qaɬataʒra_ - _which birds fly away in spring
- CAT.Color.md:6 | цIыплъ | - red, scarlet
- CAT.Color.md:11 | щIыху | - blue
- CAT.Color.md:17 | щхъуантIэ | - _green_, _light blue
- CAT.Color.md:19 | фIыцIэ | - black
- CAT.Color.md:21 | tʃʼəfʼ | 
- CAT.Color.md:23 | ʁʷa | - _ginger
- CAT.Color.md:24 | qʷaxʷ | - _brown grey
- CAT.Color.md:25 | brəwɮ | - _grey
- CAT.Color.md:26 | tχʷa | - _light ginger
- CAT.Color.md:27 | qaːɕχʷa | - _light blue
- CAT.Color.md:31 | pɬə | - red
- CAT.Color.md:32 | ʁʷa | - yellow
- CAT.Color.md:33 | xʷə | - white
- CAT.Color.md:34 | fʼə | - black
- CAT.Color.md:40 | qaːzʃərəfa | - cremey, light yellowish (cf. _qaːzʃər_)
- CAT.Color.md:41 | wədzəfa_ - green | cf. _wədz_ _grass
- CAT.Color.md:42 | ʃəbzəjjəfa | - bright red (cf. _ʃəbzəj_ _red pepper_)
- CAT.Color.md:43 | tħambəɮəfa_ - _pink | cf._tħambəɮ_ _lungs
- CAT.Color.md:44 | bʒandaχʷədʒadətʃʼaːfa | - _light blue_ (lit. _bʒandaχʷ_ _starling_ + _dʒadətʃʼa_ _egg_)
- CAT.Color.md:46 | ʃaːqaːfa_ - _violet | cf. _ʃaːqa_ _ink
- CAT.Color.md:49 | ʁʷaʑpɬəʑəfa_ - _orange | cf. _ʁʷaʑ_ _yellow_ + _pɬəʑ_ _red
- CAT.Color.md:52 | -bza | and _-ps_ seem to denote the brighter version of the stem.
- CAT.Color.md:53 | ɕ'əxʷəbza_ | ɕ'əxʷəps_ - bright blue
- CAT.Color.md:54 | fʼətsʼaːbza | 
- CAT.Color.md:55 | pɬəʑəps | - solid red
- CAT.Color.md:56 | pɬəʑəbza | - bright red
- CAT.Color.md:59 | xʷəʔʷa | - _whitish
- CAT.Color.md:60 | fətsʼaʔʷa | - _blackish
- CAT.Color.md:62 | ɕ'əxʷsərəxʷəfa | - light blue
- CAT.Color.md:64 | ɕχʷaɕʼəxʷəfa | - dark grey, grey with a blue tint
- CAT.Color.md:65 | pɬəʑʁʷaʑəfa | yellowish red
- CAT.Color.md:66 | pɬəʑfʼətsʼaːfa | dark red
- CAT.Color.md:67 | fʼətsʼapɬ | 
- CAT.Color.md:70 | zaɕʼapɬan | zaɕʼawpɬan
- CAT.Color.md:71 | wətsʼəpɬən | mawətsʼəpɬ
- CAT.Color.md:74 | ɕʼawəfʼətsʼ ətʃʼən | ɕʼawwəfʼətsʼətʃʼ
- CAT.Color.md:75 | zaɕʼawəfʼətsʼan | zaɕʼawwəfʼətsʼa
- CAT.Color.md:76 | ʔʷərəwəfʼətsʼətʃʼən_ - | ʔʷərawwəfʼətsʼətʃʼ
- CAT.Color.md:79 | ʔʷərəwəɕχʷantʼətʃʼən | -
- CAT.Color.md:80 | pəwəɕχʷantʼətʃʼən_ - | pawwəɕχʷantʼətʃʼ
- CAT.Color.md:81 | wəɕχʷantʼən_ - (_mawəɕχʷantʼ_) | ʔʷərawwəɕχʷantʼətʃʼ
- CAT.Family.md:1 | This | category is about family.
- CAT.Family.md:31 | лIыгъуабэ | - _widower
- CAT.Family.md:33 | зеиншэ_ | ибэ_ - _orphan
- CAT.Family.md:36 | [[CAT.People]] | 
- CAT.Flora.md:12 | кIей | - _ash tree
- CAT.Flora.md:14 | шэзэещэ | - _maple
- CAT.Flora.md:18 | Iэрысэ | - _a cultivated plant (lit. sown by hand).
- CAT.Flora.md:20 | дэжьейIэрысэ | - _hazelnut
- CAT.Flora.md:21 | щIыпцIэщIыдэ | - _almond
- CAT.Flora.md:26 | кIэртIоф | - _potato
- CAT.Flora.md:28 | гъыныплъ | - _beet
- CAT.Flora.md:36 | нащэгъэфIэIу | - _dill
- CAT.Flora.md:38 | шыбжийдэгу | - _eggplant
- CAT.Flora.md:42 | щIыгыныху | - _celery
- CAT.Flora.md:43 | къэбжьей | - _zucchini
- CAT.Flora.md:50 | гуащэнабдзэ_ - _rose | cf. _гуащэ_ _princess; puppet; stepmother_ + _набдзэ_ _brow
- CAT.Flora.md:51 | бжьынгъагъэ | - _tulip
- CAT.Flora.md:52 | шынэшынэ | - _daisy
- CAT.Flora.md:53 | къандзидзэ | -
- CAT.Flora.md:55 | аIуудз | - _lily
- CAT.Flora.md:59 | мэракIуэ | - _berry_, _strawberry
- CAT.Flora.md:60 | мэракIуэ | - _strawberry
- CAT.Flora.md:61 | мэракIуапцIэ | - _black berry
- CAT.Flora.md:64 | шыгъулдыплъыжь | - _lingonberry
- CAT.Flora.md:70 | мэшы | - _millet
- CAT.Flora.md:76 | хуфIыцIэ | - _black millet
- CAT.Flora.md:77 | шырдзэ | - _sort of millet
- CAT.Flora.md:79 | цIырамыщ | - _chumisa
- CAT.Flora.md:80 | джэгуэрэ | - _sorghum
- CAT.Flora.md:82 | хьэпцIий | - _rye
- CAT.Nature.md:1 | baʃ | - _stick
- CAT.Nature.md:5 | gʷaɮ | - _lake
- CAT.Nature.md:8 | waːfaʁʷaːʁʷa | - _thunder
- CAT.Nature.md:9 | уафэхъуэпскI | щыблэ
- CAT.Nature.md:10 | waːfaχʷapstʃʼ_ | ɕəbɮa_ - _lightning_ (cf. _waːfa_ _sky_ + _χʷapstʃʼ _sparking of lightning_)
- CAT.Nature.md:11 | waːfar | χʷapstʃʼaːɕ - _lightning flashed
- CAT.Nature.md:13 | waʃx | - _rain
- CAT.Nature.md:14 | waɮbaːna | - _long rain
- CAT.Nature.md:15 | qajʃxən | intr.
- CAT.Nature.md:16 | waʃx | qawʃx_ - _it rains
- CAT.Nature.md:17 | waʃx | qaʃxaːɕ_ - _it rained
- CAT.Nature.md:18 | waʃx | qaʃxənəw_ - _it will rain
- CAT.Nature.md:20 | was | 
- CAT.Nature.md:21 | qajsən | intr.
- CAT.Nature.md:22 | was | qaws_ - _it snows
- CAT.Nature.md:23 | was | qasaːɕ_ - _it snowed
- CAT.Nature.md:24 | was | qasənəw_ - _it will snow
- CAT.Nature.md:26 | wa | 
- CAT.Nature.md:27 | qajxən | intr.
- CAT.Nature.md:28 | wa | qawx_ - _it hails
- CAT.Nature.md:29 | wa | qaxaːɕ_ - _it hailed
- CAT.Nature.md:30 | wa | qaxənəw_ - _it will hail
- CAT.Number.md:3 | The | base cardinals are:
- CAT.Number.md:5 | тIу | - _two
- CAT.Number.md:7 | плIы | - _four
- CAT.Number.md:11 | и | - _eight
- CAT.Number.md:13 | пщIы | - _ten
- CAT.Number.md:20 | пщIыкIуз | - _eleven
- CAT.Number.md:21 | пщIыкIутI | - _twelve
- CAT.Number.md:22 | пщIыкIущ | - _thirteen
- CAT.Number.md:23 | пщIыкIуплI | - _fourteen
- CAT.Number.md:24 | пщIыкIутху | - _fifteen
- CAT.Number.md:25 | пщIыкIух | - _sixteen
- CAT.Number.md:26 | пщIыкIубл | - _seventeen
- CAT.Number.md:27 | пщIыкIуий | - _eighteen
- CAT.Number.md:28 | пщIыкIубгъу | - _nineteen
- CAT.Number.md:32 | тIощI | - _twenty
- CAT.Number.md:33 | щэщI_ | тIощIрэ пщIырэ_ - _thirty
- CAT.Number.md:34 | плIыщI_ | тIощIитI_ - _forty
- CAT.Number.md:35 | тхущI_ | щэныкъуэ_ - _fifty
- CAT.Number.md:36 | хыщI_ | тIощIищ_ - _sixty
- CAT.Number.md:37 | блыщI | - _seventy
- CAT.Number.md:38 | ищI_ | тIощIиплI_, _пщIей_ - _eighty
- CAT.Number.md:39 | бгъущI | - _ninety
- CAT.Number.md:41 | Besides | some tens have alternative forms.
- CAT.Number.md:42 | fifty | can be expressed as _щэныкъуэ_, which basically means _half hundred_.
- CAT.Number.md:43 | forty | and _sixty_ can be represented in base 20, as _тIощIитI_ and _тIощIищ_. And while _eighty_ does not have the analogous form of _тIощIиплI_, it does have _пщIей_.
- CAT.Number.md:45 | хыщIрэ | бгъущIрэ_ - sixty nine
- CAT.Number.md:46 | ищIрэ | ирэ_ - eighty eight
- CAT.Number.md:48 | зызытI_- | one-two
- CAT.Number.md:49 | зытIыщ | - two-three
- CAT.Number.md:50 | зыщыплI_- | three-four
- CAT.Number.md:51 | зыплIытху | - four-five
- CAT.Number.md:54 | зыблий | - seven-eight
- CAT.Number.md:55 | зиибгъу | - eight-nine
- CAT.Number.md:58 | ja- | -aːna
- CAT.Number.md:59 | jazaːna | - _first
- CAT.Number.md:60 | jatʼwaːna | - _second
- CAT.Number.md:61 | jaɕaːna | - _third
- CAT.Number.md:62 | japɬʼaːna | - _forth
- CAT.Number.md:63 | jatxʷaːna | - _fifth
- CAT.Number.md:64 | jaxaːna | - _sixth
- CAT.Number.md:65 | jabɮaːna | - _seventh
- CAT.Number.md:66 | jajaːna | - _eighth
- CAT.Number.md:67 | jabʁʷaːna | - _ninth
- CAT.Number.md:68 | japɕʼaːna | - _tenth
- CAT.Occupation.md:2 | бдзэжьеящэ_ - _fisher | cf. _бдзэжьей_ _fish
- CAT.Time.md:8 | зэикI | - _never
- CAT.Time.md:9 | щIэх-щIэхыурэ | - _frequently
- CAT.Time.md:13 | щIэхыу_ - _now | in a short while
- CAT.Time.md:14 | икIэщIыпIэкIэ | - _immediately
- CAT.Time.md:28 | пщэдеймыщкIэ | - _1 day after tomorrow
- CAT.Time.md:30 | къабыщкIэж | - _2 days after tomorrow
- CAT.Time.md:69 | гъамахуэ | - _Summer
- CAT.Time.md:71 | щIымахуэ | - _Winter
- CAT.Time.md:73 | жэщымрэ | махуэмрэ зэхуэдиз щыхъу зэман_ - _equinox
- CAT.Time.md:82 | щIышылэ_ - _January | cf. _щIы_ _cold_ +
- CAT.Time.md:86 | мэлыжь | - _April
- CAT.Time.md:90 | мэкъуауэгъуэ_ - _June | cf. _уэгъуэ_ _hit
- CAT.Time.md:91 | бадзэуэгъуэ_ - _July | cf. _бадзэ_ _fly_ + _уэгъуэ_ _hit
- CAT.Time.md:92 | шыщхьэIу | - _August
- CAT.Time.md:93 | фокIадэ_ - _September | cf. _фо_ _honey_ + _кIадэ_ _tub
- CAT.Time.md:94 | Iуэгъуэ | - _October
- CAT.Time.md:95 | щэкIуэгъуэ_ - _November | cf. _щэкIуэ_ _hunter, hunting_ + _гъуэ_ _time
- CAT.Time.md:96 | дыгъэгъазэ_ - _December | cf. _дыгъэ_ _sun_ + _гъазэ_ _turning
- CAT.Time.md:103 | гъатхэкIэ | - _May
- CAT.Time.md:105 | гъамахуэпэ | - _June
- CAT.Time.md:106 | гъамахуэку | - _July
- CAT.Time.md:107 | гъамахуэкIэ | - _August
- CAT.Time.md:111 | бжьыхьэкIэ | - _November
- CAT.Time.md:113 | щIымахуэпэ | - _December
- CAT.Time.md:114 | щIымахуэку | - _January
- CAT.Time.md:115 | щIымахуэкIэ | - _February

## 5. Taksonomi karsilastirmasi

- Mevcut taxonomy.json toplam conceptNorm adedi (count toplami): **4724**
- Bos yaprak kategoriler (0): 

| CAT dosyasi | Mevcut taxonomy adayi (uyelik/is_a/part_of ayrimi raporda korunur) |
|---|---|
| CAT.Anatomy.md | LIVING/BODY_PART (part_of disiplini korunmali) |
| CAT.Animal.md | LIVING/ANIMAL |
| CAT.Color.md | ABSTRACT/QUALITY_ADJ (ozel renk yapragi yok; aday) |
| CAT.Family.md | LIVING/KINSHIP + LIVING/PEOPLE_GROUP |
| CAT.Flora.md | LIVING/PLANT |
| CAT.Nature.md | NON_LIVING/NATURE |
| CAT.Number.md | ABSTRACT/NUMBER |
| CAT.Occupation.md | eslesecek yaprak yok (LIVING/PERSON alti aday) |
| CAT.People.md | LIVING/PERSON + LIVING/PEOPLE_GROUP |
| CAT.Time.md | ABSTRACT/TIME |

## 6. Canli dosya butunlugu (SHA-256)

| Dosya | SHA-256 (oncesi=sonrasi) |
|---|---|
| public/data/linguistic/lexemes.json | dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507 |
| public/data/linguistic/concepts.json | 215f3a5b148258ecb12b439b5841a7c5acfdd186f353ad28a09242db0c08c44c |
| public/data/linguistic/taxonomy.json | 1b616b244dbb3ae3943834f02b69340f719a187115cd36cdad7c3c994050c1e4 |
| public/data/linguistic/roots.json | 1c9e1ff1e1c9852923b4bcf0c4a35d6a95087c20af40fd78013a852a8281db77 |
| public/data/linguistic/word_families.json | b21c6b82cddbab3277ec2138ba32392ab7ff68b9305d6a7afc6a23f6ed89e763 |
| public/data/linguistic/morphemes.json | f16072471e8e609855dc1c3f0f6c85e987c2960caaebdfa2226236e26c554823 |
- Degisiklik: **False** (veri yazimi yapilmadi)

## 7. Mimari oneriler

1. MULTIPLE_MATCHES satirlari insan secimi olmadan kavram bagina donusturulmemeli.
2. NORMALIZED_MATCH satirlari palochka varyanti oldugu icin ayrica gozden gecirilmeli; farkli kelimeler birlesmemeli.
3. Bos taxonomy yapraklari (PLANT, KINSHIP, NUMBER vb.) CAT adaylariyla doldurulmadan once conceptNorm -> conceptId gecisi icin acik kosu tablosu onaylanmali.
4. Kategori uyeligi; is_a ve part_of iliskilerinin yerine kullanilmamali.

## 8. Kabul tablosu

| Olcum | Sonuc |
|---|---|
| incelenen CAT dosyasi | 10 |
| Toplam terim | 448 |
| Tam eslesme | 214 |
| Normalizasyon eslesmesi | 0 |
| Coklu eslesme | 3 |
| Eslesmeyen | 231 |
| Gecerli conceptId | 217 |
| Registry'de bulunmayan | 0 |
| Mukerrer terim | 15 |

CSV: TASK_TAXO_002_CAT_MATCHES.csv
MD: TASK_TAXO_002_CAT_SOURCE_INVENTORY.md
