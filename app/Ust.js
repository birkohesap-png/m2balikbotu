import Link from 'next/link';
import TelegramSec from './TelegramSec';

/* Iki urun, iki menu. Baglantilar MUTLAK yazilir ("/tr#ozellikler"), boylece
   alt sayfalardan da dogru yere gider.
   - 'pvp' -> "/"    : tam otonom PvP farm botu (varsayilan acilis)
   - 'tr'  -> "/tr"  : Gameforge TR balik botu */
const MENULER = {
  pvp: [{ yol: '/#paketler', ad: 'Paketler' }],
  tr: [
    { yol: '/yapboz-botu', ad: 'Yapboz Botu' },
    { yol: '/tr#ozellikler', ad: 'Özellikler' },
    { yol: '/tr#guvenlik', ad: 'Güvenlik' },
    { yol: '/tr#fiyatlar', ad: 'Fiyatlar' },
    { yol: '/guncellemeler', ad: 'Güncellemeler' },
    { yol: '/sss', ad: 'S.S.S.' },
  ],
};

const MARKA = {
  pvp: { ad: 'K34', alt: 'Metin2 PvP Bot', yol: '/' },
  tr: { ad: 'K34 BALIK BOTU', alt: 'Metin2 Fish Bot', yol: '/tr' },
};

export default function Ust({ urun = 'tr' }) {
  const menu = MENULER[urun] ?? MENULER.tr;
  const marka = MARKA[urun] ?? MARKA.tr;

  return (
    <header className="ust">
      <div className="sar ust-ic">
        <Link className="marka" href={marka.yol}>
          <img src="/logo.png" alt="K34 logo" width="42" height="42" />
          <span>
            {marka.ad}
            <small>{marka.alt}</small>
          </span>
        </Link>

        {/* Urun secici — PvP varsayilan, TR eski balik botu sitesi.
            BILEREK <a>: next/link ile gecis yapilinca tarayici onceki sayfanin
            kaydirma konumunu koruyordu ve site "asagidan" aciliyordu. Tam sayfa
            yuklemesi her iki urunde de en ustten baslamayi garantiler. */}
        <nav className="urun-sec" aria-label="Ürün seçimi">
          <a href="/" className={urun === 'pvp' ? 'aktif' : undefined} aria-current={urun === 'pvp' ? 'page' : undefined}>
            PvP
          </a>
          <a href="/tr" className={urun === 'tr' ? 'aktif' : undefined} aria-current={urun === 'tr' ? 'page' : undefined}>
            TR
          </a>
        </nav>

        {/* Capa (#) iceren baglantilar DUZ <a>: next/link ile ayni sayfadaki
            capaya basilinca hicbir sey olmuyordu (boton olu gorunuyordu).
            Duz <a> ile tarayici capaya kendisi kayar. Capasiz yollar Link kalir. */}
        <nav className="menu">
          {menu.map((m) =>
            m.yol.includes('#') ? (
              <a key={m.yol} href={m.yol}>
                {m.ad}
              </a>
            ) : (
              <Link key={m.yol} href={m.yol}>
                {m.ad}
              </Link>
            )
          )}
        </nav>

        <TelegramSec etiket="Satın Al" sinif="btn btn-tg" />
      </div>
    </header>
  );
}
