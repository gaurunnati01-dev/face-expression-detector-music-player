let GoogleGenAI;
try {
  GoogleGenAI = require("@google/genai").GoogleGenAI;
} catch (e) {
  GoogleGenAI = null;
}

let aiClient = null;
if (process.env.GEMINI_API_KEY && GoogleGenAI) {
  try {
    // FIX: Pass the API key explicitly — required by @google/genai SDK
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  } catch (err) {
    console.warn("Could not initialize Gemini AI client:", err.message);
  }
}

// Fallback DJ personality responses
const fallbackResponses = {
  happy: [
    "I'm catching radiant positive energy from your smile! Let's elevate this euphoria with upbeat brass and funky rhythms.",
    "Your smile is infectious! Queuing up high-tempo sun-drenched melodies to keep this golden vibration going.",
    "Joy detected at peak resonance! Here's an anthem to celebrate this bright moment."
  ],
  sad: [
    "I notice a gentle melancholy in your expression. Take a deep breath — music is here to hold space for you. Putting on warm, comforting piano chords.",
    "It's completely okay to feel down. I've queued up an empathetic, gentle melody to accompany your thoughts.",
    "Sending solace through sound. Let these soft acoustic strings provide a warm embrace."
  ],
  neutral: [
    "You have a serene, centered expression right now. Perfect for deep focus and mellow contemplation. Dropping smooth lo-fi beats.",
    "A peaceful, calm state of mind detected. Here are tranquil ambient frequencies to keep you in the zone.",
    "Balanced and steady. Enjoy these relaxed chillwave textures while you work, study, or unwind."
  ],
  surprised: [
    "Whoa! That look of astonishment is electric! Matching your heightened excitement with dynamic future beats and punchy synth drops.",
    "Eyes wide and ready for thrills! Let's amplify this spark of novelty with fast-paced synthwave.",
    "Unexpected wonder detected! Fasten your headphones for a sonic rollercoaster."
  ],
  angry: [
    "Feeling the heat? Channel that fiery tension into raw power! Blasting heavy overdrive guitars and relentless percussion to vent it out.",
    "Intense emotional surge detected. Let's turn that frustration into pure rock & roll kinetic drive.",
    "High energy adrenaline detected. Unleash the power with heavy drums and fierce riffs."
  ],
  fear: [
    "I sense some tension and unease. Let the music ground you — easing in 432Hz calming tones and gentle nature washes to slow your heart rate.",
    "Breathe easy, friend. Everything is under control. Playing tranquil healing frequencies to bring you back to safety."
  ],
  disgusted: [
    "Shake off the bad vibes! Cleansing the slate with refreshing acoustic chimes and serene ambient waterfalls.",
    "Resetting your mental palate with pure crystal bowl resonances."
  ],
  devotional: [
    "Namaste! 🙏 I sensed your prayer gesture — your soul is reaching for something higher. Let these sacred mantras and bhajans carry your spirit to peace.",
    "A beautiful moment of devotion detected. Flowing into the divine frequencies of bhajans and spiritual chants to honor this sacred energy.",
    "Joining hands in prayer — a powerful intention. Setting the tone with soulful Sufi music and devotional hymns to match your reverent state."
  ]
};

function getRandomFallback(mood) {
  const list = fallbackResponses[mood] || fallbackResponses.neutral;
  return list[Math.floor(Math.random() * list.length)];
}

async function generateMoodDJCommentary(emotion, confidence = 0.9) {
  const mood = (emotion || "neutral").toLowerCase();

  if (aiClient && process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are "Aura DJ", an empathetic, cool, charismatic AI radio DJ for a modern music app. 
The user's facial expression was just detected as "${mood}" with confidence ${Math.round(confidence * 100)}%.
In 2 punchy, vivid sentences, give a personalized reaction to their expression, explain the musical vibe you're playing for them, and offer an uplifting tip or musical shout-out. Do not use asterisks or markdown quotes.`;

      const response = await aiClient.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt
      });

      if (response && response.text) {
        return response.text.trim();
      }
    } catch (err) {
      console.warn("Gemini commentary failed, using fallback:", err.message);
    }
  }

  return getRandomFallback(mood);
}

async function chatWithDJ(userMessage, currentMood = "neutral") {
  if (aiClient && process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are "Aura DJ", a witty, knowledgeable, and empathetic music curator and AI friend.
The user is currently listening to music with a detected mood of "${currentMood}".
User says: "${userMessage}".
Reply warmly in 2-3 engaging sentences with music references or mood advice. Keep it natural, conversational, and energetic.`;

      const response = await aiClient.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt
      });

      if (response && response.text) {
        return response.text.trim();
      }
    } catch (err) {
      console.warn("Gemini chat failed, using fallback:", err.message);
    }
  }

  // Fallback intelligent responses
  const lower = userMessage.toLowerCase();
  if (lower.includes("song") || lower.includes("recommend") || lower.includes("track")) {
    return `Based on your ${currentMood} vibe, I strongly suggest tapping the Auto-Sync button on the camera deck or letting the current playlist roll. Music speaks what cannot be expressed!`;
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
    return `Hey there! Aura DJ in the booth. Your current vibe is looking ${currentMood} — let me know what sounds you need today!`;
  }
  if (lower.includes("sad") || lower.includes("unhappy") || lower.includes("tired")) {
    return `I hear you. When things feel heavy, acoustic piano and warm ambient waves are the best medicine. Sit back and let the music soothe your mind.`;
  }
  if (lower.includes("happy") || lower.includes("party") || lower.includes("dance")) {
    return `Love that energy! Turn up the volume and let the rhythm carry your momentum all the way through!`;
  }

  return `Loving the frequency you're broadcasting today! Your ${currentMood} vibe paired with this soundtrack is pure audio magic. What genre are you in the mood for next?`;
}

module.exports = {
  generateMoodDJCommentary,
  chatWithDJ
};
