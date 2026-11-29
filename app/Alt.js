import Link from 'next/link';
import { SITE, SAYFALAR } from '@/lib/site';
import { TgIkon, IgIkon, YtIkon } from './Ikonlar';
import TelegramSec from './TelegramSec';

export default function Alt({ urun = 'tr' }) {
  const sayfalar = SAYFALAR.filter((s) => s.menu);
  const pvp = urun === 'pvp';

  return (
    <>
      <footer className="alt">
        <div className="sar">
          <div className="alt-ic">
            <div>
              <Link className="marka" href={pvp ? '/' : '/tr'} style={{ marginBottom: 14 }}>
                <img src="/logo.png" alt="K34" width="42" height="42" />
                <span>
                  {pvp ? 'K34' : 'K34 BALIK BOTU'}
                  <small>{SITE.gorunen}</small>
                </span>
              </Link>
              <p>
                {pvp
                  ? 'Metin2 PvP sunucuları için tam otonom farm botu — akıllı hedef, rota, eşya toplama ve balıkçı. '
                  : 'Metin2 balık botu — otomatik balık tutma, pişirme ve Balık Yapboz etkinliği. '}
                Satış ve lisans işlemleri yalnızca Telegram{' '}
                <b>@{SITE.telegram}</b> hesabından yapılır.
              </p>

              <div className="sosyal">
                <a
                  className="sosyal-btn"
                  href={SITE.telegramGrupUrl}
                  target="_blank"
                  rel="noopener"
                >
                  <TgIkon />
                  <span>
                    <b>Telegram Grup</b>
                    <small>@{SITE.telegramGrup}</small>
                  </span>
                </a>
                <a className="sosyal-btn" href={SITE.telegramUrl} target="_blank" rel="noopener">
                  <TgIkon />
                  <span>
                    <b>Telegram Destek</b>
                    <small>@{SITE.telegram}</small>
                  </span>
                </a>
                <a className="sosyal-btn ig" href={SITE.instagramUrl} target="_blank" rel="noopener">
                  <IgIkon />
                  <span>
                    <b>Instagram</b>
                    <small>@{SITE.instagram}</small>
                  </span>
                </a>
                <a className="sosyal-btn yt" href={SITE.youtubeUrl} target="_blank" rel="noopener">
                  <YtIkon />
                  <span>
                    <b>YouTube</b>
                    <small>{SITE.youtube}</small>
                  </span>
                </a>
              </div>
            </div>

            <div className="alt-lnk">
              {pvp ? (
                <>
                  <Link href="/">PvP Bot</Link>
                  {/* Capa baglantilari duz <a> — bkz. Ust.js'teki not */}
                  <a href="/#panel">Kontrol Paneli</a>
                  <a href="/#paketler">Paketler</a>
                  {/* Urun degisimi: tam sayfa yuklemesi (sayfa en ustten acilsin) */}
                  <a href="/tr">TR Balık Botu</a>
                  <Link href="/iletisim">İletişim</Link>
                </>
              ) : (
                <>
                  {sayfalar.map((s) => (
                    <Link key={s.yol} href={s.yol}>
                      {s.baslik}
                    </Link>
                  ))}
                  <a href="/tr#fiyatlar">Fiyatlar</a>
                  <a href="/tr#guvenlik">Güvenlik</a>
                  {/* Urun degisimi: tam sayfa yuklemesi (sayfa en ustten acilsin) */}
                  <a href="/">PvP Bot</a>
                </>
              )}
            </div>
          </div>

          <div className="alt-son">
            <span>
              © {new Date().getFullYear()} {SITE.gorunen} — Tüm hakları saklıdır.
            </span>
            <span style={{ marginLeft: 'auto', maxWidth: 620 }}>
              Bu site Gameforge veya Metin2 ile resmî bir bağlantıya sahip değildir.
              Metin2, ilgili hak sahiplerinin tescilli markasıdır.
            </span>
          </div>
        </div>
      </footer>

      <TelegramSec etiket="Telegram" sinif="btn btn-tg yuzen" />
    </>
  );
}
