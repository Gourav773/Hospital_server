const { GoogleGenerativeAI } = require('@google/generative-ai');
const rateLimit = require('express-rate-limit');
const db = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// RATE LIMIT
const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
});

// SYMPTOMS
const SYMPTOM_KEYWORDS = {
  fever: ['fever', 'high temperature', 'temperature'],
  cold: ['cold', 'runny nose', 'sneezing'],
  cough: ['cough', 'coughing'],
  headache: ['headache', 'migraine', 'head pain'],
  stomach: ['stomach pain', 'abdominal pain', 'gastric', 'vomiting', 'nausea'],
};

// MEDICINE (SAFE)
const MEDICINE_SUGGESTIONS = {
  fever: ["Paracetamol (basic relief)", "Stay hydrated", "Take rest"],
  cold: ["Steam inhalation", "Warm fluids", "Vitamin C"],
  cough: ["Cough syrup", "Honey + warm water"],
  headache: ["Paracetamol", "Rest"],
  stomach: ["ORS", "Light food", "Avoid oily food"],
};

const DISCLAIMER =
  'This is for informational purposes only. Please consult a doctor before taking any medication.';

// DETECT SYMPTOMS
const detectSymptoms = (message) => {
  const text = message.toLowerCase();
  return Object.entries(SYMPTOM_KEYWORDS)
    .filter(([_, keywords]) => keywords.some(k => text.includes(k)))
    .map(([symptom]) => symptom);
};

// MEDICINE ADVICE
const getMedicineAdvice = (symptoms) => {
  let advice = [];
  symptoms.forEach(symptom => {
    if (MEDICINE_SUGGESTIONS[symptom]) {
      advice.push(...MEDICINE_SUGGESTIONS[symptom]);
    }
  });
  return [...new Set(advice)];
};

// FIND DOCTORS
const findRelevantDoctors = async (symptoms) => {
  try {
    if (!symptoms.length) return [];

    const whereClauses = [];

    if (symptoms.includes('fever') || symptoms.includes('cold') || symptoms.includes('cough')) {
      whereClauses.push({ specialization: { [db.Sequelize.Op.like]: '%physician%' } });
    }

    if (symptoms.includes('headache')) {
      whereClauses.push({ specialization: { [db.Sequelize.Op.like]: '%neurolog%' } });
    }

    if (symptoms.includes('stomach')) {
      whereClauses.push({ specialization: { [db.Sequelize.Op.like]: '%gastro%' } });
    }

    const doctors = await db.Doctor.findAll({
      where: {
        isAvailable: true,
        [db.Sequelize.Op.or]: whereClauses,
      },
      include: [{ model: db.User, attributes: ['firstName', 'lastName'] }],
      limit: 3,
    });

    return doctors.map(doc => ({
      name: doc.User
        ? `Dr. ${doc.User.firstName} ${doc.User.lastName}`
        : 'Doctor',
      specialization: doc.specialization,
    }));
  } catch (err) {
    console.error("Doctor fetch error:", err.message);
    return [];
  }
};

// PROMPT
const buildPrompt = (message) => {
  return `
You are a helpful medical assistant.

Rules:
- Reply in same language (Hindi or English)
- Give safe advice only
- Do NOT give medicine dosage

User: ${message}

End with:
"${DISCLAIMER}"
`;
};

// MAIN API
const chatWithAI = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || message.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Invalid message' });
  }

  const symptoms = detectSymptoms(message);
  const doctors = await findRelevantDoctors(symptoms);
  const medicines = getMedicineAdvice(symptoms);

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash-latest',
    });

    const contents = [
      ...history.map(h => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }]
      })),
      {
        role: 'user',
        parts: [{ text: buildPrompt(message) }]
      }
    ];

    const result = await model.generateContent({ contents });

    const aiMessage =
      result?.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't understand that.";

    return res.json({
      success: true,
      message: aiMessage,
      medicines,
      detectedSymptoms: symptoms,
      suggestedDoctors: doctors,
      disclaimer: DISCLAIMER,
    });

  } catch (error) {
    console.error("Gemini ERROR:", error);

    return res.status(503).json({
      success: false,
      message: "AI service temporarily unavailable",
      medicines,
      detectedSymptoms: symptoms,
      suggestedDoctors: doctors,
    });
  }
});

module.exports = {
  chatWithAI,
  chatRateLimiter,
};