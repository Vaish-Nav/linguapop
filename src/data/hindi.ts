import type { Course } from "./types"

export const hindi: Course = {
  id: "hi",
  language: "Hindi",
  flag: "🇮🇳",
  speech: "hi-IN",
  units: [
    {
      id: "hi-u1",
      title: "Namaste!",
      description: "Greet people and introduce yourself.",
      color: "orange",
      lessons: [
        {
          id: "hi-u1-l1",
          title: "Greetings",
          words: [
            { target: "नमस्ते", english: "hello|namaste", emoji: "🙏" },
            { target: "धन्यवाद", english: "thank you|thanks", emoji: "💐" },
            { target: "हाँ", english: "yes", emoji: "👍" },
            { target: "नहीं", english: "no", emoji: "👎" },
            { target: "अलविदा", english: "goodbye|bye", emoji: "👋" },
          ],
          sentences: [
            { target: "नमस्ते, आप कैसे हैं?", english: "Hello, how are you?|Namaste, how are you?" },
            { target: "मैं ठीक हूँ।", english: "I am fine.|I'm fine.|I am okay." },
            { target: "बहुत धन्यवाद।", english: "Thank you very much.|Thanks a lot." },
          ],
        },
        {
          id: "hi-u1-l2",
          title: "People",
          words: [
            { target: "लड़का", english: "boy", emoji: "👦" },
            { target: "लड़की", english: "girl", emoji: "👧" },
            { target: "आदमी", english: "man", emoji: "👨" },
            { target: "औरत", english: "woman", emoji: "👩" },
            { target: "दोस्त", english: "friend", emoji: "🤝" },
          ],
          sentences: [
            { target: "मैं लड़का हूँ।", english: "I am a boy.|I'm a boy." },
            { target: "वह मेरी दोस्त है।", english: "She is my friend.|She's my friend." },
            { target: "वह आदमी डॉक्टर है।", english: "That man is a doctor.|The man is a doctor." },
          ],
        },
        {
          id: "hi-u1-l3",
          title: "Introductions",
          words: [
            { target: "मेरा नाम", english: "my name", emoji: "🏷️" },
            { target: "आपका नाम", english: "your name", emoji: "❓" },
            { target: "कहाँ", english: "where", emoji: "📍" },
            { target: "से", english: "from", emoji: "➡️" },
          ],
          sentences: [
            { target: "मेरा नाम रिया है।", english: "My name is Riya." },
            { target: "आपका नाम क्या है?", english: "What is your name?|What's your name?" },
            { target: "मैं दिल्ली से हूँ।", english: "I am from Delhi.|I'm from Delhi." },
          ],
        },
      ],
    },
    {
      id: "hi-u2",
      title: "Food",
      description: "Talk about food and drinks.",
      color: "green",
      lessons: [
        {
          id: "hi-u2-l1",
          title: "Drinks",
          words: [
            { target: "पानी", english: "water", emoji: "💧" },
            { target: "चाय", english: "tea|chai", emoji: "🍵" },
            { target: "दूध", english: "milk", emoji: "🥛" },
            { target: "कॉफ़ी", english: "coffee", emoji: "☕" },
          ],
          sentences: [
            { target: "मैं पानी पीता हूँ।", english: "I drink water." },
            { target: "वह चाय पीती है।", english: "She drinks tea.|She drinks chai." },
            { target: "एक कॉफ़ी, प्लीज़।", english: "One coffee, please.|A coffee, please." },
          ],
        },
        {
          id: "hi-u2-l2",
          title: "Meals",
          words: [
            { target: "रोटी", english: "bread|roti", emoji: "🫓" },
            { target: "चावल", english: "rice", emoji: "🍚" },
            { target: "सेब", english: "apple", emoji: "🍎" },
            { target: "आम", english: "mango", emoji: "🥭" },
            { target: "खाना", english: "food", emoji: "🍛" },
          ],
          sentences: [
            { target: "मैं रोटी खाता हूँ।", english: "I eat bread.|I eat roti." },
            { target: "मुझे आम पसंद है।", english: "I like mango.|I like mangoes." },
            { target: "खाना बहुत अच्छा है।", english: "The food is very good.|Food is very good." },
          ],
        },
      ],
    },
  ],
}
