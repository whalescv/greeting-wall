
export function moderationStatus(data) {

  const parts = [
    data.sender_name,
    data.recipient_name,
    data.message
  ];

  for (const raw of parts) {

    const text = String(raw || '')
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
      .toLowerCase();

    const folded = text.replace(/[@$013457]/g, c => ({
      '@':'a',
      '$':'s',
      '0':'o',
      '1':'i',
      '3':'e',
      '4':'a',
      '5':'s',
      '7':'t'
    }[c]));

    const bad = /\b(?:fuck(?:ing|er|ed|s)?|motherfucker|shit(?:ty)?|bitch(?:es)?|bastard|asshole|idiot|stupid|dumbass|retard(?:ed)?|ashawo|olosho|werey|mumu|bode(?:y)?\s+ode|porn(?:ography)?|nudes?)\b/i;

    const abuse = /\b(?:kill yourself|go and die|go to hell|i will kill you|i will hurt you|you are (?:a )?fool|you are useless|you dey craze|your papa|your mama|send (?:me )?money|click (?:this|the) link|invest now|guaranteed returns)\b/i;

    const words = folded
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

    const contact = /(?:https?:\/\/|www\.|\b(?:[a-z0-9-]+\.)+(?:com|org|net|ng|io|me|xyz|co)\b|\b[\w.+-]+@[\w.-]+\.[a-z]{2,})/i;

    const phone = /(?:\+?\d[\s().-]*){9,}/;

    if (
      bad.test(words) ||
      abuse.test(words) ||
      contact.test(text) ||
      phone.test(text)
    ) {
      return 'pending';
    }
  }

  return 'approved';
}
