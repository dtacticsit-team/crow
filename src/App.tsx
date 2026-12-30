import { useRef, useState, useEffect } from 'react';
import { useThirstyCrow } from './game/useThirstyCrow';
import { useSceneViewport } from './game/useSceneViewport';
import { useFullscreen } from './game/useFullscreen';
import { GAME } from './game/config';
import { t, type Language } from './language';
import { LanguageSelect } from './components/LanguageSelect';
// import type { Phase } from './game/types';
import GameScene from './components/GameScene';
import StoreCard, { type MoodResult, type Offer } from './components/StoreCard';
import { LegalModal } from './components/LegalModal';

function Icon({ kind }: { kind: 'stone' | 'water' | 'restart' | 'expand' | 'collapse' | 'play' | 'share' | 'check' | 'home' }) {
  const paths = {
    stone: 'M4 9 9 4 16 5 21 12 18 19 8 20 3 15Z M9 4 11 11 4 9 M11 11 18 19 M11 11 21 12',
    water: 'M12 3C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-12Z M8 15a4 4 0 0 0 4 4',
    restart: 'M4 10a8 8 0 1 1 1 8 M4 4v6h6',
    expand: 'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5',
    collapse: 'M3 8h5V3 M16 3v5h5 M21 16h-5v5 M8 21v-5H3',
    play: 'M8 4 20 12 8 20Z',
    share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M16 6l-4-4-4 4 M12 2v13',
    check: 'M20 6L9 17l-5-5',
    home: 'M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z',
  };
  return (
    <svg className="control-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind]} />
    </svg>
  );
}

interface SampleOffer {
  result: MoodResult;
  offer: Offer;
}

/**
 * Sample reward data — one offer for every rock in the pot.
 * The crow uses no backend, so the same local set is cycled for each delivery.
 */
const SAMPLE_OFFERS: SampleOffer[] = [
  {
    result: { faceIndex: 0, name: 'Discount Coupon', emoji: '🎫', couponCode: 'SAVE10' },
    offer: {
      code: 'SAVE10',
      type: 'discount_coupon',
      category: 'coffee',
      brand: 'Northwind Coffee',
      value: '10% off your order',
      blurb: 'valid on any drink or pastry this week',
      imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 1, name: 'Free Drink', emoji: '🍹', couponCode: 'FREE15' },
    offer: {
      code: 'FREE15',
      type: 'free_item',
      category: 'beverages',
      brand: 'Riverbend Cafe',
      value: 'One free iced latte',
      blurb: 'redeem at any branch before sundown',
      imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 2, name: 'Special Dessert', emoji: '🍨', couponCode: 'SWEET20' },
    offer: {
      code: 'SWEET20',
      type: 'voucher',
      category: 'desserts',
      brand: 'Golden Spoon',
      value: 'Free cheesecake slice',
      blurb: 'with any main course purchase',
      imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 0, name: 'Free Delivery', emoji: '🛵', couponCode: 'SHIPFREE' },
    offer: {
      code: 'SHIPFREE',
      type: 'discount_coupon',
      category: 'delivery',
      brand: 'Pigeon Post',
      value: 'Free delivery',
      blurb: 'on orders above a small minimum',
      imageUrl: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 1, name: 'Combo Meal', emoji: '🍔', couponCode: 'COMBO25' },
    offer: {
      code: 'COMBO25',
      type: 'voucher',
      category: 'meals',
      brand: 'Stone & Grill',
      value: '25% off a combo meal',
      blurb: 'dine-in only, one per visit',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 2, name: 'Gift Card', emoji: '🎁', couponCode: 'GIFT50' },
    offer: {
      code: 'GIFT50',
      type: 'gift_card',
      category: 'store_credit',
      brand: 'Pebble Mart',
      value: '$5 store credit',
      blurb: 'redeemable on any purchase',
      imageUrl: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 0, name: 'Buy One Get One', emoji: '🥤', couponCode: 'BOGO' },
    offer: {
      code: 'BOGO',
      type: 'discount_coupon',
      category: 'beverages',
      brand: 'Riverbend Cafe',
      value: 'Buy one get one free',
      blurb: 'on all iced teas after noon',
      imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 1, name: 'Breakfast Deal', emoji: '🥐', couponCode: 'MORNING' },
    offer: {
      code: 'MORNING',
      type: 'discount_coupon',
      category: 'breakfast',
      brand: 'Golden Spoon',
      value: '20% off breakfast',
      blurb: 'weekdays between 7 and 11 am',
      imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 2, name: 'Loyalty Bonus', emoji: '⭐', couponCode: 'STAR100' },
    offer: {
      code: 'STAR100',
      type: 'reward_points',
      category: 'loyalty',
      brand: 'Northwind Coffee',
      value: '100 bonus points',
      blurb: 'added to your loyalty account',
      imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 0, name: 'Snack Pack', emoji: '🍪', couponCode: 'SNACK' },
    offer: {
      code: 'SNACK',
      type: 'free_item',
      category: 'snacks',
      brand: 'Pebble Mart',
      value: 'Free cookie pack',
      blurb: 'one per customer while stocks last',
      imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 1, name: 'Weekend Treat', emoji: '🍩', couponCode: 'WEEKEND' },
    offer: {
      code: 'WEEKEND',
      type: 'voucher',
      category: 'desserts',
      brand: 'Stone & Grill',
      value: 'Free donut',
      blurb: 'weekends only at the counter',
      imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&auto=format&fit=crop&q=80',
    },
  },
  {
    result: { faceIndex: 2, name: 'Mystery Box', emoji: '📦', couponCode: 'MYSTERY' },
    offer: {
      code: 'MYSTERY',
      type: 'surprise',
      category: 'limited',
      brand: 'Pigeon Post',
      value: 'A mystery reward',
      blurb: 'contents revealed at checkout',
      imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&auto=format&fit=crop&q=80',
    },
  },
];

export default function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLElement>(null);
  const viewport = useSceneViewport(appRef, hudRef);
  const game = useThirstyCrow(viewport);
  const fullscreen = useFullscreen(appRef);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [result, setResult] = useState<MoodResult | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('thirsty_crow_lang') as Language;
      if (saved === 'en' || saved === 'ta') return saved;
    }
    return 'en';
  });
  const [showLanguageSelect, setShowLanguageSelect] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const shareShownRef = useRef(false);
  const shownRef = useRef(0);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('thirsty_crow_lang', lang);
    }
  };

  // Trigger share modal popup once 4 stones are deposited into the pot
  useEffect(() => {
    if (game.depositedCount === 0) {
      shareShownRef.current = false;
      setShowShareModal(false);
      setCopiedShare(false);
      return;
    }

    if (game.depositedCount >= 4 && !shareShownRef.current && game.phase === 'idle' && !game.completed) {
      shareShownRef.current = true;
      setShowShareModal(true);
    }
  }, [game.depositedCount, game.phase, game.completed]);

  const handleShare = async () => {
    const shareUrl = 'https://guessme.co/';
    const shareText = game.completed
      ? t('completedSharePrompt', language)
      : t('sharePrompt', language);

    const shareData = {
      title: t('headerTitle', language),
      text: shareText,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setShowShareModal(false);
        return;
      } catch (err) {
        // user cancelled share or share API failed, fallback to copy
        if ((err as Error).name === 'AbortError') return;
      }
    }

    // Fallback: copy link and text to clipboard
    try {
      const fullShareContent = `${shareText}\n${shareUrl}`;
      await navigator.clipboard.writeText(fullShareContent);
      setCopiedShare(true);
      setTimeout(() => {
        setCopiedShare(false);
        setShowShareModal(false);
      }, 1800);
    } catch {
      setShowShareModal(false);
    }
  };

  const handleSkipShare = () => {
    setShowShareModal(false);
  };

  // Show a reward offer every time the crow drops a stone and returns to its perch.
  useEffect(() => {
    if (game.depositedCount === 0) {
      shownRef.current = 0; // fresh game / replay
      return;
    }
    if (game.completed) return; // the final stone ends in the win overlay
    if (game.phase !== 'idle') return; // wait until the crow is back in place
    if (game.depositedCount <= shownRef.current) return;
    if (isOpen) return;

    shownRef.current = game.depositedCount;
    const sample = SAMPLE_OFFERS[(game.depositedCount - 1) % SAMPLE_OFFERS.length];
    setResult(sample.result);
    setOffer(sample.offer);
    setIsOpen(true);

    /* track: reward_shown — coupon / reward modal displayed */
    if (typeof window !== 'undefined' && typeof (window as any).DTCampaign !== 'undefined') {
      (window as any).DTCampaign.track('reward_shown', {
        reward_name: sample.result.name,
        offer_code: sample.offer.code,
        offer_brand: sample.offer.brand || '',
        stones_collected: game.depositedCount
      });
    }
  }, [game.phase, game.depositedCount, game.completed, isOpen]);

  const handleCloseReward = () => setIsOpen(false);

  return (
    <div className="app" ref={appRef}>
      <header className="hud" ref={hudRef}>
        <div className="hud-left">
          <h1 className="title">
            <a
              href="https://guessme.co/"
              className="brand-text"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                position: "relative",
                zIndex: 9999,
                cursor: "pointer",
                pointerEvents: "auto",
              }}
            >
              guessme.co
            </a>
          </h1>
          <h2>{t('headerSubtitle', language)}</h2>
        </div>
        <div className="hud-right">
          <div className="chip" title="Stones dropped into the pot">
            <Icon kind="stone" />
            <span className="chip-value">
              {game.depositedCount} / {GAME.totalStones}
            </span>
          </div>
          <div className="chip water-chip" title="Water level">
            <Icon kind="water" />
            <span className="bar" aria-hidden>
              <span
                className="fill"
                style={{ width: `${game.waterLevel}%` }}
              />
            </span>
            <span className="chip-value">{Math.round(game.waterLevel)}%</span>
          </div>
          <button className="btn btn-small restart-button" onClick={game.replay} aria-label={t('restartAria', language)} title={t('restartLabel', language)}>
            <Icon kind="restart" />
            <span className="restart-label">{t('restartLabel', language)}</span>
          </button>
          <div className="lang-toggle" role="radiogroup" aria-label="Language selection">
            <button
              type="button"
              role="radio"
              aria-checked={language === 'en'}
              className={`lang-toggle-btn ${language === 'en' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('en')}
            >
              EN
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={language === 'ta'}
              className={`lang-toggle-btn ${language === 'ta' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('ta')}
            >
              தமி
            </button>
          </div>
        </div>
      </header>

      <main className="scene-wrap">
        <GameScene game={game} language={language} />

        {showLanguageSelect && (
          <LanguageSelect
            onSelect={(lang) => {
              handleLanguageChange(lang);
              setShowLanguageSelect(false);
            }}
            currentLang={language}
          />
        )}

        {/* <StoreCard
          result={result}
          offer={offer}
          isSpinning={false}
          isOpen={isOpen}
          onClose={handleCloseReward}
          language={language}
        /> */}

        {/* Share prompt modal at 4 stones */}
        {showShareModal && !game.completed && (
          <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="share-title">
            <div className="card">
              <div className="card-stars" aria-hidden>
                ❤️ ❤️ ❤️
              </div>
              <h2 id="share-title">{t('shareTitle', language)}</h2>
              <p className="moral">{t('sharePrompt', language)}</p>
              <div className="card-actions card-actions-dual">
                <button
                  className="btn btn-secondary"
                  onClick={handleSkipShare}
                  type="button"
                >
                  {t('skipButton', language)}
                </button>
                <button
                  className="btn"
                  onClick={handleShare}
                  autoFocus
                  type="button"
                >
                  <Icon kind={copiedShare ? 'check' : 'share'} />
                  {copiedShare ? t('copiedLink', language) : t('shareButton', language)}
                </button>
              </div>
            </div>
          </div>
        )}

        {game.completed && (
          <div className="overlay">
            <div className="card">
              <div className="card-stars" aria-hidden>
                ✦ ✦ ✦
              </div>
              <h2>{t('completedTitle', language)}</h2>
              <p className="moral">{t('moral', language)}</p>
              <div className="card-actions">
                <a
                  className="btn btn-secondary"
                  href="https://guessme.co/"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  <Icon kind="home" /> {t('homeButton', language)}
                </a>
                <button
                  className="btn btn-secondary"
                  onClick={handleShare}
                  type="button"
                >
                  <Icon kind={copiedShare ? 'check' : 'share'} />
                  {copiedShare ? t('copiedLink', language) : t('shareButton', language)}
                </button>
                <button className="btn" onClick={game.replay} autoFocus type="button">
                  <Icon kind="play" /> {t('playAgain', language)}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <LegalModal
        type={activeLegalModal}
        language={language}
        onClose={() => setActiveLegalModal(null)}
      />

      <footer className="app-footer">
        <a href="https://dtacticsit.com/" target="_blank" rel="noopener noreferrer">
          {t('designedBy', language)}
        </a>
        <span className="footer-sep" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => setActiveLegalModal('privacy')}
          className="footer-link-btn"
        >
          {t('privacyPolicy', language)}
        </button>
        <span className="footer-sep" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => setActiveLegalModal('terms')}
          className="footer-link-btn"
        >
          {t('termsOfUse', language)}
        </button>
      </footer>
    </div>
  );
}