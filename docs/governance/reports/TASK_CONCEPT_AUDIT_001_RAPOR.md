# TASK-CONCEPT-AUDIT-001 — Salt-Okunur Sistemik Denetim Raporu

**Tarih:** 2026-12-19 | **HEAD:** `0f3e724c` | **Mod:** TAMAMEN SALT-OKUNUR (`public/data/` ve `src/` değişmedi)
**Kapsam:** `42,170` Lexeme · `17,995` Concept (`17,995` aktif)

## 1. Yönetici Özeti Tablosu (M1–M6)

| Modül | Bulgu | Kesin Adet |
|---|---|---:|
| M1(a) | `>= 4` farklı POS ve `>= 15` üyeli kavram | 50 |
| M1(b) | İngilizce kalıp/deyim sızıntılı kavram (`>= 4` isabet) | 65 |
| M1(c) | Aşırı tek-taraflı KBD kavram (`KBD >= 15` ve `ADY <= 2`) | 130 |
| M1-P10 | Öncelikli 10 kavramda tespit edilen şüpheli kayıt | 157 |
| M2(a) | `COMMON` olup KBD seslik/yazım işareti taşıyan | 1767 |
| M2(b) | `COMMON` olup `dv.adyghe != dv.kabardian` olan | 1190 |
| M2-Birleşik | M2(a) ∪ M2(b) toplam benzersiz `COMMON` sızıntısı | 2521 |
| M3(a) | `dialect === "KBD"` iken metinde Batı etiketi taşıyan | 21 |
| M3(b) | `dialect === "ADY"` iken metinde Doğu etiketi taşıyan | 4 |
| M4(a) | KBD `dv.adyghe` ile ADY eşleşip **farklı `conceptId`** altında bölünen çift | 101 |
| M4(b) | KBD `dv.adyghe` biçimi hiç ayrı `ADY` lexeme olarak bulunmayan (tekil) | 6486 |
| M5(a) | `pos === "noun"` olup `rootId` değeri `*-VERB` olan | 25 |
| M5(b) | Baskın POS dışı şüpheli aykırı üye / çekimli aday | 54 / 4778 |
| M6(a) | Bozuk / cümle-benzeri `conceptId` (`>28` kr veya `>=4` `_`) | 423 |
| M6(b) | Ham sözlük/parser artığı taşıyan Lexeme (benzersiz) | 2518 |
| M6(c) | `form` alanında virgüllü çoklu başlık (`Шей, шай` vb.) | 7 |

## 2. M1 — Öncelikli 10 Kavram Şüpheli Kayıt Dökümü

### `OTHER` (Toplam=32, Şüpheli=17)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-ZEXUEKHUN` | `зэхуэхъун` | COMMON | `OTHER` | verb | tanişmak | suit, match or fit each other (in size), beco… | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZEPYTYN` | `зэпытын` | COMMON | `OTHER` | verb | olagelmek | be joined or connected to each other (about s… | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZEXUEGHEDEN` | `зэхуэгъэдэн` | COMMON | `OTHER` | verb | eşit saymak, bir tutup kıyaslamak | consider sb or sth to be equal to each other.… | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZEMYL-EUZHYGHUE` | `зэмылӀэужьыгъуэ` | COMMON | `OTHER` | adj | çeşitli, muhtelif, birbirinden farklı | different (from each other), various, other | İngilizce kalıp ('other') sızıntısı |
| `L-VERIFIED-00452` | `зэхъурджэуэн` | COMMON | `OTHER` | verb | münazaa | reproach or scold each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-KBD-01613` | `зэкӀурабгъу` | KBD | `OTHER` | noun | birbirine uzlaşmaz, düşman olmak | be irreconcilable or hostile to each other | İngilizce kalıp ('other') sızıntısı |
| `L-KBD-01654` | `зэкӀэрыщӀэн` | KBD | `OTHER` | verb | birbirine bağlamak | tie or bind sth to each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-KBD-01766` | `зэпылъын` | KBD | `OTHER` | verb | asilmak | be adjacent to each other, in contact with ea… | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-KBD-01956` | `зэтегъуэн` | KBD | `OTHER` | verb | kuruyup birbirine yapışmak; bir deri kal… | dry together, sticking to each other (about o… | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-KBD-04801` | `хъурывэ` | KBD | `OTHER` | noun | çobanın tarlasının köylülerce imeceyle s… | ploughing of the shepherd's plot by other mem… | Türkçe anlam 'diğer/başka' ile uyuşmuyor |
| `L-ZERYZELHEFEN` | `зэрызелъэфэн` | KBD | `OTHER` | verb | boğuşup birbirini yere yuvarlamak; oyala… | val, pull each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZEBGHEDELHYN` | `зэбгъэдэлъын` | KBD | `OTHER` | verb | bitişik şekilde yan yana yatmak | lie next to each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-KEINEMYSHCH` | `къинэмыщӀ` | KBD | `OTHER` | adp | ayrı, sair | postposition other, and other | Türkçe anlam 'diğer/başka' ile uyuşmuyor |
| `L-ZEUEL-EN` | `зэуэлӀэн` | KBD | `OTHER` | verb | rastlaşmak | hit, snuknutsya each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZEXUEK-UEN` | `зэхуэкӀуэн` | KBD | `OTHER` | verb | birbirine gitmek | to go, to go to meet each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZESHCHYGUGHYN` | `зэщыгугъын` | KBD | `OTHER` | verb | özgüven | rely on each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |
| `L-ZEGURYMY1UEN` | `зэгурымыӀуэн` | KBD | `OTHER` | verb | bağdaşmaz, muvazaa, münazaa | reproach or scold each other | зэ- işteş fiil ('each other' / 'one another' alt-dizesi) |

### `SHOUT` (Toplam=47, Şüpheli=15)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-VERIFIED-02346` | `дэгъэуеин` | COMMON | `SHOUT` | verb | yukarı çıkartmak | make shout / scream out | TR/EN anlam çelişkisi (tr='yukarı çıkartmak', en='make shout') |
| `L-KBD-00555` | `гуо` | KBD | `SHOUT` | noun | yüksek sesli bağırış, haykırış, nida | loud cry, cry | POS/anlam sapması (pos=noun) |
| `L-KBD-00923` | `джэж` | KBD | `SHOUT` | noun | çağrı narası, sesleniş, haykırış | throw cry | POS/anlam sapması (pos=noun) |
| `L-KBD-01858` | `зэрыгъэгуоун` | KBD | `SHOUT` | verb | hep birlikte bağrışmak, gürültüyle konuş… | talk or converse loudly, make noise (about ma… | POS/anlam sapması (pos=verb) |
| `L-KBD-01861` | `зэрыгъэдаущын` | KBD | `SHOUT` | verb | gürültü yapmak, hep bir ağızdan bağrışma… | make noise, shout, holler, yell (about a larg… | POS/anlam sapması (pos=verb) |
| `L-KBD-01864` | `зэрыгъэкӀиин` | KBD | `SHOUT` | verb | gürültü çıkarmak, topluca bağrışmak, hay… | make noise, shout, holler, yell (about a larg… | POS/anlam sapması (pos=verb) |
| `L-KBD-02637` | `къуэхъуэпсыхъуэ` | KBD | `SHOUT` | noun | avazı çıktığı kadar bağırmak, feryat etm… | scream, yell, cry out loudly | POS/anlam sapması (pos=noun) |
| `L-KBD-05220` | `щӀэгубжьэн` | KBD | `SHOUT` | verb | birine öfkeyle bağırmak, çıkışmak | shout, scream, holler or yell at sb | POS/anlam sapması (pos=verb) |
| `L-WIKT-KBD-28564` | `жьэхэгуоуэн` | KBD | `SHOUT` | verb | birinin yüzüne karşı bağırmak, azarlayıp… | shout, yell, or holler angrily at someone | POS/anlam sapması (pos=verb) |
| `L-WIKT-KBD-28705` | `тегубжьэн` | KBD | `SHOUT` | verb | birine öfkeyle bağırıp azarlamak | shout or yell angrily at someone | POS/anlam sapması (pos=verb) |
| `L-WIKT-KBD-31653` | `жьэхэгъэкӀиен` | KBD | `SHOUT` | verb | azarlatmak, bağırtmak | make or let sb scold or reproach sb, shout, y… | POS/anlam sapması (pos=verb) |
| `L-WIKT-KBD-31664` | `жьэхэкӀиен` | KBD | `SHOUT` | verb | azarlamak, bağırmak | scold or reproach sb, shout, scream, holler o… | POS/anlam sapması (pos=verb) |
| `L-WIKT-KBD-33608` | `тегъэкӀиен` | KBD | `SHOUT` | verb | üzerine bağırttırmak, azarlatmak | have, make or let sb scream, holler, yell or … | POS/anlam sapması (pos=verb) |
| `L-APAZHEV-P4-029` | `зэкӀий-зэгуо` | KBD | `SHOUT` | noun | karşılıklı seslenme, bağrışıp çağrışma | calling back and forth, shouting exchange | POS/anlam sapması (pos=noun) |
| `L-APAZHEV-G14-07` | `щӀэкӀие-щӀэгуауэу` | KBD | `SHOUT` | adv | bağırıp çağırarak, gürültü edip azarlaya… | shouting, yelling, scolding noisily | POS/anlam sapması (pos=adv) |

### `ONE` (Toplam=86, Şüpheli=53)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-BEU` | `бэу` | ADY | `ONE` | noun | bolca, çokça, adamakıllı (Batı) | abundantly, plentifully, a lot (West Circassi… | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-AMIN` | `амин` | COMMON | `ONE` | interj | amin! | amen! | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-MASHIN` | `машин` | ADY | `ONE` | noun | Mibzer, ekme makinesi | makine; otomobil | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-GHEZHEIN` | `гъэжеин` | COMMON | `ONE` | verb | uyutmak, ninniyle uyutmak | to put to sleep, lull to sleep | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-USHCHIIN` | `ущиин` | COMMON | `ONE` | verb | öğüt vermek | teach, educate or instruct sb | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-ZEBLEKHUN` | `зэблэхъун` | COMMON | `ONE` | verb | başkalaşmak | change one thing for another, exchange sb's o… | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-DEHEIN` | `дэхьеин` | COMMON | `ONE` | verb | yukarı doğru kaldırmak, yükseltmek | lift sb or sth up | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-KEISHA` | `къиша` | COMMON | `ONE` | noun | yabancil | convex | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-KEINY` | `къины` | ADY | `ONE` | noun | zahmet, güçlük, zorluk (Adığece) | difficulty, trouble, hardship | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-GHEUSHKEOIN` | `гъэушкъоин` | ADY | `ONE` | verb | kiriklamak | chop; crumble; disintegrate; ufalamak | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-ZEBIINYGHE` | `зэбииныгъэ` | COMMON | `ONE` | noun | discord | enmity, animosity | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-KEINYGHO` | `къиныгъо` | ADY | `ONE` | noun | bunalim | difficulty; hard times; hardship; time of dif… | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-BEUEGHUE` | `бэуэгъуэ` | COMMON | `ONE` | noun | nefes alma zamanı | one breath; inhale and exhale once; a single … | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-EGIPET` | `египет` | COMMON | `ONE` | noun | Mısır (ülke) | Egypt | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-KEEUKHUREIN` | `къэухъурэин` | ADY | `ONE` | verb | çevrelemek, kuşatmak | to circle; to encircle | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-K-IY` | `кӀий` | COMMON | `ONE` | noun | çığlık, bağırış | scream, shout, cry | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-ZEU-U` | `зэуӀу` | COMMON | `ONE` | adj | derli toplu | focused, collected, concentrated in one place… | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-BEUAP-E` | `бэуапӀэ` | COMMON | `ONE` | noun | nefes aldırmamak / nefes alma fırsatı | breathing space, respite, opportunity to brea… | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-VERIFIED-00488` | `калибр` | COMMON | `ONE` | noun | çap, kalibre (silah veya boru ölçüsü) | calibre; large caliber; small-calibre | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-VERIFIED-01332` | `къиныгъу` | ADY | `ONE` | noun | güçlük | zorluk; musibet; zahmet; servitude | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-VERIFIED-02030` | `къыдэмыгъэплъеин` | COMMON | `ONE` | verb | Başını kaldırmatmamak | prevent sb from advancing, moving forward in … | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-VERIFIED-02139` | `къиж` | COMMON | `ONE` | noun | akiş | running | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-VERIFIED-02501` | `къиныгъохэр` | ADY | `ONE` | noun | zorluklar, güçlükler | difficulties | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-KBD-00829` | `гъэхьэулеин` | KBD | `ONE` | verb | eğlemek | literally, be a stray dog | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
| `L-KBD-01009` | `дэгъэжеин` | KBD | `ONE` | verb | yukarı koşturmak, tırmandırmak | make run up, make climb | İngilizce stop-word/alt-dize ('someone/anyone/one another') |
_… ve 28 şüpheli kayıt daha._

### `WELL` (Toplam=24, Şüpheli=7)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-PSYK1UY` | `псыкъуий` | COMMON | `WELL` | noun | su kuyusu, kuyu | well | Homograf: 'su kuyusu' vs zarf 'well' |
| `L-K1UY` | `къуий` | COMMON | `WELL` | noun | kuyu, çukur; kel, dazlak | well, pit; bald | Homograf: 'su kuyusu' vs zarf 'well' |
| `L-GHETKHEN` | `гъэтхъэн` | COMMON | `WELL` | verb | eğlendirmek | treat sb well (to food), to feed someone well… | Fiil + 'as well / get well' sızıntısı |
| `L-EKHUEKHUN` | `ехъуэхъун` | COMMON | `WELL` | verb | dilemek | congratulate sb, to wish sb well | Fiil + 'as well / get well' sızıntısı |
| `L-KBD-03825` | `пкъожьей` | KBD | `WELL` | noun | kuyu çıkrığı sırığı | a well sweep (pole) | Homograf: 'su kuyusu' vs zarf 'well' |
| `L-SHCHYMYSHCH-EN` | `щымыщӀэн` | KBD | `WELL` | verb | ihtiyacı olmamak, eksiklik çekmemek | to be well provided for not to be needy/indig… | Fiil + 'as well / get well' sızıntısı |
| `L-AUTO-01471` | `насыпыфӀэу псэун` | COMMON | `WELL` | verb | mutluluk ve refah içinde yaşamak | well-being | Fiil + 'as well / get well' sızıntısı |

### `BACK` (Toplam=24, Şüpheli=9)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-ETYZHYN` | `етыжын` | COMMON | `BACK` | verb | iade | give back or return sth to sb, give sth to sb… | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-KEESHCHEXUZHYN` | `къэщэхужын` | COMMON | `BACK` | verb | geri satın almak, fidye ile kurtarmak | buy sb back, ransom, buy sb or sth again, red… | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-UTXYN` | `утхын` | COMMON | `BACK` | verb | sıçratmak | sprinkle or spray sth with sth | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-XUEUBYN` | `хуэубын` | KBD | `BACK` | verb | birini arkasından kötülemek | criticise sb behind their back, malign or rev… | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-XELHHEZHYN` | `хэлъхьэжын` | COMMON | `BACK` | verb | geri yerine koymak, tekrar takmak, içine… | put sth back into sth, put sth in again, inst… | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-KBD-01284` | `еутэкӀыжын` | KBD | `BACK` | verb | eski yerine dönmek; taraf değiştirmek | move back; switch back to someone else's side | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-IK-UETYNYGHE` | `икӀуэтыныгъэ` | KBD | `BACK` | noun | geri çekilme, gerileme | act. backward motion; stepping back | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-TYL` | `тыл` | KBD | `BACK` | noun | cephe gerisi, arka hat | rear (military) | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |
| `L-WIKT-KBD-35965` | `къегъэзэужын` | KBD | `BACK` | verb | zorla geri kazanmasını, fethetmesini sağ… | have, make or let win sb or sth back by force | Homograf: 'geri dönmek/iade (RETURN)' vs anatomi 'sırt' |

### `THAT` (Toplam=25, Şüpheli=21)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-PYLH` | `пылъ` | COMMON | `THAT` | noun | ilgili | 1. that lies near something, lying near somet… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-ZYUI` | `зыуи` | COMMON | `THAT` | adv | birini/bir şeyi tamamen görmezden gelmek | completely ignore someone that l., do not tak… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=adv) |
| `L-VERIFIED-00324` | `хэвэ-хэжьэ` | KBD | `THAT` | noun | her işe burnunu sokan meraklı, boşboğaz | sth that is cooked or fried in sth., sb who i… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-VERIFIED-02505` | `модрэ` | ADY | `THAT` | noun | öbürü, diğer taraftaki | that other (visible) | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-KBD-03771` | `пӀэрынэ` | KBD | `THAT` | noun | gerdek sabahı gelinin arkadaşına verdiği… | a gift that, according to custom, the newlywe… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-MYLHA-UE` | `мылъаӀуэ` | KBD | `THAT` | noun | dilenmeyen, minnetsiz, mağrur | independent; proud (lit.: that does not beg) | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-MYKUEABEBZHABE` | `мыкъуабэбжьабэ` | KBD | `THAT` | noun | budaksız, düzgün gövdeli, pürüzsüz | that lacks boughs/knots | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-IPEMEN` | `ипэмэн` | KBD | `THAT` | verb | içini koklamak | that the smell-l., which is inside-l | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=verb) |
| `L-KHUEDZE` | `кхъуэдзэ` | KBD | `THAT` | noun | marangozlukta kereste sabitleme kıskacı | a device that secures the timber during proce… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-PKHELHELH` | `пхъэлъэлъ` | KBD | `THAT` | noun | kebap şişi altına konan odun | log placed under spit so that meat is kept at… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-ESHCHHYN` | `ещхьын` | KBD | `THAT` | verb | benzemek, birine çekmek | like, be like somebody that l | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=verb) |
| `L-MYLEZHEF` | `мылэжьэф` | KBD | `THAT` | adj | iş göremez, çalışamayan, malul | unable, that does not know how, to work | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=adj) |
| `L-UETYGHUEY` | `Ӏуэтыгъуей` | KBD | `THAT` | noun | kırışmayan, zor kırışan (kumaş) | difficult to crumple, that does not crumple (… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-KEYZEXUESAGHASHCH-E` | `къызэхуэсагъащӀэ` | KBD | `THAT` | noun | yeni toplanmış, az önce bir araya gelmiş | that has been gathered/assembled recently, no… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-KEYZEXUESAGHEZH` | `къызэхуэсагъэжь` | KBD | `THAT` | noun | çoktan toplanmış, eskiden bir araya gelm… | that has been gathered/assembled long ago | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-KEESAGHEZH` | `къэсагъэжь` | KBD | `THAT` | noun | çoktan gelmiş, epeydir ulaşmış | that arrived long ago | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-KEETKHUAGHASHCH-E` | `къэтхъуагъащӀэ` | KBD | `THAT` | noun | yeni temizlenmiş, yeni sıyrılmış | that has been recently cleaned (out, up) | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-KEEKHUAGHASHCH-E` | `къэхъуагъащӀэ` | KBD | `THAT` | noun | yeni ortaya çıkmış, henüz meydana gelmiş… | 1. that has recently arisen, sprung up; 2. th… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-SHCHTYGHUEY` | `щтыгъуей` | KBD | `THAT` | noun | don | that freezes with difficulty, difficult to fr… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-WIKT-KBD-30342` | `гукъинэ` | KBD | `THAT` | noun | akılda kalan, unutulmayan şey, hatıra | sth that remains in the memory, sth unforgett… | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |
| `L-WIKT-KBD-30476` | `кӀэрыхугъэ` | KBD | `THAT` | noun | birinin düşürdüğü şey, yitik | sth that has been dropped by sb | İngilizce bağlaç/yan tümce 'that' sızıntısı (pos=noun) |

### `PUT` (Toplam=47, Şüpheli=4)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-DELHHEN` | `дэлъхьэн` | COMMON | `PUT` | verb | postalamak | put sth in(to) sth, put or throw on or around… | Phrasal verb / dar anlam sapması |
| `L-TEGHUVEN` | `тегъувэн` | KBD | `PUT` | verb | üzerine koymak, kurmak, yerleştirmek | put on, place on, set up | Phrasal verb / dar anlam sapması |
| `L-WIKT-KBD-34591` | `зэрыӀубэн` | KBD | `PUT` | verb | kapları ağızları aşağı gelecek şekilde i… | put one in the other upside down (about the v… | Phrasal verb / dar anlam sapması |
| `L-WIKT-KBD-36013` | `къегъэтӀылъэкӀын` | KBD | `PUT` | verb | bir şeyin etrafını veya yanını bir şeyle… | put or place sth around or along sb or sth | Phrasal verb / dar anlam sapması |

### `STAND` (Toplam=58, Şüpheli=8)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-SHCHYT` | `щыт` | ADY | `STAND` | noun | ayakta duran, dikili; dingin (Batı) | standing, upright; calm | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-SHCHYTYGH` | `щытыгъ` | ADY | `STAND` | noun | ayakta durmak; duruyordu | stood, was standing | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-KEYXESHCHYN` | `къыхэщын` | COMMON | `STAND` | verb | hacamat | be seen or visible, be noticeable or distinct… | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-KEEUKHUREIHYN` | `къэухъуреихьын` | COMMON | `STAND` | verb | etrafını sarmak, kuşatmak | surround, stand round, beset sb or sth | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-PSHCHAMP-EZEF-ET` | `пщампӀэзэфӀэт` | KBD | `STAND` | noun | dik yaka, hakim yaka | stand-up collar | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-STEND` | `стенд` | KBD | `STAND` | noun | sergılık | 1. stand; 2. tech. test bench | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-WIKT-KBD-28986` | `киоск` | COMMON | `STAND` | noun | büfe, kiosk, küçük dükkân | stand, kiosk | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |
| `L-KYKHEZHANYK1` | `къыхэжаныкӀ` | KBD | `STAND` | noun | tebarüz, temaruz | stand out or excel in bravery | Homograf ('stand'/kiosk) veya bozuk TR ('hacamat') |

### `CALM` (Toplam=48, Şüpheli=7)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-KBD-01983` | `зэтеувыӀэн` | KBD | `CALM` | verb | duraklamak | pause, calm down, let up | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |
| `L-KBD-04416` | `тыншын` | KBD | `CALM` | verb | ehlileşmek | be calm, not experience any difficulties | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |
| `L-ZETEU-EF-EZHYN` | `зэтеуӀэфӀэжын` | KBD | `CALM` | verb | teselli edip yatıştırmak, gönlünü almak | calm down, soothe, reassure someone | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |
| `L-ZHYNSHAGHE` | `жьыншагъэ` | KBD | `CALM` | noun | rüzgârsızlık, durgun hava | calm, windlessness | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |
| `L-SHTIL` | `штиль` | KBD | `CALM` | noun | durgunluk, rüzgârsız deniz | calm (at sea) | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |
| `L-WIKT-KBD-34496` | `зэрыгъэсабырыжын` | KBD | `CALM` | verb | birbirini teselli edip yeniden yatıştırm… | calm down or pacify each other | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |
| `L-SHY1EZHYN` | `шыӀэжын` | KBD | `CALM` | verb | teselli bulmak, sakinleşmek | find comfort, calm down | Yakın/yan anlam sapması (TAME/duraklamak/rüzgârsız) |

### `FALL` (Toplam=131, Şüpheli=16)
| Lexeme ID | form | dialect | mevcut Concept | POS | tr | en (kısa) | şüphe gerekçesi |
|---|---|---|---|---|---|---|---|
| `L-ESHCHETEXYN` | `ещэтэхын` | COMMON | `FALL` | verb | ağma | fall or slip downwards | TR anlamı düşme/yıkılma değil |
| `L-VERIFIED-01046` | `пыщэтын` | KBD | `FALL` | verb | bağlı durmak | slide or fall off the end or edge of sth | TR anlamı düşme/yıkılma değil |
| `L-VERIFIED-01281` | `зэпкърыхун` | COMMON | `FALL` | verb | parçalanıp dağılmak | fall apart, to collapse, wear out; tear, beco… | TR anlamı düşme/yıkılma değil |
| `L-KBD-05271` | `щӀэжеикӀын` | KBD | `FALL` | verb | bir ses eşliğinde uykuya dalmak | fall asleep while listening to sth (music) | TR anlamı düşme/yıkılma değil |
| `L-SHCH-ESHCHETEN` | `щӀэщэтэн` | KBD | `FALL` | verb | içeri/altına yığılmak; istenmeden pat di… | tumble inside/under; barge in uninvited | TR anlamı düşme/yıkılma değil |
| `L-KEYGUESHCHETYN` | `къыгуэщэтын` | KBD | `FALL` | verb | yamacından veya kenarından kayıp kopmak | fall off the side or slope of something | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-30906` | `бгъэдэжеен` | KBD | `FALL` | verb | yanında uyuyakalmak | fall asleep next to sb or sth | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-31957` | `къуэжеихьын` | KBD | `FALL` | verb | bir şeyin arkasında uyuyakalmak, bir yer… | fall to sleep swh after or behind sth | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-32182` | `кӀэлъытеуэн` | KBD | `FALL` | verb | peşinden saldırmak, üzerine atılmak | fall upon or attack sb or sth after, behind o… | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-32354` | `лъыпкӀын` | KBD | `FALL` | verb | ayaktan çıkmak, sıyrılmak (ayakkabı, lhı… | slip or fall off the feet (shoes) | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-32867` | `хэщӀын` | KBD | `FALL` | verb | azalmak, eksilmek | decrase, fall, become less | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-32972` | `щхьэщыун` | KBD | `FALL` | verb | azalmak, inmek, dinmek | decline, abate, fall, subside, drop | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-33150` | `ӀэщӀэлъэлъэн` | KBD | `FALL` | verb | ellerde dağılmak, saçılmak (boncuk vb.) | fall apart or scatter in the hands (for examp… | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-34451` | `зэпыщэщын` | KBD | `FALL` | verb | ufak parçalara ayrılıp dağılmak | fall apart or crumble into small pieces | TR anlamı düşme/yıkılma değil |
| `L-WIKT-KBD-35357` | `зыкӀэрыгъэлъэлъын` | KBD | `FALL` | verb | üzerindekini silkelemek; birini başından… | 1. shake sth off you 2. make sb fall behind, … | TR anlamı düşme/yıkılma değil |
| `L-UKAUBYDYN` | `укъаубыдын` | KBD | `FALL` | verb | yakalanmak | fall into sb's hands | TR anlamı düşme/yıkılma değil |

### M1 Evren Taraması: En Yüksek Çok-POS (`>=4`) ve Tek-Taraflı (`KBD>=15, ADY<=2`) Kavramlar
- **Çok-POS (`>=4 POS, >=15 üye`):** `ONE` (86 üye / 7 POS), `THAT` (25 üye / 7 POS), `OTHER` (32 üye / 6 POS), `WELL` (24 üye / 6 POS), `FIRST` (17 üye / 6 POS), `DOWN` (29 üye / 5 POS), `GOOD` (28 üye / 5 POS), `GRIEF` (27 üye / 5 POS), `QUICKLY` (26 üye / 5 POS), `SELF` (25 üye / 5 POS), `BACK` (24 üye / 5 POS), `FEAR` (22 üye / 5 POS), `SUDDENLY` (22 üye / 5 POS), `WAIT` (20 üye / 5 POS), `LONG` (20 üye / 5 POS)
- **İngilizce kalıp sızıntısı (`top 12`):** `FALL` (48/131 isabet), `THAT` (21/25 isabet), `BREAK` (20/85 isabet), `FLY` (19/36 isabet), `TAKE` (18/88 isabet), `RUN` (18/71 isabet), `SIT` (18/53 isabet), `THROW` (17/131 isabet), `JUMP` (16/110 isabet), `OTHER` (16/32 isabet), `LOOK` (15/90 isabet), `CALM` (14/48 isabet)
- **Aşırı tek-taraflı KBD (`top 15`):** `FALL` (KBD=111, ADY=2, Ortak=18, WIKT=61.3%), `THROW` (KBD=102, ADY=0, Ortak=29, WIKT=52.9%), `HAVE` (KBD=95, ADY=2, Ortak=0, WIKT=96.8%), `POUR` (KBD=94, ADY=2, Ortak=7, WIKT=77.7%), `LOOK` (KBD=71, ADY=2, Ortak=17, WIKT=42.3%), `SEPARATE` (KBD=65, ADY=0, Ortak=4, WIKT=46.2%), `CAUSATIVE_FOR` (KBD=65, ADY=0, Ortak=0, WIKT=100.0%), `PLACE` (KBD=59, ADY=2, Ortak=10, WIKT=18.6%), `SIT` (KBD=49, ADY=1, Ortak=3, WIKT=32.7%), `SCATTER` (KBD=47, ADY=1, Ortak=12, WIKT=40.4%), `CHASE` (KBD=46, ADY=0, Ortak=4, WIKT=63.0%), `SPREAD` (KBD=45, ADY=2, Ortak=10, WIKT=53.3%), `CARRY` (KBD=42, ADY=0, Ortak=22, WIKT=69.0%), `STICK` (KBD=41, ADY=0, Ortak=3, WIKT=92.7%), `DRAG` (KBD=41, ADY=0, Ortak=15, WIKT=43.9%)

## 3. M2 — `COMMON` Lehçe Etiketi Sızıntısı
- **KBD seslik/yazım işareti taşıyan (`1767`):** `уэ`=786, `щӏ`=409, `гъуэ`=256, `ей`=182, `къуэ`=129, `хъуэ`=118
- **`dv.adyghe != dv.kabardian` iken `COMMON` kalan (`1190`)** · Birleşik küme: **`2521`**.

| Lexeme ID | form | conceptId | dv.adyghe | dv.kabardian | tr |
|---|---|---|---|---|---|
| `L-1EPE` | `Ӏэпэ` | `FINGER` | `Ӏапэ` | `Ӏэпэ` | el parmağı; tuş |
| `L-LHAKUE` | `лъакъуэ` | `LEG_FOOT` | `лъакъо` | `лъакъуэ` | ayak, bacak; mobilya ayağı |
| `L-1ERYSH1` | `ӀэрыщӀ` | `ADJ` | `ӀэрышӀ` | `ӀэрыщӀ` | el yapımı |
| `L-YAPEREY` | `япэрей` | `FIRST` | `апэрэ` | `япэрей` | birinci, önceki, eski, evvelki |
| `L-SHXAP1E` | `шхапӀэ` | `DINING_ROOM` | `щхапӀэ` | `шхапӀэ` | yemek odası |
| `L-PSYXHUE` | `псыхъуэ` | `VALLEY` | `псыхъо` | `псыхъуэ` | akarsu vadisi, ırmak yatağı |
| `L-PSYEJEH` | `псыежэх` | `RIVER` | `псыечъэх` | `псыежэх` | nehir |
| `L-PSYNCH1E` | `псынщӀэ` | `LIGHT_EASY` | `псынкӀэ` | `псынщӀэ` | hafif (ağırlık); kolay, zahmetsiz; çevik… |
| `L-SH1Y` | `щӀы` | `EARTH` | `чӀы` | `щӀы` | Dünya, yeryüzü, toprak; memleket; kış |
| `L-SH1YDAGHE` | `щӀыдагъэ` | `PETROLEUM` | `чӀыдагъ` | `щӀыдагъэ` | petrol, ham petrol |
| `L-DYGHU` | `дыгъу` | `THIEF` | `тыгъу` | `дыгъу` | hırsız |
| `L-ZHY` | `жьы` | `WIND` | `жъы` | `жьы` | eski, yıpranmış; rüzgâr; hava; erken |
| `L-DYGHUZHY` | `дыгъужь` | `WOLF` | `тыгъужъы` | `дыгъужь` | kurt (hayvan) |
| `L-VY` | `вы` | `OX` | `цу` | `вы` | öküz; çift sürmek |
| `L-FO` | `фо` | `HONEY` | `шъоу` | `фо` | bal (Doğu) |
| `L-LHEBAKUE` | `лъэбакъуэ` (къуэ) | `STEP` | `лъэбакъуэ` | `лъэбакъуэ` | ayak adımı |
| `L-P1ETEPXHUE` | `пӀэтепхъуэ` (хъуэ) | `BED_COVER` | `пӀэтепхъуэ` | `пӀэтепхъуэ` | yatak örtüsü |
| `L-UESEPS` | `уэсэпс` (уэ) | `DEW` | `осэпс` | `уэсэпс` | cig, kiragi |
| `L-UES` | `уэс` (уэ) | `SNOW` | `осы` | `уэс` | kar |
| `L-KUEPSE` | `къуэпс` (къуэ) | `VEIN` | `къуэпс` | `къуэпс` | damar, lif, kök uzantısı |
| `L-SHXUE` | `шхуэ` (уэ) | `BIG` | `шхо` | `шхуэ` | büyük |
| `L-KUEREDERE` | `къуэрэдэрэ` (къуэ) | `JUNIPER` | `къуэрэдэрэ` | `къуэрэдэрэ` | ardic |
| `L-1UEKHUASHHUE` | `Ӏуэхушхуэ` (уэ) | `BIG_WORK` | `Ӏуэхушхуэ` | `Ӏуэхушхуэ` | buyuk is |
| `L-ADESHHUE` | `адэшхуэ` (уэ) | `GRANDFATHER` | `адэшхуэ` | `адэшхуэ` | buyuk baba |
| `L-MAKHUESHHUE` | `махуэшхуэ` (уэ) | `HOLIDAY` | `махуэшхуэ` | `махуэшхуэ` | bayram, mutlu ve önemli gün |
| `L-DADESHHUE` | `дадэшхуэ` (уэ) | `GRANDFATHER` | `дадэшхуэ` | `дадэшхуэ` | büyük dede, dedenin babası |
| `L-GUETYNEGHE` | `гуэтыныгъэ` (уэ) | `RELATIONS` | `гуэтыныгъэ` | `гуэтыныгъэ` | kesinti, ayrılma, kopuş |
| `L-PSEKHUGHE` | `псэхугъуэ` (гъуэ) | `BREAK` | `псэхугъуэ` | `псэхугъуэ` | dinlenme, huzur, rahatlık |
| `L-ZYGHEPSEKHUGHE` | `зыгъэпсэхугъуэ` (гъуэ) | `VACATION` | `зыгъэпсэхугъуэ` | `зыгъэпсэхугъуэ` | dinlenme molası, nefes alma vakti, okul … |
| `L-UNEK1UESHCH` | `унэкъуэщ` (къуэ) | `RELATIVE` | `унэкъош` | `унэкъуэщ` | aynı soyadlı akraba, soyadaş |

## 4. M3 — Metin–Lehçe Etiketi Çelişkisi
- **`KBD` içinde Batı etiketi (`21`):**
  - `L-KBD-00169` (`Ӏэмэ` | `MANY`): `['(Batı)']` — çok, pek çok, birçok (Batı)
  - `L-LHETEPS` (`лъэтэпс` | `STRAP`): `['(Adığece)']` — yamçı bağlama kayışı; maya (Adığece)
  - `L-DEKHEKH` (`дэхьэх` | `JOYFUL_EVENT`): `['(Adığece)']` — tutku, kapılma (Adığece)
  - `L-UUKHYN` (`уухын` | `BE_SPENT_OR_EXPENDED_ON_SB_OR_ST`): `['(Adığece)']` — harcayıp tüketmek, boşa harcamak (Adığece)
  - `L-AZBAR` (`азбар` | `BY_HEART`): `['(Batı)']` — ezberden, ezbere (Batı)
  - `L-BEUZHYN` (`бэужын` | `SECOND_NAME_FOR_OATS`): `['(Adığece)']` — yulafın ikinci adı (Adığece)
  - `L-GUAK1UASHCH1E` (`гуакӀуащӀэ` | `DECORATOR`): `['(West Circassian)']` — dekoratör, süsleme ustası (Doğu)
  - `L-SHCHRINE` (`щринэ` | `GLYCERIN`): `['(Batı)']` — gliserin (Batı)
  - `L-T1AM` (`тӀам` | `ALMOND`): `['(Batı Çerkesçesi)']` — badem (Batı Çerkesçesi)
  - `L-TS1YKHUKHUKHEM` (`цӀыхухъухэм` | `GENITAL_APPENDAGES`): `['(West Circassian)']` — erkeklere ait, erkek cinsiyle ilgili (Doğu)
  - `L-P1ESHCH1EGUTKHE` (`пӀэщӀэгъутхьэ` | `NEVER_MIND`): `['(West Circassian)']` — altını ıslatma, idrar kaçırma (Doğu)
  - `L-LANT1I` (`лантӀи` | `FLEXIBLE_AND_RIGID_METERS`): `['(Batı)']` — esnek ölçü aletleri ve yumuşak şeritler (Batı)
  - `L-DZHYLE` (`джылъэ` | `TEXTBOOK`): `['(Batı)', '(West Circassian)']` — okul kitabı, ders kitabı (Batı)
  - `L-KHEKHYGUE-37512` (`аӀужыж - мыӀужыж` | `SYCOPHANT`): `['(West Circassian)']` — tabak yalayan dalkavuk (Kabardeyce)
  - `L-KHEKHYGUE-37555` (`гущкӀэщӀ хъун` | `TO_BE_UPSET`): `['(Batı)']` — üzülmek, kederlenmek (Batı)
  - `L-KHEKHYGUE-37634` (`лэу шыр` | `PIG`): `['(Batı Çerkesçesi)']` — domuz yavrusu (Batı Çerkesçesi)
  - `L-KHEKHYGUE-37640` (`лъэныкъуэ бэкхъ` | `SHED_WITH_PITCHED_ROOF`): `['(Adığece)']` — tek eğimli çatılı ahır (Adığece)
  - `L-KHEKHYGUE-37713` (`фэ рачын` | `LEATHER_CAFTAN`): `['(West Circassian)']` — meşin kaftan, deri kaftan (Doğu)
  - `L-KHEKHYGUE-37725` (`хьэ лъэкъым` | `HOUND`): `['(West Circassian)']` — zağar, kısa bacaklı av köpeği (Kabardeyce)
  - `L-KHEKHYGUE-37783` (`ищхьэ - ищӀагъ` | `LIPS`): `['(West Circassian)']` — alt ve üst dudak, dudaklar (Doğu)
  - `L-KHEKHYGUE-37802` (`Ӏэпхъуамбэ цӀэрымыӀуэ` | `RING_FINGER`): `['(Batı)']` — yüzük parmağı (Batı)
- **`ADY` içinde Doğu etiketi (`4`):**
  - `L-GISHEV-022` (`жае` | `EVIL_SPEAKING`): `['(Doğu)']` — kötü dilli, huysuz (at); küçük (Doğu)
  - `L-GISHEV-035` (`къоепсы` | `WHEY`): `['(Doğu)']` — peynir altı suyu (Doğu)
  - `L-GISHEV-356` (`тхъачэт` | `TURKEY`): `['(Kabardeyce)']` — hindi (Kabardeyce)
  - `L-GISHEV-373` (`фэртагын` | `KEROSENE`): `['(Doğu)']` — gazyağı (Doğu)

## 5. M4 — Eşkökenli Bölünmesi ve `dv.adyghe` Hapsi
- **Eşkökenli farklı `conceptId` altında bölünme:** `101` çift.
- **Ayrı `ADY` lexeme'si olmayan `dv.adyghe` biçimi:** `6486` benzersiz ADY biçimi.

| Tür | KBD ID (form / conceptId) | ADY ID veya dv.adyghe (conceptId) | tr |
|---|---|---|---|
| Bölünme | `L-GURYYUEN` (`гурыӀуэн` / `AGREE`) | `L-GURY-ON` (`гурыӀон` / `UNDERSTAND`) | anlaşmak, uzlaşmak, sözleşmek |
| Bölünme | `L-DYKHESHKHYN` (`дыхьэшхын` / `LAUGH`) | `L-DEKHASHCHKHYN` (`дэхьащхын` / `MOCK`) | gülmek, kahkaha atmak |
| Bölünme | `L-WEGU` (`уэгу` / `FRECKLE`) | `L-VERIFIED-02403` (`огу` / `GREY`) | gokyuzu, sema |
| Bölünme | `L-DUNEY` (`дуней` / `WORLD`) | `L-DUNAY` (`дунай` / `DANUBE_RIVER`) | dünya, evren |
| Bölünme | `L-KHUNUSHCH` (`хъунущ` / `SUITABLE`) | `L-KHUSHCHT` (`хъущт` / `ACCEPTABLE`) | olacak, olabilir, uygundur (KBD) |
| Bölünme | `L-PSALHEMAKE` (`псалъэмакъ` / `SPEECH`) | `L-GUSHCHY-EGHU` (`гущыӀэгъу` / `INTERLOCUTOR`) | konuşma |
| Bölünme | `L-SYTMI` (`сытми` / `ANYHOW`) | `L-SYDMI` (`сыдми` / `WHATEVER`) | ne ise |
| Bölünme | `L-UER` (`уэр` / `TURBULENT`) | `L-ORY` (`оры` / `YOU`) | coşkun, gür akan (ırmak); çok sayıda |
| Bölünme | `L-HEKE` (`хьэкъ` / `TRUTH`) | `L-HAKE` (`хьакъ` / `JUSTICE`) | doğru, hakikat (şüphesiz gerçek) |
| Bölünme | `L-ZHENET` (`жэнэт` / `HEAVEN`) | `L-DZHENET-ADY` (`ДЖЭНЭТ` / `CENNET`) | cennet, uçmak |
| Bölünme | `L-NEXUNE` (`нэхунэ` / `BELOVED`) | `L-NEFYN` (`нэфын` / `LIGHT`) | aydinlık |
| Bölünme | `L-NEXULHE` (`нэхулъэ` / `LIGHT`) | `L-VERIFIED-02449` (`нэфылъ` / `DAWN`) | şafak öncesi alaca karanlık, tan yeri |
| Bölünme | `L-XEUVEN` (`хэувэн` / `STAND`) | `L-XEUTSON` (`хэуцон` / `JOIN`) | arasına katılmak, içine girmek; birileri… |
| Bölünme | `L-I-ESHCH` (`иӀэщ` / `HAVE`) | `L-I` (`иӀ` / `POSSESS`) | sahiptir, vardır |
| Bölünme | `L-NEMYSHCH` (`нэмыщӀ` / `EXCEPT`) | `L-NEMYK` (`нэмыкӀ` / `OTHER`) | başka, bundan başka, haricinde |
| Hapis `dv.adyghe` | `L-GUF1E` (`гуфӀэ` / `JOY`) | `гушӀо` *(ADY lexeme yok)* | sevinç, mutluluk, neşe |
| Hapis `dv.adyghe` | `L-GUF1EN` (`гуфӀэн` / `JOY`) | `гушӀон` *(ADY lexeme yok)* | sevinmek, neşelenmek |
| Hapis `dv.adyghe` | `L-SHHYEUSYGHE` (`щхьэусыгъуэ` / `REASON`) | `шъхьаусыгъу` *(ADY lexeme yok)* | Bahane |
| Hapis `dv.adyghe` | `L-GUPSYSE` (`гупсысэ` / `THOUGHT`) | `гупшысэ` *(ADY lexeme yok)* | düşünce, fikir, kanaat |
| Hapis `dv.adyghe` | `L-GUSHCH` (`гущэ` / `FURNITURE`) | `кушъэ` *(ADY lexeme yok)* | beşik |
| Hapis `dv.adyghe` | `L-SHHYETS` (`щхьэц` / `HAIR`) | `шъхьэц` *(ADY lexeme yok)* | saç |
| Hapis `dv.adyghe` | `L-SHHYEGHUSE` (`щхьэгъусэ` / `SPOUSE`) | `шъхьэгъусэ` *(ADY lexeme yok)* | eş |
| Hapis `dv.adyghe` | `L-SHHYEGHUSENSHE` (`щхьэгъусэншэ` / `BACHELOR`) | `шъхьэгъусэнчъ` *(ADY lexeme yok)* | bekar, eşsiz |
| Hapis `dv.adyghe` | `L-SHHYEKHUIT` (`щхьэхуитыныгъэ` / `FREEDOM`) | `шъхьэхуитыныгъэ` *(ADY lexeme yok)* | özgürlük, bağımsızlık |
| Hapis `dv.adyghe` | `L-SHHYEGUBZHE` (`щхьэгъубжэ` / `WINDOW`) | `шъхьэгъубжэ` *(ADY lexeme yok)* | pencere |
| Hapis `dv.adyghe` | `L-FYN` (`фын` / `DECAY`) | `шъун` *(ADY lexeme yok)* | çürümek, bozulmak, kokuşmak |
| Hapis `dv.adyghe` | `L-SH1EFYQ1YN` (`щӀэфыкӀын` / `SUCK_OUT`) | `кӀэшъукӀын` *(ADY lexeme yok)* | emerek çıkarmak |
| Hapis `dv.adyghe` | `L-1UFYQ1YN` (`ӀуфыкӀын` / `ROT`) | `ӀушъукӀын` *(ADY lexeme yok)* | çürümek, dağılmak |
| Hapis `dv.adyghe` | `L-FE-2` (`фэ` / `SKIN`) | `шъо` *(ADY lexeme yok)* | deri |
| Hapis `dv.adyghe` | `L-SH1E` (`щӀэ` / `NEWNESS`) | `чӀэ` *(ADY lexeme yok)* | yeni, taze, genç |

## 6. M5 — POS, Çekimli Biçim ve `*-VERB` Kök Uyumsuzluğu
- **`pos === "noun"` ve `rootId` `*-VERB` olan (`25`):**
  - `L-SH1Y` (`щӀы` | `rootId=R-SH1Y-VERB` | `EARTH`): Dünya, yeryüzü, toprak; memleket; kış
  - `L-SH1YDAGHE` (`щӀыдагъэ` | `rootId=R-SH1Y-VERB` | `PETROLEUM`): petrol, ham petrol
  - `L-KBD-03538` (`мыдрыщӀ` | `rootId=R-SH1Y-VERB` | `THIS_SIDE`): beriki kıyı, bu taraf
  - `L-ZEXESHCH-YK` (`зэхэщӀыкӀ` | `rootId=R-SH1Y-VERB` | `UNDERSTANDING`): anlayış, kavrayış, idrak
  - `L-ZYSHCH-EKHEINYGHE` (`зыщӀэхъеиныгъэ` | `rootId=R-SH1Y-VERB` | `MOVEMENT`): kıpırdanma, kımıldama, hareketlenme
  - `L-ALERYBGHUSHCH` (`алэрыбгъущӀ` | `rootId=R-SH1Y-VERB` | `CARPETMAKER`): halıcı
  - `L-ZAKAZYSHCH` (`заказыщӀ` | `rootId=R-SH1Y-VERB` | `CUSTOMER`): müşteri, sipariş veren
  - `L-GUEDZSHCH-Y-ERYS` (`гуэдзщӀыӀэрыс` | `rootId=R-SH1Y-VERB` | `WINTER_WHEAT`): bugday
  - `L-DZYHMYSHCH-YGHE` (`дзыхьмыщӀыгъэ` | `rootId=R-SH1Y-VERB` | `DISTRUSTFULNESS`): güvensizlik, kuşkuculuk
  - `L-SHAUENAPSHCH-E` (`шауэнапщӀэ` | `rootId=R-SH1Y-VERB` | `EARTH`): sürülecek nadas tarlası, toprak
  - `L-KHUAFEZHEISHCH` (`кхъуафэжьеищӀ` | `rootId=R-SH1Y-VERB` | `BOATMAN`): kayıkçı
  - `L-ZHESHCH-YNYGHE` (`жэщӀыныгъэ` | `rootId=R-SH1Y-VERB` | `TIDE`): suların çekilmesi, cezir
  - `L-ZYSHCH-EDE-UK-YU` (`зыщӀэдэӀукӀыу` | `rootId=R-SH1Y-VERB` | `BE_ON_ALERT`): tetikte olmak, telaşlanmak, irkilmek
  - `L-ZESHCH-YGHUU` (`зэщӀыгъуу` | `rootId=R-SH1Y-VERB` | `SIMULTANEOUS`): eş zamanlı, aynı anda
  - `L-KEYZYF-EGHESHCH-YNYGHE` (`къызыфӀэгъэщӀыныгъэ` | `rootId=R-SH1Y-VERB` | `IMAGINATION`): zihinde canlandırma, hayal gücü
  - `L-KEYZEF-EGHESHCH-YNYGHE` (`къызэфӀэгъэщӀыныгъэ` | `rootId=R-SH1Y-VERB` | `IMAGINATION`): tahayyül, düş gücü, imgelem
  - `L-MASHINESHCH-YNYGHE` (`машинэщӀыныгъэ` | `rootId=R-SH1Y-VERB` | `ENGINEERING`): makine mühendisliği, makine yapımı
  - `L-DYKEZYGESHCH1A` (`дыкъэзыгъэщӀа` | `rootId=R-SH1Y-VERB` | `OUR_CREATOR`): bizi yaratan, Yaradan
  - `L-ZYSHCH1YZH` (`зыщӀыж` | `rootId=R-SH1Y-VERB` | `MECHANIC`): makine operatörü, tamirci
  - `L-ZEF1EGESHCH1YN` (`зэфӀэгъэщӀын` | `rootId=R-SH1Y-VERB` | `CARE`): umur
  - `L-UKAGESHCH1ENYGE` (`укъагъэщӀэныгъэ` | `rootId=R-SH1Y-VERB` | `EMERGENCE`): doğuş, meydana geliş, oluşum
  - `L-UKEZGESHCH1A` (`укъэзгъэщӀа` | `rootId=R-SH1Y-VERB` | `GOD`): mabud
  - `L-SHCH1YZHAK1UE` (`щӀыжакӀуэ` | `rootId=R-SH1Y-VERB` | `BUILDER`): yapıcı, onarıcı, tamirci
  - `L-KHASHCH1A` (`хащӀа` | `rootId=R-SH1Y-VERB` | `CULTIVATED`): fidan dikilmiş, ağaçlandırılmış bahçe
  - `L-SHCH1YZH` (`щӀыж` | `rootId=R-SH1Y-VERB` | `REPAIR`): onarım, tadilat; en öndeki, başlıca
- **POS aykırısı (`54`)** · **Çekimli biçim adayı (`4778`)**: `L-ASHCH-2`(`ащ`), `L-FEDE`(`фэдэ`), `L-GUM`(`гум`), `L-XUEYSHCH`(`хуейщ`), `L-MAFEM`(`мафэм`), `L-DAUT`(`даут`), `L-PSOM`(`псом`), `L-ZYGOREM`(`зыгорэм`), `L-ADEM`(`адэм`), `L-YASHCHYSHCH`(`ящыщ`), `L-SHCHYT`(`щыт`), `L-SHCHYTA`(`щыта`), `L-YATE-ADY`(`ятэ`), `L-UGU`(`угу`), `L-IZRAIL`(`израил`)

## 7. M6 — Bozuk Kavram ID'leri ve Ham Parser Artıkları
- **Cümle-benzeri / uzun `conceptId` (`423`):** `ABDZEKH_GROOMS_USUALLY_GIVE_THEI`, `ABOUT_10_O_CLOCK_IN_THE_MORNING`, `ABOUT_11_O_CLOCK_IN_THE_MORNING`, `ABOUT_A_DRUNK_AND_HIS_GAIT`, `ABOUT_PARTS_OF_THE_BODY`, `ABSOLUTELY_IDENTICAL_EACH_OTHER`, `ACCEPTED_AMONG_THE_MOZDOK_CIRCAS`, `ACCEPT_INTO_COMPANY_BRING_HUSBAND`, `ACQUIRE_SOME_LEVEL_PROFICIENCY`, `ADDITIONALLY_THE_RECEPTACLE_OF_A`, `ADDITIONAL_DRAWBAR_FOR_HARNESSIN`, `ADV_WITH_A_LARGE_BURDEN`, `ADYGHE_FABRIC_MADE_OF_HEMP_AND_F`, `ADYGS_FOOD_FROM_THE_NEW_BEZ_PRIS`, `AFFECTIONATE_NAME_THAT_HUSBAND`, `AGREE_WITH_SB_ABOUT_STH`, `ALLOW_FULFILLING_VOW_AVOIDANCE`, `ALL_YOU_NEED_TO_KNOW_IS_THAT_PER`, `AMPLIFY_OR_STRENGTHEN_FOR_EXAM`, `ANTIQUE_BARREL_LOADING_SHOTGUNS`
- **Ham parser artığı taşıyan Lexeme (`2518` benzersiz):** `dangling_cm`=236, `definitions_markup`=154, `imasd_abbr`=144, `unbalanced_paren`=222, `causative_ru`=1798, `curly_brace_leak`=16
- **`form` alanında virgüllü çoklu başlık (`7`):** `L-BITKI-00054`(`Гъуэ, гъо`), `L-BITKI-00076`(`Жэхампхъэ, жыхапхъэ`), `L-BITKI-00077`(`Жэхампхъэфо, жыхапхъэфо`), `L-BITKI-00080`(`Жызумей, жузымей`), `L-BITKI-00223`(`Шей, шай`), `L-BITKI-00234`(`Щай, щэеуц`), `L-KHEKHYGUE-37780`(`щӀыху, лыбод`)

## 8. Temizlik Yol Haritası Önerisi (Salt Öneri — Uygulama Yapılmadı)
1. **Dalga 1 (Yüksek Etki / Düşük Risk — Otomatik Doğrulanabilir):** M6 parser artıkları (`имасд.`, `каузатив к`, `см.`, kesik parantez, `{}`), M3 metin-lehçe çelişkileri ve M2(b) `dv.adyghe != dv.kabardian` olup `COMMON` kalmış net KBD kayıtlarının hizalanması.
2. **Dalga 2 (Kavram & Homograf Ayrıştırması):** `OTHER` (`13` `зэ-` işteş fiili), `THAT`, `ONE`, `WELL`, `BACK`, `DOWN`, `STAND`, `CALM` ve `SHOUT` içindeki sızıntıların hedefli düzeltilmesi + M5 `*-VERB` kök uyuşmazlıkları.
3. **Dalga 3 (ADY Üretimi & Eşkökenli Birleştirme):** M4(b) altındaki Huvaj/Topçu tanıklı hapsolmuş `dv.adyghe` biçimleri için bağımsız `ADY` lexeme üretimi ve M4(a) eşkökenli kavram bölünmelerinin birleştirilmesi.
