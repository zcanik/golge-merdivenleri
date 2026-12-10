# Gölge Merdivenleri

Bir gece rasathanesinde geçen, üç odalık özgün izometrik yol bulmacası prototipi. Oyuncu taşlara dokunarak bir feneri yürütür, pirinç çarkla yapıları 90° çevirir, şalterle gizli basamakları açar ve perspektifte birleşen mercek taşlarından geçer.

## Çalıştırma
Derleme yok. `src/index.html` dosyasını tarayıcıda açın (çevrimdışı çalışır).

## Test
```
npm test
```
Motor testleri: ulaşılamayan dokunma kliplemez, hareket sırasında dönüş güvenli, perspektif bağlantısı deterministik, tamamlanma bir kez kaydedilir, üç oda çözülebilir, bozuk kayıt güvenle sıfırlanır.

## Yapı
- `src/motor.js` — saf kurallar (metin ve çizim yok; Node ve tarayıcıda çalışır)
- `src/metin.js` — tüm Türkçe oyuncu metinleri
- `src/oyun.js` — canvas çizimi, girdi ve ekranlar
- `src/index.html` — kabuk

## Kapsam ve sınırlar
- Gerçek para, reklam, can veya satın alma yoktur; ilerleme yalnız tarayıcının localStorage'ında tutulur.
- Yalnız tür mekaniği (döndürülebilir yapı, perspektif bağlantısı) referans alındı; başka bir oyunun adı, karakteri, metni, görseli, müziği veya bölüm düzeni kullanılmadı.
- Gerçek cihazda test edilmedi; ses yok.
