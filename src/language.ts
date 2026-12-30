/**
 * Language support for English and Tamil.
 * All UI text is keyed so the same structure can be extended further.
 */

export type Language = 'en' | 'ta';

export const LABELS: Record<Language, Record<string, string>> = {
  en: {
    // Header / HUD
    headerTitle: "The Thirsty Crow",
    headerSubtitle: "Help the thirsty crow!",
    selectLanguagePrompt: "Please choose your language to continue",
    restartLabel: "Restart",
    restartAria: "Restart the story",
    languageButton: "தமிழ்",

    // Game scene / stone hit labels
    gameSceneAria: "Interactive Thirsty Crow game scene",
    pickUpStone: "Pick up stone",
    stoneAriaPrefix: "Pick up stone",

    // App / overlay
    completedTitle: "The thirsty crow found a clever way to drink!",
    moral: "Wisdom and patience can solve difficult problems.",
    playAgain: "Play Again",
    homeButton: "Home",
    designedBy: "Designed by D'TacticsIT",
    privacyPolicy: "Privacy Policy",
    termsOfUse: "Terms of Use",

    // Share popup at 4 stones
    shareTitle: "Enjoyed this?",
    sharePrompt: "Help the thirsty crow!",
    completedSharePrompt: "Help the thirsty crow!",
    shareButton: "Share",
    skipButton: "Skip",
    copiedLink: "Link copied!",

    // Store card / reward
    rewardTitle: "You got a reward",
    youGotAReward: "You got a reward",
    claimButton: "Redeem reward",
    copyCode: "Copy code",
    copied: "Copied!",
    unlocked: "Unlocked",
    redeemed: "Redeemed",
    expired: "Expired",
    showQrPass: "Voucher ready for checkout",
    qrPassText: "Show this pass in-store or paste code: ",
    closeButton: "Close coupon offer",

    // Phase descriptions
    phaseIdle: "Tap a stone to help the crow!",
    phaseAnticipation: "The crow spots a stone…",
    phaseFlyingToStone: "Flying to the stone…",
    phasePickingUp: "Grabbing it with the beak…",
    phaseCarryingRock: "Got it!",
    phaseFlyingToPot: "Carrying the stone to the pot…",
    phaseReleasingRock: "Steady… aim…",
    phaseRockEnteringPot: "Plop!",
    phaseSplash: "Splash!",
    phaseWaterRising: "The water rises!",
    phaseReturning: "Back for the next stone…",
    phaseCelebrating: "The water is high enough!",
    phaseDrinking: "Gulp, gulp, gulp…",
    phaseCompleted: "Ahh… delicious!",

    // Analytics / tracking
    stoneDrop: "stone_drop",
    storyCompleted: "story_completed",
  },

  ta: {
    // Header / HUD
    headerTitle: "தாகமுள்ள காகம்",
    headerSubtitle: "தாகமுள்ள காகத்திற்கு உதவுங்கள்!",
    selectLanguagePrompt: "தொடர உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    restartLabel: "மீண்டும் தொடங்கு",
    restartAria: "கதையை மீண்டும் தொடங்கு",
    languageButton: "English",

    // Game scene / stone hit labels
    gameSceneAria: "தாகமுள்ள காகம் விளையாட்டுக் காட்சி",
    pickUpStone: "கல்லை எடு",
    stoneAriaPrefix: "கல்லை எடு",

    // App / overlay
    completedTitle: "தாகமுள்ள காகம் தண்ணீர் குடிக்க வழி கண்டுபிடித்தது!",
    moral: "அறிவும் பொறுமையும் எந்தக் கடினமான பிரச்சனையையும் தீர்க்கும்.",
    playAgain: "மீண்டும் விளையாடு",
    homeButton: "முகப்பு",
    designedBy: "வடிவமைப்பு D'TacticsIT",
    privacyPolicy: "தனியுரிமைக் கொள்கை",
    termsOfUse: "பயன்பாட்டு விதிமுறைகள்",

    // Share popup at 4 stones
    shareTitle: "பிடித்திருக்கிறதா?",
    sharePrompt: "தாகமுள்ள காகத்திற்கு உதவுங்கள்!",
    completedSharePrompt: "தாகமுள்ள காகத்திற்கு உதவுங்கள்!",
    shareButton: "பகிர்",
    skipButton: "தவிர்",
    copiedLink: "இணைப்பு நகலெடுக்கப்பட்டது!",

    // Store card / reward
    rewardTitle: "உங்களுக்கு பரிசு கிடைத்துள்ளது",
    youGotAReward: "உங்களுக்கு பரிசு கிடைத்துள்ளது",
    claimButton: "பரிசைப் பெறுங்கள்",
    copyCode: "குறியீட்டை நகலெடு",
    copied: "நகலெடுக்கப்பட்டது!",
    unlocked: "திறக்கப்பட்டது",
    redeemed: "பயன்படுத்தப்பட்டது",
    expired: "காலாவதியானது",
    showQrPass: "பவுச்சர் தயார்",
    qrPassText: "இந்த பாஸை கடையில் காட்டவும் அல்லது குறியீட்டைப் பயன்படுத்தவும்: ",
    closeButton: "சலுகையை மூடு",

    // Phase descriptions
    phaseIdle: "காகத்திற்கு உதவ கல்லைத் தட்டுங்கள்!",
    phaseAnticipation: "காகம் கல்லை கவனிக்கிறது…",
    phaseFlyingToStone: "கல்லை நோக்கி பறக்கிறது…",
    phasePickingUp: "அலகால் எடுக்கிறது…",
    phaseCarryingRock: "எடுத்துவிட்டது!",
    phaseFlyingToPot: "பானையை நோக்கி கல்லை எடுத்துச் செல்கிறது…",
    phaseReleasingRock: "கல்லைப் போடுகிறது…",
    phaseRockEnteringPot: "பொத்!",
    phaseSplash: "தெறிப்பு!",
    phaseWaterRising: "தண்ணீர் மட்டம் உயர்கிறது!",
    phaseReturning: "அடுத்த கல்லுக்கு திரும்புகிறது…",
    phaseCelebrating: "தண்ணீர் போதுமான அளவு உயர்ந்தது!",
    phaseDrinking: "குடி, குடி, குடி…",
    phaseCompleted: "ஆஹா… சுவை!",

    // Analytics / tracking
    stoneDrop: "stone_drop",
    storyCompleted: "story_completed",
  },
};

/**
 * Get translated text for a given key and language.
 * Falls back to English if the key is missing.
 */
export function t(key: string, lang: Language = 'en'): string {
  return LABELS[lang]?.[key] ?? LABELS['en']?.[key] ?? key;
}