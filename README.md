# Gölge Merdivenleri

Bir gölge rasathanesinde geçen, altı odalık özgün izometrik yol bulmacası prototipi. Oyuncu taşlara dokunarak Fener Bekçisi'ni yürütür, pirinç çarkla yapıları 90° çevirir, raylı platformları kaydırır, şalterle gizli basamakları açar ve perspektifte birleşen mercek taşlarından geçer.

Odalar: Döner Köprü · Ay Şalteri · Optik Birleşim · Kayan Geçit · Gece Avlusu · Yıldız Kulesi. Her odanın kendi gökyüzü teması, tarayıcıda üretilen sakin müzik ve çan sesleri (Ayarlar'dan ayrı ayrı kapatılabilir), oda sonlarında kısa "Rasathane günlüğü" metinleri ve kemer pencereli taş yapıları vardır.

## Çalıştırma
Derleme yok. `src/index.html` dosyasını tarayıcıda açın (çevrimdışı çalışır).

## Test
```
npm test
```
Motor testleri: ulaşılamayan dokunma kliplemez, hareket sırasında dönüş güvenli, perspektif bağlantısı deterministik, tamamlanma bir kez kaydedilir, kayan platform sınırda durur ve oyuncuyu taşır, her oda çözülebilir ve hiçbiri hamlesiz bitmez (motor içindeki `solve` durum araması), bozuk kayıt güvenle sıfırlanır.

## Yapı
- `src/motor.js` — saf kurallar (metin ve çizim yok; Node ve tarayıcıda çalışır)
- `src/metin.js` — tüm Türkçe oyuncu metinleri
- `src/oyun.js` — canvas çizimi, girdi ve ekranlar
- `src/index.html` — kabuk

## Kapsam ve sınırlar
- Gerçek para, reklam, can veya satın alma yoktur; ilerleme yalnız tarayıcının localStorage'ında tutulur.
- Yalnız tür mekaniği (döndürülebilir yapı, perspektif bağlantısı) referans alındı; başka bir oyunun adı, karakteri, metni, görseli, müziği veya bölüm düzeni kullanılmadı.
- Gerçek cihazda test edilmedi.
