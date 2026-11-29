/**
 * K34 PvP — tam otonom Metin2 PvP farm botu.
 * Sitenin PvP tarafinin TEK icerik kaynagi. Metin/fiyat degisirse SADECE burasi.
 * (TR balik botunun icerigi lib/site.js'te; ikisi birbirine karismaz.)
 */

export const PVP_SITE = {
  ustBaslik: 'Tam otonom Metin2 PvP botu',
  marka: 'K34',
  baslik1: 'Farmı başlat.',
  baslik2: 'Haritayı K34’e bırak.',
  ozet: 'Akıllı hedef · Otomatik toplama · Balıkçı',
  altNot: 'Tek dosya · Türkçe arayüz',
  kapanis: 'Satın alma ve uyarlama için sunucu adını mesajla gönder.',
};

/** Tanitim videosu (onceki surumun kaydi). */
export const PVP_VIDEO = {
  id: 'zevpJ1-Dd0g',
  baslik: 'K34 Metin2 PvP botu — tanıtım',
  aciklama:
    'K34 tam otonom farm botunun çalışırken kaydı: akıllı hedef, rota takibi, ' +
    'otomatik eşya toplama ve koruma ayarları.',
  not: 'Önceki sürümün kaydı — arayüz güncellendi.',
};

/** Hero altindaki iki destek seridi. */
export const PVP_DESTEK = [
  { vurgu: 'Rascal dâhil', metin: 'tüm anti-cheat sistemlerine sunucuya özel destek' },
  { vurgu: 'Rascal banı', metin: 'kaldırma ve sunucuya yeniden giriş desteği' },
];

/**
 * Desteklenen sunucular. Yeni sunucu eklenince buraya yaz.
 * `etiket` -> o sunucuya ozel calisan eklenti rozeti (ornek: Tek Atma).
 */
export const PVP_SUNUCULAR = [
  { ad: 'Avrasya2' },
  { ad: 'Hard2', etiket: 'Tek Atma' },
  { ad: 'Waryong2' },
  { ad: 'Anadolu2' },
  { ad: 'Ragnar2' },
  { ad: 'Mefa2', etiket: '1000x' },
];

/**
 * Kontrol paneli kartlari. `genis: true` olan kart iki sutun kaplar.
 * `gorsel` -> /public/pvp/ altindaki dosya; kullanici ayni adla uzerine yazar.
 */
export const PVP_KARTLAR = [
  {
    kod: 'akilli-hedef',
    baslik: 'Akıllı Hedef ve tam otonom farm',
    metin:
      'K34 doğma noktalarını hatırlar ve oraya kendi gider. Hedef orada yoksa ' +
      'bulunduğun haritayı tarar ve hedefi bulana kadar arar.',
    gorsel: '/pvp/akilli-hedef.png',
    altyazi: 'Metin ve slot seçimi · Beş profil · Farm dairesi · KS · HP/SP',
    vurgulu: true,
  },
  {
    kod: 'koruma',
    baslik: 'Koruma ve oyuncu algılama',
    metin: 'GM veya oyuncu yaklaştığında K34’ün vereceği tepkiyi seç.',
    gorsel: '/pvp/koruma.png',
    ekler: [
      {
        baslik: 'Kritik can tepkisi',
        metin: 'Geri çekilir, toparlanınca farmı kaldığı yerden sürdürür.',
      },
      {
        baslik: 'Otomatik insansı PM',
        metin: 'Gelen özel mesajlara belirlediğin üslupla doğal yanıtlar yazar.',
      },
    ],
  },
  {
    kod: 'rota',
    baslik: 'Rota ve mini harita',
    metin: 'Rotanı çiz, kaydet ve yürüt. Rota dairesiyle hedef alanını belirle.',
    gorsel: '/pvp/rota.png',
  },
  {
    kod: 'toplama',
    baslik: 'Filtreli eşya toplama',
    metin: 'Alınacak drop’ları, toplama menzilini ve bekleme süresini ayarla.',
    gorsel: '/pvp/toplama.png',
  },
  {
    kod: 'duello',
    baslik: 'Düello',
    metin: 'Yere düşmeme, skill ile alan vuruşu ve ayrı alınabilen Tek Atma eklentisi.',
    gorsel: '/pvp/duello.png',
    uyari: 'Tek Atma eklentisi şu an yalnızca Hard2 sunucusunda çalışıyor.',
  },
  {
    kod: 'skill-binek',
    baslik: 'Otomatik skill ve binek',
    metin: 'Altı skill için ayrı süre, otomatik binekten inme ve binme.',
    gorsel: '/pvp/skill-binek.png',
  },
  {
    kod: 'ek-araclar',
    baslik: 'Ek araçlar',
    metin: 'Oyun doğrulaması, proxy, kamera, sohbet ve uzaktan NPC seçenekleri.',
    gorsel: '/pvp/ek-araclar.png',
  },
  {
    kod: 'balikci',
    baslik: 'Otomatik balıkçı',
    metin: 'Oltadan yem tedarikine, balık açmadan satışa kadar otomasyon.',
    gorsel: '/pvp/balikci.png',
  },
  {
    kod: 'pazar',
    baslik: 'Pazar tarayıcısı',
    metin:
      'Bütün dükkânları tarar, aradığın eşyayı anında süzer ve birim fiyatına göre ' +
      'en uygununu işaretler. Tek tıkla dükkâna gider.',
    gorsel: '/pvp/pazar.png',
    altyazi: 'Toplam / birim / ad sıralaması · Canlı tazeleme · En uygun rozeti',
  },
];

/**
 * Paketler ve ayri alinabilen eklentiler.
 * `rozet` -> kartin ust kosesindeki serit. `not` -> kart altindaki kucuk aciklama.
 */
export const PVP_PAKETLER = [
  { kod: 'haftalik', ad: 'K34 Bot', fiyat: '4.500 TL', sure: 'Haftalık' },
  { kod: 'aylik', ad: 'K34 Bot', fiyat: '10.000 TL', sure: 'Aylık' },
  {
    kod: 'tekatma',
    ad: 'Tek Atma',
    fiyat: '5.000 TL',
    sure: 'Yalnızca K34 Bot alıcılarına',
    rozet: 'Sadece Hard2',
    not: 'Tek Atma eklentisi şu an yalnızca Hard2 sunucusunda çalışıyor. Diğer sunucular için çalışma sürüyor.',
    vurgu: true,
  },
  { kod: 'client', ad: 'Sınırsız Client', fiyat: '5.000 TL', sure: 'Ayrı ürün' },
];
