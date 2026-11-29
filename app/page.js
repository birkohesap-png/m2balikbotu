import { SITE } from '@/lib/site';
import {
  PVP_SITE,
  PVP_VIDEO,
  PVP_DESTEK,
  PVP_SUNUCULAR,
  PVP_KARTLAR,
  PVP_PAKETLER,
} from '@/lib/pvp';
import { JsonLd, sayfaMeta } from '@/lib/seo';
import { Tik } from './Ikonlar';
import TelegramSec from './TelegramSec';
import Ust from './Ust';
import Alt from './Alt';

export const metadata = sayfaMeta({
  baslik: 'Metin2 PvP Bot — K34 Tam Otonom Farm Botu',
  aciklama:
    'K34, Metin2 PvP sunucuları için tam otonom farm botudur: akıllı hedef, rota ve mini ' +
    'harita, filtreli eşya toplama, düello, otomatik skill/binek ve balıkçı. Rascal dâhil ' +
    'anti-cheat sistemlerine sunucuya özel destek.',
  yol: '/',
});

const SEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': SITE.url + '/#pvpbot',
    name: 'K34 Metin2 PvP Bot',
    alternateName: ['K34 PvP Bot', 'Metin2 PvP Farm Bot', 'Metin2 Otonom Bot'],
    applicationCategory: 'GameApplication',
    operatingSystem: 'Windows 10, Windows 11',
    inLanguage: 'tr',
    url: SITE.url,
    description:
      'Metin2 PvP sunucuları için tam otonom farm botu: akıllı hedef, rota, filtreli ' +
      'eşya toplama, düello, otomatik skill ve binek, otomatik balıkçı.',
    featureList: PVP_KARTLAR.map((k) => k.baslik),
    offers: PVP_PAKETLER.map((p) => ({
      '@type': 'Offer',
      name: p.ad + ' — ' + p.sure,
      price: p.fiyat.replace(/[^\d]/g, ''),
      priceCurrency: 'TRY',
      availability: 'https://schema.org/InStock',
      url: SITE.url + '/#paketler',
    })),
  },
];

/* Uyari ikonu — sunucuya ozel kisitlari isaretlemek icin. */
function Unlem() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.2" />
      <path d="M12 16.4v.1" />
    </svg>
  );
}

export default function PvpSayfa() {
  return (
    <>
      <JsonLd veri={SEMA} />
      <Ust urun="pvp" />

      {/* ------------------------------- hero ------------------------------- */}
      <section className="pvp-hero">
        <div className="pvp-hero-gorsel" aria-hidden="true" />
        <div className="sar pvp-hero-ic">
          <span className="pvp-ustbaslik">{PVP_SITE.ustBaslik}</span>
          <div className="pvp-marka">{PVP_SITE.marka}</div>
          <h1>
            {PVP_SITE.baslik1}
            <br />
            <span className="pvp-altin">{PVP_SITE.baslik2}</span>
          </h1>
          <p className="pvp-ozet">{PVP_SITE.ozet}</p>
          <div className="pvp-hero-btn">
            <TelegramSec etiket="Satın Al" sinif="btn btn-altin" />
            <a className="btn btn-hayalet" href="#paketler">
              Paketleri Gör
            </a>
          </div>
        </div>
      </section>

      {/* ----------------------------- destek seridi ----------------------------- */}
      <section className="pvp-destek">
        <div className="sar pvp-destek-ic">
          {PVP_DESTEK.map((d) => (
            <div className="pvp-destek-oge" key={d.vurgu}>
              <b>{d.vurgu}</b> {d.metin}
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ sunucular ------------------------------ */}
      <section className="pvp-sunucu">
        <div className="sar pvp-sunucu-ic">
          <div className="pvp-sunucu-yazi">
            <h2>Desteklenen sunucular</h2>
            <p>Talebe göre yeni sunucular ekliyoruz.</p>
          </div>
          <ul className="pvp-sunucu-liste">
            {PVP_SUNUCULAR.map((s) => (
              <li key={s.ad} className={s.etiket ? 'pvp-sunucu-ozel' : undefined}>
                {s.ad}
                {s.etiket && <span className="pvp-sunucu-etiket">{s.etiket}</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------- video ------------------------------- */}
      <section className="bolum pvp-video-bolum" id="video">
        <div className="sar">
          <div className="pvp-bolum-bas">
            <h2>Çalışırken izle</h2>
            <p>{PVP_VIDEO.aciklama}</p>
          </div>
          <div className="pvp-video-cerceve">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${PVP_VIDEO.id}`}
              title={PVP_VIDEO.baslik}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
          <p className="pvp-video-not">{PVP_VIDEO.not}</p>
        </div>
      </section>

      {/* --------------------------- kontrol paneli --------------------------- */}
      <section className="bolum pvp-panel" id="panel">
        <div className="sar">
          <div className="pvp-bolum-bas">
            <h2>K34’ün kontrol paneli</h2>
            <p>Ekranda gördüğün ayarlarla kendi farm düzenini kur.</p>
          </div>

          <div className="pvp-izgara">
            {PVP_KARTLAR.map((k) => (
              <article
                key={k.kod}
                className={'pvp-kart' + (k.vurgulu ? ' pvp-kart-genis' : '')}
              >
                <h3>{k.baslik}</h3>
                <p className="pvp-kart-metin">{k.metin}</p>

                {k.ekler && (
                  <div className="pvp-ekler">
                    {k.ekler.map((e) => (
                      <div key={e.baslik}>
                        <b>{e.baslik}</b>
                        <span>{e.metin}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* width/height SART: hepsi 677x384. Olcu verilmezse tembel
                    yuklenen gorseller geldikce sayfa uzuyor ve "#paketler" gibi
                    capa baglantilari yanlis yere birakiyor. */}
                <figure className="pvp-sok">
                  <img
                    src={k.gorsel}
                    alt={k.baslik + ' — K34 kontrol paneli'}
                    width={677}
                    height={384}
                    loading="lazy"
                  />
                </figure>

                {k.uyari && (
                  <p className="pvp-uyari">
                    <Unlem />
                    <span>{k.uyari}</span>
                  </p>
                )}

                {k.altyazi && <p className="pvp-kart-altyazi">{k.altyazi}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ paketler ------------------------------ */}
      <section className="bolum pvp-paket-bolum" id="paketler">
        <div className="sar">
          <div className="pvp-bolum-bas">
            <h2>Paketler ve eklentiler</h2>
          </div>

          <div className="pvp-paketler">
            {PVP_PAKETLER.map((p) => (
              <div
                key={p.kod}
                className={'pvp-paket' + (p.vurgu ? ' pvp-paket-vurgu' : '')}
              >
                {p.rozet && <span className="pvp-paket-rozet">{p.rozet}</span>}
                <span className="pvp-paket-ad">{p.ad}</span>
                <strong className="pvp-paket-fiyat">{p.fiyat}</strong>
                <span className="pvp-paket-sure">{p.sure}</span>
                {p.not && (
                  <span className="pvp-paket-not">
                    <Unlem />
                    {p.not}
                  </span>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ------------------------------- kapanis ------------------------------- */}
      <section className="pvp-son">
        <div className="pvp-son-gorsel" aria-hidden="true" />
        <div className="sar pvp-son-ic">
          <span className="pvp-ustbaslik">Hazırsan başlayalım</span>
          <h2>{PVP_SITE.kapanis}</h2>
          <div className="pvp-son-btn">
            <TelegramSec
              etiket="Telegram’dan Satın Al"
              sinif="btn btn-altin"
              mesaj="Merhaba, K34 PvP botu almak istiyorum. Sunucum: "
            />
            <span className="pvp-tekdosya">
              <Tik /> {PVP_SITE.altNot}
            </span>
          </div>
        </div>
      </section>

      <Alt urun="pvp" />
    </>
  );
}
