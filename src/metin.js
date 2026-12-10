/* Tüm oyuncu metinleri burada; kod metin içermez. */
window.METIN = {
  oyunAdi: 'Gölge Merdivenleri',
  altBaslik: 'Bir gölge rasathanesinde altı oda. Yapıyı çevir, yolları birleştir, feneri çıkışa ulaştır.',
  basla: 'Başla', devam: 'Devam et', odalar: 'Odalar', ayarlar: 'Ayarlar', geri: 'Geri', kapat: 'Kapat',
  odaSec: 'Oda seç',
  odaAdlari: { kopru: 'Döner Köprü', salter: 'Ay Şalteri', optik: 'Optik Birleşim', kayan: 'Kayan Geçit', avlu: 'Gece Avlusu', kule: 'Yıldız Kulesi' },
  odaIpucu: {
    kopru: 'Pirinç çarka dokun: köprü dönsün ve iki kıyıyı birleştirsin.',
    salter: 'Ay plakasına bas; gizli basamaklar yükselsin.',
    optik: 'Buradan bakınca kenarı birleşen mercek taşları gerçekten birleşir. Çarkı çevir, yolu hizala.',
    kayan: 'Raydaki topuzu sürükle: platform seni de taşıyarak kayar.',
    avlu: 'Şalter, ray ve mercek birlikte: önce köprüyü aç, sonra yolu hizala.',
    kule: 'İki yapı var: alttaki düğmeyle çark ile ray arasında seçim yap ya da doğrudan kola dokun.'
  },
  durumKilitli: 'Kilitli: önceki odayı bitir', durumTamam: 'Tamamlandı', durumAcik: 'Açık',
  yenidenBasla: 'Yeniden başla', geriKaydir: 'Geri kaydır', ileriKaydir: 'İleri kaydır', kaydirmaSinir: 'Ray burada bitiyor.', sesAyar: 'Ses efektleri', muzikAyar: 'Müzik', yapiSec: 'Yapı seç', yapiCark: 'Çark', yapiRay: 'Ray', yapiSecildi: ad => `Seçili yapı: ${ad}`, gunlukBaslik: 'Rasathane günlüğü', yardim: 'Nasıl oynanır', solaCevir: 'Sola çevir', sagaCevir: 'Sağa çevir',
  ulasilamaz: 'Oraya yol yok.', mesgul: 'Yapı dönüyor, bekle.', donusBekliyor: 'Adım bitince dönecek.',
  yolKesildi: 'Yol değişti; fener güvenli taşta durdu.', salterAcildi: 'Şalter açıldı: basamaklar yükseldi.',
  kilitlendi: 'Yapı yerine oturdu.', odaBitti: 'Oda tamamlandı', sonrakiOda: 'Sonraki oda',
  hepsiBitti: 'Altı odayı da tamamladın. Rasathanenin gölgeleri seninle hizada.', odalaraDon: 'Odalara dön',
  hareketiAzalt: 'Hareketi azalt', ilerlemeSifirla: 'İlerlemeyi sıfırla', sifirlaEmin: 'Tüm oda ilerlemesi silinsin mi?',
  evetSil: 'Evet, sil', vazgec: 'Vazgeç', sifirlandi: 'İlerleme sıfırlandı.',
  erisimBaslik: 'Erişim ve ödeme',
  erisimNotu: 'Bu prototipte gerçek para, reklam, can veya satın alma yoktur. Tüm odalar ücretsizdir, tekrar oynanabilir ve çevrimdışı çalışır. İlerleme yalnız bu tarayıcıda saklanır.',
  kayitYok: 'Bu tarayıcı ilerlemeyi saklayamıyor; bitirdiğin odalar yalnız bu oturumda kalır.',
  simgeBaslik: 'Taş simgeleri',
  simgeler: [['halka', 'Halka: döner yapı taşı'], ['ray', 'Oklu kare: kayan platform taşı'], ['plaka', 'Kare içinde kare: şalter plakası'], ['kemer', 'Kemer: çıkış'], ['mercek', 'Mercek: optik birleşim taşı'], ['kesik', 'Kesik çizgi: henüz gizli taş']],
  yardimMetni: [
    'Bir taşa dokun: fener oraya yürür. Yol yoksa hiç kıpırdamaz.',
    'Pirinç çarka dokun, çarkı yana sürükle ya da alttaki düğmeleri kullan: yapı 90° döner.',
    'Raylı topuzu ray boyunca sürükle: platform bir taş kayar.',
    'Fener yürürken çevirirsen dönüş, o adım bitince başlar.',
    'Birden çok yapı varsa alttaki Çark/Ray düğmesi ya da S tuşu seçimi değiştirir.',
    'Klavye: Q / E çevir ya da kaydır, R yeniden başla, Esc geri.'
  ],
  gunluk: {
    kopru: 'İlk gece. Rasathanenin köprüleri gökyüzüne göre döner; bekçiler yönü yıldızlardan okurdu.',
    salter: 'Ay plakası hâlâ çalışıyor. Basamaklar yükselirken taşların arasından eski bir şarkı duyuldu.',
    optik: 'Mercek taşları gözü kandırmaz; gözün gördüğü yolu gerçeğe çevirir. Bekçiler buna "bakışla köprü kurmak" derdi.',
    kayan: 'Raylar kuzeye doğru uzanıyor. Bir zamanlar gözlemciler platformlarla gecenin bir ucundan öbürüne taşınırmış.',
    avlu: 'Avluda üç düzen bir araya geliyor: şalter, ray ve mercek. Gölgeler artık fenerin ışığına yol veriyor.',
    kule: 'Kulenin tepesinde son fener yandı. Rasathane yeniden gökyüzüyle hizada; gölgeler merdivene dönüştü.'
  },
  odaSayac: (i, n) => `Oda ${i} / ${n}`
};
