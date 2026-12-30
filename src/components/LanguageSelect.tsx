/**
 * Language selection component shown at the initial starting page.
 * Asks users to choose between English and Tamil before the game begins.
 */

import React from 'react';
import { t } from '../language';

interface LanguageSelectProps {
  onSelect: (lang: 'en' | 'ta') => void;
  currentLang?: 'en' | 'ta';
}

export const LanguageSelect: React.FC<LanguageSelectProps> = ({
  onSelect,
  currentLang = 'en',
}) => {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="lang-modal-title">
      <div className="card">
        <div className="card-stars" aria-hidden>
          🌟 🌟 🌟
        </div>
        <h2 id="lang-modal-title" style={{ fontSize: 'clamp(1.3rem, 4vw, 1.7rem)' }}>
          {t('headerTitle', currentLang)}
        </h2>

        <p className="moral" style={{ marginBottom: '14px' }}>
          {t('headerSubtitle', currentLang)}
        </p>

        <p style={{ color: '#2a4e7e', fontSize: '0.95rem', fontWeight: 600, marginBottom: '22px' }}>
          {t('selectLanguagePrompt', currentLang)}
        </p>

        <div className="card-actions card-actions-dual" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'nowrap', width: '100%', maxWidth: '340px', margin: '18px auto 0' }}>
          <button
            type="button"
            onClick={() => onSelect('en')}
            className={`btn ${currentLang === 'en' ? '' : 'btn-secondary'}`}
            style={{ flex: '1 1 0', minWidth: '0', fontSize: 'clamp(0.95rem, 3.5vw, 1.05rem)', padding: '10px 14px', whiteSpace: 'nowrap' }}
          >
            English
          </button>

          <button
            type="button"
            onClick={() => onSelect('ta')}
            className={`btn ${currentLang === 'ta' ? '' : 'btn-secondary'}`}
            style={{ flex: '1 1 0', minWidth: '0', fontSize: 'clamp(0.95rem, 3.5vw, 1.05rem)', padding: '10px 14px', whiteSpace: 'nowrap' }}
          >
            தமிழ்
          </button>
        </div>
      </div>
    </div>
  );
};