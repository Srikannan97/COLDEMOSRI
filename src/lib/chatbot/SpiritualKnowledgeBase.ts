// Spiritual Knowledge Base for Acharya Chatbot
// Vedic wisdom, remedies, mantras, and spiritual guidance

export class SpiritualKnowledgeBase {
  private mantras = {
    peace: [
      "Om Shanti Shanti Shantih",
      "Om Namah Shivaya",
      "Om Mani Padme Hum",
      "Om Gam Ganapataye Namaha"
    ],
    prosperity: [
      "Om Shreem Mahalakshmiyei Namaha",
      "Om Gan Ganapataye Namaha",
      "Kuber Mantra: Om Yakshaya Kuberaya Vaishravanaya Dhanadhanyadhipataye"
    ],
    love: [
      "Om Kleem Krishnaya Namaha",
      "Om Hreem Shreem Kleem Maha Lakshmi Namaha",
      "Radha Krishna Mantra: Hare Krishna Hare Krishna Krishna Krishna Hare Hare"
    ],
    health: [
      "Om Tryambakam Yajamahe (Mahamrityunjaya Mantra)",
      "Om Dhanvantaraye Namaha",
      "Om Arogyam Bhaskaray Namaha"
    ]
  };

  private remedies = {
    career: [
      {
        type: 'gemstone',
        description: 'Wear Yellow Sapphire (Pukhraj) for Jupiter\'s blessings',
        instructions: 'Wear on Thursday morning in gold ring on index finger',
        duration: 'Continuous wearing recommended'
      },
      {
        type: 'ritual',
        description: 'Offer water to Sun (Surya Arghya) daily',
        instructions: 'Face east, offer water with copper vessel at sunrise',
        duration: 'Daily for 21 days minimum'
      }
    ],
    relationship: [
      {
        type: 'mantra',
        description: 'Chant Radha Krishna mantra for harmonious relationships',
        instructions: 'Chant 108 times daily during evening',
        duration: '40 days'
      },
      {
        type: 'charity',
        description: 'Feed young unmarried girls (Kanya Bhoj)',
        instructions: 'Feed 9 girls with love and respect, offer new clothes',
        duration: 'Once during auspicious time'
      }
    ],
    health: [
      {
        type: 'mantra',
        description: 'Mahamrityunjaya Mantra for health and longevity',
        instructions: 'Chant 108 times daily facing east',
        duration: 'Continuous practice recommended'
      },
      {
        type: 'ritual',
        description: 'Rudra Abhishek on Mondays',
        instructions: 'Offer milk, honey, and water to Shiva Linga',
        duration: 'Every Monday for 11 weeks'
      }
    ]
  };

  private spiritualTexts = {
    bhagavad_gita: [
      "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन (You have the right to perform actions, but never to the fruits of action)",
      "योगः कर्मसु कौशलम् (Yoga is skill in action)",
      "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज (Abandon all varieties of dharmas and surrender unto Me alone)"
    ],
    vedic_wisdom: [
      "सत्यम् शिवम् सुन्दरम् (Truth, Consciousness, Bliss)",
      "वसुधैव कुटुम्बकम् (The world is one family)",
      "अहिंसा परमो धर्मः (Non-violence is the highest dharma)"
    ]
  };

  async suggestRemedies(entities: any, context: any): Promise<any> {
    const concern = this.identifyConcern(entities, context);
    const relevantRemedies = this.remedies[concern] || this.remedies.career;
    
    const selectedRemedy = relevantRemedies[Math.floor(Math.random() * relevantRemedies.length)];
    
    return {
      message: `🙏 Based on your spiritual profile and concern, I suggest the following remedy:

**${selectedRemedy.description}**

**Instructions:** ${selectedRemedy.instructions}
**Duration:** ${selectedRemedy.duration}

Remember, dear soul, remedies work best when performed with complete faith and devotion. The divine responds to the purity of your intentions.`,
      intent: 'remedy_suggestion',
      confidence: 0.9,
      remedies: [selectedRemedy],
      blessings: "May this remedy bring positive transformation in your life 🌟",
      followUp: "Would you like more specific remedies or guidance on performing this ritual?"
    };
  }

  async suggestMantras(entities: any, context: any): Promise<any> {
    const purpose = this.identifyMantraPurpose(entities, context);
    const relevantMantras = this.mantras[purpose] || this.mantras.peace;
    
    const selectedMantra = relevantMantras[Math.floor(Math.random() * relevantMantras.length)];
    
    return {
      message: `🕉️ For your spiritual well-being, I recommend this powerful mantra:

**${selectedMantra}**

**How to chant:**
• Sit facing east or north
• Use a clean mala (rosary) of 108 beads
• Chant with complete focus and devotion
• Best times: Early morning (Brahma Muhurat) or evening

**Benefits:** This mantra will bring peace, protection, and positive energy into your life.

The vibrations of sacred mantras purify the mind and attract divine blessings. Consistency in practice is more important than quantity.`,
      intent: 'mantra_suggestion',
      confidence: 0.9,
      actions: [
        {
          type: 'view_analysis',
          label: 'See my spiritual profile',
          data: { section: 'spiritual_insights' }
        }
      ],
      blessings: "ॐ शान्ति शान्ति शान्तिः (Om Shanti Shanti Shantih) 🙏",
      followUp: "Would you like to know more about the meaning and significance of this mantra?"
    };
  }

  private identifyConcern(entities: any, context: any): string {
    // Simple concern identification logic
    if (context.currentPage?.includes('compatibility') || entities.spiritual_terms.includes('relationship')) {
      return 'relationship';
    }
    if (entities.spiritual_terms.includes('health') || entities.spiritual_terms.includes('disease')) {
      return 'health';
    }
    return 'career'; // default
  }

  private identifyMantraPurpose(entities: any, context: any): string {
    if (entities.spiritual_terms.some(term => ['peace', 'stress', 'anxiety'].includes(term))) {
      return 'peace';
    }
    if (entities.spiritual_terms.some(term => ['money', 'prosperity', 'wealth'].includes(term))) {
      return 'prosperity';
    }
    if (entities.spiritual_terms.some(term => ['love', 'relationship', 'marriage'].includes(term))) {
      return 'love';
    }
    if (entities.spiritual_terms.some(term => ['health', 'healing', 'disease'].includes(term))) {
      return 'health';
    }
    return 'peace'; // default
  }

  getVedicWisdom(topic: string): string {
    const wisdom = this.spiritualTexts.vedic_wisdom;
    return wisdom[Math.floor(Math.random() * wisdom.length)];
  }

  getBhagavadGitaQuote(): string {
    const quotes = this.spiritualTexts.bhagavad_gita;
    return quotes[Math.floor(Math.random() * quotes.length)];
  }
}
