'use client';

import { Fragment, useEffect, useState, useCallback } from 'react';
import Surumler from './Surumler';
import Telegram from './Telegram';
import Sizma from './Sizma';

const PAKETLER = [
  { kod: 'gunluk', ad: 'Günlük · 300 TL · 1 PC', cihaz: 1, saat: 24 },
  { kod: 'haftalik', ad: 'Haftalık · 1300 TL · 2 PC', cihaz: 2, saat: 168 },
  { kod: 'aylik', ad: 'Aylık · 2500 TL · 6 PC', cihaz: 6, saat: 720 },
];

const tarih = (t) =>
  t ? new Date(t).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }) : '—';

function kalanMetin(l) {
  if (l.iptal) return { yazi: 'İPTAL', renk: 'var(--kirmizi)' };
  if (!l.aktivasyon) return { yazi: 'Kullanılmadı', renk: 'var(--gri)' };
  const sn = Math.floor((new Date(l.bitis).getTime() - Date.now()) / 1000);
  if (sn <= 0) return { yazi: 'Süresi doldu', renk: 'var(--kirmizi)' };
  const g = Math.floor(sn / 86400);
  const s = Math.floor((sn % 86400) / 3600);
  const d = Math.floor((sn % 3600) / 60);
  return { yazi: g > 0 ? `${g}g ${s}sa` : s > 0 ? `${s}sa ${d}dk` : `${d}dk`, renk: 'var(--yesil)' };
}

/** Saniyeyi "5sa 12dk" gibi gosterir. */
function sureKisa(sn) {
  sn = Math.max(0, Math.floor(sn || 0));
  const s = Math.floor(sn / 3600);
  const d = Math.floor((sn % 3600) / 60);
  return s > 0 ? `${s}sa ${d}dk` : `${d}dk`;
}

/** Bir cihazin gunluk limit durumu (calisma / dinlenme). */
// TR / PvP / Rascal / secilmemis rozeti (tablo, sayaclar ve detay butonlari)
function urunRozet(u) {
  const renk =
    u === 'pvp'
      ? { color: '#ff9f43', borderColor: 'rgba(255,159,67,.45)', background: 'rgba(255,159,67,.1)' }
      : u === 'rascal'
        ? { color: '#b79cff', borderColor: 'rgba(160,130,255,.5)', background: 'rgba(160,130,255,.12)' }
        : u === 'tr'
          ? { color: '#f9e39c', borderColor: 'rgba(231,193,99,.4)', background: 'rgba(231,193,99,.1)' }
          : { color: 'var(--gri2)', borderColor: 'rgba(255,255,255,.12)', background: 'transparent' };
  return { display: 'inline-block', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6, border: '1px solid', ...renk };
}

// Urun kodu -> kisa ad (rozet ve bildirimler icin)
function urunAd(u) {
  return u === 'pvp' ? 'PvP' : u === 'rascal' ? 'Rascal' : u === 'tr' ? 'TR' : '—';
}

function limitDurum(c, limitSaat) {
  if (!limitSaat || limitSaat <= 0) return { yazi: 'sınırsız', renk: 'var(--gri2)' };
  const kullanilan = c.donem_sn || 0;
  const dolu = kullanilan >= limitSaat * 3600;
  if (dolu) {
    // Gunluk hak dolmus; sifirlanma 03:00'te (dinlenme_bitis = siradaki sifirlama).
    const bitis = c.dinlenme_bitis ? new Date(c.dinlenme_bitis).getTime() : 0;
    const kalan = bitis ? Math.floor((bitis - Date.now()) / 1000) : 0;
    return { yazi: `🔴 doldu · sıfırlanma ${sureKisa(kalan)} sonra`, renk: 'var(--kirmizi)' };
  }
  return { yazi: `${sureKisa(kullanilan)} / ${limitSaat}sa`, renk: 'var(--yesil)' };
}

export default function Admin() {
  const [girisli, setGirisli] = useState(false);
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const [liste, setListe] = useState([]);
  const [ist, setIst] = useState({});
  const [ara, setAra] = useState('');
  const [yeni, setYeni] = useState({ urun: 'tr', paket: 'gunluk', adet: 1, musteri: '', aciklama: '' });
  const [uretilen, setUretilen] = useState([]);
  const [acik, setAcik] = useState(null);
  const [cihazlar, setCihazlar] = useState([]);
  const [limitDeger, setLimitDeger] = useState(16);
  const [cihazDeger, setCihazDeger] = useState(1);
  const [ekranResim, setEkranResim] = useState(null);
  const [ekranBekle, setEkranBekle] = useState(false);
  const [mesaj, setMesaj] = useState('');

  const yukle = useCallback(async (q = '') => {
    const r = await fetch('/api/k34/keys?ara=' + encodeURIComponent(q), { cache: 'no-store' });
    if (r.status === 401) {
      setGirisli(false);
      return;
    }
    const d = await r.json();
    if (d.ok) {
      setListe(d.liste);
      setIst(d.ist);
      setGirisli(true);
    }
  }, []);

  useEffect(() => {
    yukle();
  }, [yukle]);

  async function girisYap(e) {
    e.preventDefault();
    setHata('');
    const r = await fetch('/api/k34/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sifre }),
    });
    const d = await r.json();
    if (d.ok) {
      setSifre('');
      yukle();
    } else setHata(d.mesaj || 'Giriş başarısız');
  }

  async function cikis() {
    await fetch('/api/k34/login', { method: 'DELETE' });
    setGirisli(false);
    setListe([]);
  }

  // Bir cihazdan anlik ekran goruntusu iste (bot >=2.7.2). Komut birakip
  // /api/k34/ekran'i kisa araliklarla yoklar; gelince gosterir.
  async function ekranAl(id, hwid) {
    setEkranResim(null);
    setEkranBekle(true);
    await fetch('/api/k34/keys/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ islem: 'ekranIste', hwid }),
    });
    const bas = Date.now();
    const dene = async () => {
      try {
        const r = await fetch('/api/k34/ekran?id=' + id + '&hwid=' + encodeURIComponent(hwid), { cache: 'no-store' });
        const c = await r.json();
        if (c.hazir && c.resim) { setEkranResim(c.resim); setEkranBekle(false); return; }
      } catch {}
      if (Date.now() - bas > 40000) {
        setEkranBekle(false);
        bildir('Ekran görüntüsü gelmedi (PC açık mı? Bot 2.7.2 mi?)');
        return;
      }
      setTimeout(dene, 2500);
    };
    setTimeout(dene, 2500);
  }

  async function uret(e) {
    e.preventDefault();
    const r = await fetch('/api/k34/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(yeni),
    });
    const d = await r.json();
    if (d.ok) {
      setUretilen(d.anahtarlar);
      setYeni({ ...yeni, adet: 1, musteri: '', aciklama: '' });
      yukle(ara);
      bildir(d.anahtarlar.length + ' ' + urunAd(d.urun) + ' anahtarı üretildi');
    }
  }

  // TOPLU islem (tum anahtarlar): hafta sonu hepsi / secilmemisleri otomatik ata.
  async function toplu(govde, soru) {
    if (!confirm(soru)) return;
    const r = await fetch('/api/k34/keys', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(govde),
    });
    const d = await r.json().catch(() => ({}));
    bildir(d.mesaj || (d.ok ? 'Tamam' : 'Başarısız'));
    yukle(ara);
  }

  async function islem(id, govde) {
    await fetch('/api/k34/keys/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(govde),
    });
    yukle(ara);
    if (acik === id) detay(id);
  }

  async function sil(id) {
    if (!confirm('Bu anahtar tamamen silinsin mi? (Geri alınamaz)')) return;
    await fetch('/api/k34/keys/' + id, { method: 'DELETE' });
    setAcik(null);
    yukle(ara);
  }

  async function detay(id) {
    if (acik === id) {
      setAcik(null);
      return;
    }
    const r = await fetch('/api/k34/keys/' + id, { cache: 'no-store' });
    const d = await r.json();
    if (d.ok) {
      setCihazlar(d.cihazlar);
      setLimitDeger(d.lisans && d.lisans.gunluk_limit_saat != null ? d.lisans.gunluk_limit_saat : 16);
      setCihazDeger(d.lisans && d.lisans.max_cihaz ? d.lisans.max_cihaz : 1);
      setAcik(id);
    }
  }

  function bildir(m) {
    setMesaj(m);
    setTimeout(() => setMesaj(''), 2600);
  }

  function kopyala(t) {
    navigator.clipboard?.writeText(t);
    bildir('Kopyalandı: ' + t);
  }

  /* ------------------------------------------------------------- giris */
  if (!girisli) {
    return (
      <div style={S.girisSar}>
        <form onSubmit={girisYap} style={S.girisKutu}>
          <img src="/logo.png" alt="K34" width="66" height="66" style={{ borderRadius: 18, margin: '0 auto 18px' }} />
          <h1 style={{ fontSize: 21, textAlign: 'center', marginBottom: 6 }}>Yönetim Paneli</h1>
          <p style={{ textAlign: 'center', color: 'var(--gri)', fontSize: 13, marginBottom: 22 }}>
            K34 Balık Botu — lisans anahtarı yönetimi
          </p>
          <input
            type="password"
            autoFocus
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            placeholder="Yönetici şifresi"
            style={S.input}
          />
          {hata && <div style={{ color: 'var(--kirmizi)', fontSize: 13, marginTop: 10 }}>{hata}</div>}
          <button style={{ ...S.btn, ...S.btnAltin, width: '100%', marginTop: 16 }}>Giriş Yap</button>
        </form>
      </div>
    );
  }

  /* -------------------------------------------------------------- panel */
  return (
    <div style={{ padding: '26px 0 70px' }}>
      {(ekranBekle || ekranResim) && (
        <div
          onClick={() => { setEkranResim(null); setEkranBekle(false); }}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,.82)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: '95vw' }}>
            {ekranResim ? (
              <img src={ekranResim} alt="ekran" style={{ maxWidth: '92vw', maxHeight: '82vh', borderRadius: 8, border: '1px solid #333' }} />
            ) : (
              <div style={{ color: 'var(--beyaz)', fontSize: 15, padding: 40 }}>
                📸 Ekran görüntüsü alınıyor… <br />
                <span style={{ fontSize: 12.5, color: 'var(--gri2)' }}>Bot en geç ~30 sn içinde gönderir</span>
              </div>
            )}
            <div style={{ marginTop: 12 }}>
              <button onClick={() => { setEkranResim(null); setEkranBekle(false); }} style={{ ...S.btn, ...S.btnHayalet }}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
      <div style={S.sar}>
        <header style={S.ust}>
          <img src="/logo.png" alt="" width="40" height="40" style={{ borderRadius: 12 }} />
          <div>
            <div style={{ fontWeight: 900, letterSpacing: -0.3 }}>K34 — Yönetim Paneli</div>
            <div style={{ fontSize: 11.5, color: 'var(--gri2)' }}>Lisans anahtarı üretimi ve takibi</div>
          </div>
          <button onClick={cikis} style={{ ...S.btn, ...S.btnHayalet, marginLeft: 'auto' }}>
            Çıkış
          </button>
        </header>

        <div style={S.istIzgara}>
          {[
            ['Toplam anahtar', ist.toplam, 'var(--beyaz)'],
            ['Şu an aktif', ist.aktif, 'var(--yesil)'],
            ['Kullanılmamış', ist.bekleyen, 'var(--altin2)'],
            ['İptal edilmiş', ist.iptal, 'var(--kirmizi)'],
          ].map(([a, v, c]) => (
            <div key={a} style={S.istKart}>
              <div style={{ fontSize: 11, color: 'var(--gri)', letterSpacing: 1, textTransform: 'uppercase' }}>{a}</div>
              <div style={{ fontSize: 30, fontWeight: 900, color: c, letterSpacing: -1 }}>{v ?? 0}</div>
            </div>
          ))}
        </div>

        {/* ---- yeni anahtar ---- */}
        <form onSubmit={uret} style={S.kart}>
          <h2 style={S.h2}>Yeni Anahtar Üret</h2>
          <div style={S.form}>
            <label style={S.lbl}>
              Ürün (hangi bot)
              <select
                value={yeni.urun}
                onChange={(e) => setYeni({ ...yeni, urun: e.target.value })}
                style={{
                  ...S.input,
                  ...(yeni.urun === 'pvp' ? { borderColor: 'rgba(255,159,67,.55)' } : {}),
                  ...(yeni.urun === 'rascal' ? { borderColor: 'rgba(160,130,255,.6)' } : {}),
                }}
              >
                <option value="tr">K34 TR</option>
                <option value="pvp">K34 PvP</option>
                <option value="rascal">K34 Rascal (Launcher · tek PC)</option>
              </select>
            </label>
            <label style={S.lbl}>
              Paket
              <select
                value={yeni.paket}
                onChange={(e) => setYeni({ ...yeni, paket: e.target.value })}
                style={S.input}
              >
                {PAKETLER.map((p) => (
                  <option key={p.kod} value={p.kod}>
                    {p.ad}
                  </option>
                ))}
              </select>
            </label>
            <label style={S.lbl}>
              Adet
              <input
                type="number"
                min="1"
                max="50"
                value={yeni.adet}
                onChange={(e) => setYeni({ ...yeni, adet: e.target.value })}
                style={S.input}
              />
            </label>
            <label style={{ ...S.lbl, flex: 2 }}>
              Müşteri (Telegram / isim)
              <input
                value={yeni.musteri}
                onChange={(e) => setYeni({ ...yeni, musteri: e.target.value })}
                placeholder="@kullanici"
                style={S.input}
              />
            </label>
            <label style={{ ...S.lbl, flex: 2 }}>
              Not
              <input
                value={yeni.aciklama}
                onChange={(e) => setYeni({ ...yeni, aciklama: e.target.value })}
                placeholder="ödeme, kampanya vb."
                style={S.input}
              />
            </label>
            <button style={{ ...S.btn, ...S.btnAltin, alignSelf: 'flex-end' }}>Üret</button>
          </div>

          {uretilen.length > 0 && (
            <div style={S.uretilen}>
              <div style={{ fontSize: 12, color: 'var(--gri)', marginBottom: 8 }}>
                Üretilen anahtarlar — tıklayarak kopyala:
              </div>
              {uretilen.map((a) => (
                <code key={a} onClick={() => kopyala(a)} style={S.kod}>
                  {a}
                </code>
              ))}
              <button
                type="button"
                onClick={() => kopyala(uretilen.join('\n'))}
                style={{ ...S.btn, ...S.btnHayalet, marginTop: 10, fontSize: 12, padding: '8px 14px' }}
              >
                Hepsini kopyala
              </button>
            </div>
          )}
        </form>

        {/* ---- liste ---- */}
        <div style={S.kart}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <h2 style={{ ...S.h2, marginBottom: 0 }}>Anahtarlar</h2>
            <input
              value={ara}
              onChange={(e) => {
                setAra(e.target.value);
                yukle(e.target.value);
              }}
              placeholder="Anahtar veya müşteri ara…"
              style={{ ...S.input, marginLeft: 'auto', maxWidth: 280 }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <span style={S.bilgi}>
              <span style={urunRozet('tr')}>TR</span> <b>{ist.tr ?? 0}</b> ·{' '}
              <span style={urunRozet('pvp')}>PvP</span> <b>{ist.pvp ?? 0}</b> ·{' '}
              <span style={urunRozet('rascal')}>Rascal</span> <b>{ist.rascal ?? 0}</b> ·{' '}
              <span style={urunRozet('')}>Seçilmemiş</span> <b>{ist.secilmemis ?? 0}</b> · Hafta sonu serbest:{' '}
              <b>{ist.haftasonu_serbest ?? 0}</b>
            </span>
            <button
              onClick={() => toplu({ islem: 'haftasonuHepsi', serbest: true }, 'TÜM anahtarlarda hafta sonu kısıtı KALDIRILSIN mı?')}
              style={{ ...S.mini, marginLeft: 'auto' }}
            >
              🟢 Tüm keylerde hafta sonu SERBEST
            </button>
            <button
              onClick={() => toplu({ islem: 'haftasonuHepsi', serbest: false }, 'TÜM anahtarlarda hafta sonu kısıtı GERİ GETİRİLSİN mi?')}
              style={{ ...S.mini, ...S.miniKirmizi }}
            >
              ⛔ Tüm keylerde KISITLA
            </button>
            {ist.atanabilir > 0 && (
              <button
                onClick={() =>
                  toplu(
                    { islem: 'urunOtomatik' },
                    ist.atanabilir +
                      ' seçilmemiş anahtar, en son görüldüğü bota göre TR / PvP olarak atansın mı?\n\n' +
                      'Atandıktan sonra o anahtar yalnızca kendi botunda çalışır.'
                  )
                }
                style={S.mini}
                title="Seçilmemiş anahtarları en son hangi botta açıldıysa ona ata"
              >
                🔀 Seçilmemişleri otomatik ata ({ist.atanabilir})
              </button>
            )}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={S.tablo}>
              <thead>
                <tr>
                  {['Anahtar', 'Ürün', 'Paket', 'Cihaz', 'Kalan', 'Müşteri', 'Üretim', 'İşlem'].map((b) => (
                    <th key={b} style={S.th}>
                      {b}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {liste.map((l) => {
                  const k = kalanMetin(l);
                  return (
                    <Fragment key={l.id}>
                      <tr style={{ opacity: l.iptal ? 0.5 : 1 }}>
                        <td style={S.td}>
                          <code onClick={() => kopyala(l.anahtar)} style={{ ...S.kod, margin: 0 }}>
                            {l.anahtar}
                          </code>
                        </td>
                        <td style={{ ...S.td, whiteSpace: 'nowrap' }}>
                          <span style={urunRozet(l.urun)}>{urunAd(l.urun)}</span>
                          {!l.urun && l.son_urun && (
                            <span style={{ fontSize: 10.5, color: 'var(--gri2)', marginLeft: 5 }} title="Seçilmemiş — en son görüldüğü bot">
                              ({urunAd(l.son_urun)}?)
                            </span>
                          )}
                        </td>
                        <td style={S.td}>{l.paket}</td>
                        <td style={S.td}>
                          <span style={{ color: l.cihaz_sayisi >= l.max_cihaz ? 'var(--kirmizi)' : 'var(--beyaz)' }}>
                            {l.cihaz_sayisi}/{l.max_cihaz}
                          </span>
                        </td>
                        <td style={{ ...S.td, color: k.renk, fontWeight: 700 }}>{k.yazi}</td>
                        <td style={S.td}>{l.musteri || '—'}</td>
                        <td style={{ ...S.td, color: 'var(--gri2)', fontSize: 11.5 }}>{tarih(l.olusturma)}</td>
                        <td style={S.td}>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button onClick={() => detay(l.id)} style={S.mini}>
                              {acik === l.id ? 'Kapat' : 'Detay'}
                            </button>
                            {l.iptal ? (
                              <button onClick={() => islem(l.id, { islem: 'geriAl' })} style={S.mini}>
                                Aktif et
                              </button>
                            ) : (
                              <button onClick={() => islem(l.id, { islem: 'iptal' })} style={{ ...S.mini, ...S.miniKirmizi }}>
                                İptal
                              </button>
                            )}
                            <button onClick={() => islem(l.id, { islem: 'uzat', saat: 24 })} style={S.mini}>
                              +1 gün
                            </button>
                            <button onClick={() => islem(l.id, { islem: 'uzat', saat: 168 })} style={S.mini}>
                              +7 gün
                            </button>
                          </div>
                        </td>
                      </tr>
                      {acik === l.id && (
                        <tr>
                          <td colSpan="8" style={S.detay}>
                            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 12 }}>
                              <span style={S.bilgi}>
                                <b>Aktivasyon:</b> {tarih(l.aktivasyon)}
                              </span>
                              <span style={S.bilgi}>
                                <b>Bitiş:</b> {tarih(l.bitis)}
                              </span>
                              <span style={S.bilgi}>
                                <b>Son görülme:</b> {tarih(l.son_gorulme)}
                              </span>
                              {l.aciklama && (
                                <span style={S.bilgi}>
                                  <b>Not:</b> {l.aciklama}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--gri)', marginBottom: 8 }}>
                              Bağlı bilgisayarlar ({cihazlar.length}/{l.max_cihaz}):
                            </div>
                            {cihazlar.length === 0 && (
                              <div style={{ color: 'var(--gri2)', fontSize: 12.5 }}>Henüz hiçbir bilgisayarda açılmamış.</div>
                            )}
                            {cihazlar.map((c) => {
                              const ld = limitDurum(c, l.urun === 'pvp' || l.urun === 'rascal' ? 0 : l.gunluk_limit_saat);
                              return (
                              <div key={c.id} style={S.cihaz}>
                                <code style={{ fontSize: 11.5, color: 'var(--altin2)' }}>{c.hwid}</code>
                                {c.pc && <span style={{ fontSize: 11.5, color: 'var(--beyaz)' }}>💻 {c.pc}</span>}
                                {c.ip && <code style={{ fontSize: 11.5, color: 'var(--yesil)' }} title="Dış IP adresi">🌐 {c.ip}</code>}
                                <span style={{ fontSize: 11.5, color: 'var(--gri2)' }}>ilk: {tarih(c.ilk)}</span>
                                <span style={{ fontSize: 11.5, color: 'var(--gri2)' }}>son: {tarih(c.son)}</span>
                                <span style={{ fontSize: 11.5, color: ld.renk, fontWeight: 600 }} title="Günlük çalışma">
                                  ⏱ {ld.yazi}
                                </span>
                                {c.donem_sn != null && (
                                  <button
                                    onClick={() => islem(l.id, { islem: 'limitSifirla', hwid: c.hwid })}
                                    style={S.mini}
                                    title="Bu bilgisayarın günlük sayacını sıfırla"
                                  >
                                    Sayacı sıfırla
                                  </button>
                                )}
                                <button
                                  onClick={() => ekranAl(l.id, c.hwid)}
                                  style={{ ...S.mini, marginLeft: 'auto' }}
                                  title="Bu PC'den anlık ekran görüntüsü al"
                                >
                                  📸 Ekran
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm('Bu bilgisayar UZAKTAN kapatılsın mı?'))
                                      islem(l.id, { islem: 'uzaktanKapat', hwid: c.hwid, mod: 'pc' });
                                  }}
                                  style={S.mini}
                                  title="Bu PC'yi uzaktan kapat (bot ~30 sn içinde uygular)"
                                >
                                  🖥 Kapat
                                </button>
                                <button
                                  onClick={() => islem(l.id, { islem: 'cihazSil', hwid: c.hwid })}
                                  style={{ ...S.mini, ...S.miniKirmizi }}
                                >
                                  Kaldır
                                </button>
                              </div>
                              );
                            })}
                            <div style={{
                              display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center',
                              paddingTop: 12, borderTop: '1px solid var(--cizgi, #333)',
                            }}>
                              <span style={{ fontSize: 12.5, color: 'var(--gri)' }}>
                                <b>Günlük limit:</b>
                              </span>
                              <input
                                type="number" min="0" max="24"
                                value={limitDeger}
                                onChange={(e) => setLimitDeger(e.target.value)}
                                style={{ ...S.input, width: 64, padding: '4px 8px', margin: 0 }}
                              />
                              <span style={{ fontSize: 12, color: 'var(--gri2)' }}>saat (0 = sınırsız)</span>
                              <span style={{ fontSize: 12.5, color: 'var(--gri)', marginLeft: 10 }}>
                                <b>PC hakkı:</b>
                              </span>
                              <input
                                type="number" min="1" max="64"
                                value={cihazDeger}
                                onChange={(e) => setCihazDeger(e.target.value)}
                                style={{ ...S.input, width: 60, padding: '4px 8px', margin: 0 }}
                                title="Bu key kaç bilgisayarda açılabilir"
                              />
                              <button
                                onClick={() => islem(l.id, {
                                  islem: 'duzenle',
                                  musteri: l.musteri || '',
                                  max_cihaz: cihazDeger,
                                  gunluk_limit_saat: limitDeger,
                                })}
                                style={S.mini}
                              >
                                Kaydet
                              </button>
                              <button onClick={() => islem(l.id, { islem: 'limitSifirla' })} style={S.mini}>
                                Tüm sayaçları sıfırla
                              </button>
                              <button
                                onClick={() => islem(l.id, { islem: 'haftasonu', serbest: !l.haftasonu_serbest })}
                                style={l.haftasonu_serbest ? { ...S.mini, ...S.miniKirmizi } : S.mini}
                                title="Hafta sonu kısıtı (Cmt 12:50-17:45 / Paz kapalı) bu key için">
                                {l.haftasonu_serbest ? '🟢 Hafta sonu: SERBEST' : '⛔ Hafta sonu: kısıtlı'}
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={S.bilgi}>
                                <b>Ürün (hangi botta çalışır):</b>
                              </span>
                              {[
                                ['tr', 'TR'],
                                ['pvp', 'PvP'],
                                ['rascal', 'Rascal'],
                                ['', 'Seçilmemiş (TR + PvP)'],
                              ].map(([u, ad]) => (
                                <button
                                  key={ad}
                                  onClick={() => {
                                    if ((l.urun || '') === u) return;
                                    if (
                                      u === 'rascal' &&
                                      !confirm(
                                        'Bu anahtar RASCAL yapılsın mı?\n\n• Yalnız K34 Rascal Launcher\'da çalışır (TR/PvP botlarında çalışmaz)\n• Tek PC\'ye kilitlenir (cihaz limiti 1, bağlı cihazlar sıfırlanır)'
                                      )
                                    )
                                      return;
                                    islem(l.id, { islem: 'urun', urun: u });
                                  }}
                                  style={(l.urun || '') === u ? { ...S.mini, ...urunRozet(u), padding: '5px 10px' } : S.mini}
                                >
                                  {(l.urun || '') === u ? '● ' : ''}
                                  {ad}
                                </button>
                              ))}
                              {l.son_urun && (
                                <span style={S.bilgi}>
                                  en son görüldüğü bot: <b>{urunAd(l.son_urun)}</b>
                                </span>
                              )}
                              {l.urun === 'pvp' && (
                                <span style={{ ...S.bilgi, color: '#ff9f43' }}>
                                  PvP: hafta sonu kısıtı ve günlük limit uygulanmaz
                                </span>
                              )}
                              {l.urun === 'rascal' && (
                                <span style={{ ...S.bilgi, color: '#b79cff' }}>
                                  Rascal: yalnız Launcher'da çalışır · katı tek PC kilidi (otomatik devir yok) — başka PC'ye
                                  geçmek için &quot;cihazları sıfırla&quot;
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                              <button
                                onClick={() => {
                                  if (confirm('Bu key\'e bağlı TÜM bilgisayarlar uzaktan kapatılsın mı?'))
                                    islem(l.id, { islem: 'uzaktanKapat', mod: 'pc' });
                                }}
                                style={{ ...S.mini, ...S.miniKirmizi }}
                                title="Bu key'in tüm PC'lerini uzaktan kapat"
                              >
                                🖥 Tüm PC'leri kapat
                              </button>
                              <button onClick={() => islem(l.id, { islem: 'cihazSifirla' })} style={S.mini}>
                                Tüm cihazları sıfırla
                              </button>
                              <button onClick={() => sil(l.id)} style={{ ...S.mini, ...S.miniKirmizi }}>
                                Anahtarı sil
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          {liste.length === 0 && (
            <div style={{ color: 'var(--gri2)', fontSize: 13, padding: '18px 0' }}>Kayıt yok.</div>
          )}
        </div>

        {/* ---- sizma girisimleri / engelleme ---- */}
        <Sizma bildir={bildir} />

        {/* ---- bot surumleri / otomatik guncelleme ---- */}
        <Surumler bildir={bildir} />

        {/* ---- telegram webhook durumu ---- */}
        <Telegram bildir={bildir} />
      </div>

      {mesaj && <div style={S.bildirim}>{mesaj}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ stil */
const S = {
  sar: { width: 'min(1240px,94vw)', margin: '0 auto' },
  girisSar: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  girisKutu: {
    width: 'min(380px,92vw)',
    background: 'linear-gradient(180deg,#0d1421,#080d16)',
    border: '1px solid rgba(231,193,99,.18)',
    borderRadius: 22,
    padding: 32,
    boxShadow: '0 30px 80px -35px #000',
  },
  ust: { display: 'flex', alignItems: 'center', gap: 13, marginBottom: 24 },
  istIzgara: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 13, marginBottom: 18 },
  istKart: {
    background: 'linear-gradient(180deg,#0d1421,#080d16)',
    border: '1px solid rgba(255,255,255,.07)',
    borderRadius: 16,
    padding: '16px 18px',
  },
  kart: {
    background: 'linear-gradient(180deg,#0d1421,#080d16)',
    border: '1px solid rgba(255,255,255,.07)',
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
  },
  h2: { fontSize: 16, marginBottom: 16 },
  form: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' },
  lbl: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11.5, color: 'var(--gri)', flex: 1, minWidth: 120 },
  input: {
    background: '#111826',
    border: '1px solid rgba(255,255,255,.09)',
    borderRadius: 11,
    padding: '11px 13px',
    color: '#eef2f8',
    fontSize: 13.5,
    fontFamily: 'inherit',
    width: '100%',
  },
  btn: {
    padding: '11px 20px',
    borderRadius: 11,
    fontWeight: 800,
    fontSize: 13.5,
    cursor: 'pointer',
    border: '1px solid transparent',
    fontFamily: 'inherit',
  },
  btnAltin: { background: 'linear-gradient(135deg,#f9e39c,#e7c163 45%,#b8912f)', color: '#241b04' },
  btnHayalet: { background: 'rgba(255,255,255,.04)', borderColor: 'rgba(255,255,255,.1)', color: '#eef2f8' },
  uretilen: { marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.07)' },
  kod: {
    display: 'inline-block',
    background: 'rgba(231,193,99,.1)',
    border: '1px solid rgba(231,193,99,.25)',
    color: '#f9e39c',
    borderRadius: 8,
    padding: '6px 11px',
    fontSize: 12.5,
    fontFamily: 'Consolas,monospace',
    margin: '0 7px 7px 0',
    cursor: 'pointer',
    letterSpacing: 0.4,
  },
  tablo: { width: '100%', borderCollapse: 'collapse', minWidth: 900 },
  th: {
    textAlign: 'left',
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'var(--gri2)',
    padding: '0 10px 10px',
    borderBottom: '1px solid rgba(255,255,255,.07)',
    whiteSpace: 'nowrap',
  },
  td: { padding: '11px 10px', fontSize: 13, borderBottom: '1px solid rgba(255,255,255,.04)', verticalAlign: 'middle' },
  detay: { padding: '14px 12px 18px', background: 'rgba(255,255,255,.02)', borderBottom: '1px solid rgba(255,255,255,.07)' },
  bilgi: { fontSize: 12, color: 'var(--gri)' },
  cihaz: {
    display: 'flex',
    gap: 14,
    alignItems: 'center',
    flexWrap: 'wrap',
    padding: '8px 11px',
    background: 'rgba(255,255,255,.03)',
    borderRadius: 9,
    marginBottom: 6,
  },
  mini: {
    background: 'rgba(255,255,255,.05)',
    border: '1px solid rgba(255,255,255,.1)',
    color: '#c3ccda',
    borderRadius: 8,
    padding: '5px 10px',
    fontSize: 11.5,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  miniKirmizi: { borderColor: 'rgba(224,84,79,.4)', color: '#e0544f' },
  bildirim: {
    position: 'fixed',
    bottom: 22,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'linear-gradient(135deg,#f9e39c,#e7c163)',
    color: '#241b04',
    padding: '11px 22px',
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 800,
    zIndex: 90,
  },
};
