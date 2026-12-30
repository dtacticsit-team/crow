import React from 'react';
import type { Language } from '../language';

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  language: Language;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, language, onClose }) => {
  if (!type) return null;

  const isTa = language === 'ta';

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      style={{ zIndex: 100 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card legal-modal-card"
        style={{
          maxWidth: 'min(94vw, 560px)',
          maxHeight: 'min(86dvh, 600px)',
          textAlign: 'left',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 22px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '2px solid rgba(255, 210, 125, 0.4)', paddingBottom: '10px' }}>
          <h2
            id="legal-modal-title"
            style={{
              margin: 0,
              fontSize: 'clamp(1.2rem, 3.5vw, 1.45rem)',
              color: '#16365f',
              fontWeight: 800,
            }}
          >
            {type === 'privacy'
              ? (isTa ? 'தனியுரிமைக் கொள்கை' : 'Privacy Policy')
              : (isTa ? 'பயன்பாட்டு விதிமுறைகள்' : 'Terms of Use')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isTa ? 'மூடு' : 'Close'}
            style={{
              background: 'rgba(255, 255, 255, 0.8)',
              border: '1.5px solid #ffd27d',
              borderRadius: '999px',
              width: '32px',
              height: '32px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: '#16365f',
              fontWeight: 800,
              fontSize: '1rem',
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            overflowY: 'auto',
            paddingRight: '6px',
            fontSize: '0.9rem',
            lineHeight: 1.55,
            color: '#2f4858',
            flex: '1 1 auto',
          }}
        >
          {type === 'privacy' ? (
            isTa ? (
              <>
                <p style={{ marginBottom: '10px' }}>
                  GuessMe.co தளத்தில் இயங்கும் மற்றும் D'TacticsIT நிறுவனத்தால் உருவாக்கப்பட்ட <strong>தாகமுள்ள காகம் (The Thirsty Crow)</strong> விளையாட்டிற்கு வரவேற்கிறோம்.
                </p>
                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  1. நாங்கள் சேகரிக்கும் தகவல்கள்
                </h3>
                <p style={{ marginBottom: '8px' }}>
                  தாகமுள்ள காகம் கதை விளையாட்டு பொழுதுபோக்கு மற்றும் கற்றலுக்காக உருவாக்கப்பட்டுள்ளது. விளையாடுவதற்கு பதிவு செய்வதோ அல்லது தனிப்பட்ட தகவல்களை வழங்குவதோ தேவையில்லை.
                </p>
                <ul style={{ paddingLeft: '18px', marginBottom: '10px' }}>
                  <li style={{ marginBottom: '4px' }}><strong>விளையாட்டு நிலை:</strong> கல் சேகரிப்பு, நீர் மட்டம் மற்றும் தேர்ந்தெடுக்கப்பட்ட மொழி உலாவியில் மட்டுமே தற்காலிகமாக சேமிக்கப்படும்.</li>
                  <li style={{ marginBottom: '4px' }}><strong>பெயரற்ற பகுப்பாய்வு:</strong> விளையாட்டு அனுபவத்தை மேம்படுத்த மட்டுமே பெயரற்ற பயன்பாட்டு சமிக்ஞைகள் பதிவு செய்யப்படுகின்றன.</li>
                </ul>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  2. குக்கீகள் மற்றும் சேமிப்பு
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  பிற தளங்களில் உங்களை கண்காணிக்க குக்கீகளைப் பயன்படுத்துவதில்லை. விளையாட்டு சீராக இயங்குவதற்கு தேவையான தற்காலிக தரவு மட்டுமே உலாவியில் வைக்கப்படுகிறது.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  3. சலுகைகள் மற்றும் விளம்பரங்கள்
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  விளையாட்டில் கிடைக்கும் சிறப்பு கூப்பன்கள் மற்றும் சலுகைகள் அந்தந்த வணிக கூட்டாளர்களின் தனியுரிமைக் கொள்கைகளுக்கு உட்பட்டவை.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  4. தகவல்
                </h3>
                <p style={{ marginBottom: '6px' }}>
                  விளையாட்டு குறித்த சந்தேகங்கள் அல்லது விவரங்களுக்கு <a href="https://dtacticsit.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#d97b12', fontWeight: 600 }}>D'TacticsIT</a> தளத்தை பார்வையிடவும்.
                </p>
              </>
            ) : (
              <>
                <p style={{ marginBottom: '10px' }}>
                  Welcome to <strong>The Thirsty Crow</strong> interactive story game on GuessMe.co, designed and operated by D'TacticsIT.
                </p>
                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  1. Information We Collect
                </h3>
                <p style={{ marginBottom: '8px' }}>
                  The Thirsty Crow is designed for interactive fun and storytelling. We do not require registration or collect personal identifiers to play.
                </p>
                <ul style={{ paddingLeft: '18px', marginBottom: '10px' }}>
                  <li style={{ marginBottom: '4px' }}><strong>Gameplay Progress:</strong> In-session state (stones collected, water level, chosen language) is kept in browser memory and resets upon restart.</li>
                  <li style={{ marginBottom: '4px' }}><strong>Anonymous Analytics:</strong> Basic anonymous usage signals (stone drops, story completion, reward views) help us optimize performance.</li>
                </ul>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  2. Cookies and Storage
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  We do not use tracking cookies to profile you across third-party websites. Only minimal temporary session data is used to provide seamless gameplay.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  3. Partner Offers & Rewards
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  Clicking external reward links directs you to third-party services that operate under their own independent privacy policies.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  4. Information & Inquiries
                </h3>
                <p style={{ marginBottom: '6px' }}>
                  For questions or feedback, please visit <a href="https://dtacticsit.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#d97b12', fontWeight: 600 }}>D'TacticsIT</a>.
                </p>
              </>
            )
          ) : (
            isTa ? (
              <>
                <p style={{ marginBottom: '10px' }}>
                  GuessMe.co தளத்தில் இயங்கும் மற்றும் D'TacticsIT நிறுவனத்தால் வழங்கப்பட்ட <strong>தாகமுள்ள காகம் (The Thirsty Crow)</strong> இணைய விளையாட்டின் பயன்பாட்டு விதிமுறைகள்.
                </p>
                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  1. நோக்கம் மற்றும் பயன்பாடு
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  தாகமுள்ள காகம் என்பது கல்வி மற்றும் பொழுதுபோக்கிற்காக உருவாக்கப்பட்ட ஊடாடும் கதைக் களமாகும். தனிப்பட்ட பயன்பாட்டிற்கு முற்றிலும் இலவசம்.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  2. அறிவுசார் சொத்துரிமை
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  அனைத்து கதாபாத்திர வடிவமைப்புகள், அனிமேஷன்கள் மற்றும் விளையாட்டுக் குறியீடுகள் D'TacticsIT நிறுவனத்திற்கு சொந்தமானது. அனுமதியின்றி மறுஉருவாக்கம் செய்யக்கூடாது.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  3. சலுகைகள்
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  விளையாட்டில் வழங்கப்படும் தள்ளுபடி கூப்பன்கள் வணிக கூட்டாளர்களின் விதிமுறைகளுக்கு உட்பட்டவை.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  4. பொறுப்பு மறுப்பு
                </h3>
                <p style={{ marginBottom: '6px' }}>
                  விளையாட்டு "உள்ளது உள்ளபடி" வழங்கப்படுகிறது. விவரங்களுக்கு <a href="https://dtacticsit.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#d97b12', fontWeight: 600 }}>D'TacticsIT</a> தளத்தை பார்வையிடவும்.
                </p>
              </>
            ) : (
              <>
                <p style={{ marginBottom: '10px' }}>
                  Welcome to <strong>The Thirsty Crow</strong> interactive application on GuessMe.co, provided by D'TacticsIT.
                </p>
                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  1. Experience & Purpose
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  The Thirsty Crow is an interactive story game created for education, gamification, and entertainment. Access is provided free of charge for personal enjoyment.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  2. Intellectual Property
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  All artwork, animations, character designs, game logic, and code are the intellectual property of D'TacticsIT and respective owners.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  3. Promotional Offers
                </h3>
                <p style={{ marginBottom: '10px' }}>
                  Coupon codes or rewards displayed are subject to partner merchant terms, availability, and expiry policies.
                </p>

                <h3 style={{ fontSize: '0.98rem', color: '#1c4573', margin: '14px 0 4px', fontWeight: 700 }}>
                  4. Disclaimer
                </h3>
                <p style={{ marginBottom: '6px' }}>
                  The application is provided "as is" without warranty. For information, visit <a href="https://dtacticsit.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#d97b12', fontWeight: 600 }}>D'TacticsIT</a>.
                </p>
              </>
            )
          )}
        </div>

        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            style={{ minHeight: '38px', padding: '6px 20px', fontSize: '0.92rem' }}
          >
            {isTa ? 'மூடு' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
