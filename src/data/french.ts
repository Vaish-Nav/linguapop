import type { Course } from "./types"

export const french: Course = {
  id: "fr",
  language: "French",
  flag: "🇫🇷",
  speech: "fr-FR",
  units: [
    {
      id: "fr-u1",
      title: "First words",
      description: "Say hello, be polite and meet people.",
      color: "blue",
      lessons: [
        {
          id: "fr-u1-l1",
          title: "Greetings",
          words: [
            { target: "bonjour", english: "hello|good morning", emoji: "👋" },
            { target: "au revoir", english: "goodbye|bye", emoji: "🚪" },
            { target: "merci", english: "thank you|thanks", emoji: "🙏" },
            { target: "oui", english: "yes", emoji: "👍" },
            { target: "non", english: "no", emoji: "👎" },
          ],
          sentences: [
            { target: "Bonjour, ça va ?", english: "Hello, how are you?|Hello, how is it going?" },
            { target: "Ça va bien, merci.", english: "I am fine, thank you.|I'm fine, thanks.|It's going well, thanks." },
            { target: "Au revoir et merci.", english: "Goodbye and thank you.|Goodbye and thanks." },
          ],
        },
        {
          id: "fr-u1-l2",
          title: "People",
          words: [
            { target: "l'homme", english: "the man", emoji: "👨" },
            { target: "la femme", english: "the woman", emoji: "👩" },
            { target: "le garçon", english: "the boy", emoji: "👦" },
            { target: "la fille", english: "the girl", emoji: "👧" },
            { target: "l'ami", english: "the friend", emoji: "🤝" },
          ],
          sentences: [
            { target: "Je suis un garçon.", english: "I am a boy.|I'm a boy." },
            { target: "Elle est une femme.", english: "She is a woman.|She's a woman." },
            { target: "Il est mon ami.", english: "He is my friend.|He's my friend." },
          ],
        },
        {
          id: "fr-u1-l3",
          title: "Introductions",
          words: [
            { target: "je m'appelle", english: "my name is", emoji: "🏷️" },
            { target: "enchanté", english: "nice to meet you|pleased to meet you", emoji: "😊" },
            { target: "s'il vous plaît", english: "please", emoji: "🥺" },
            { target: "pardon", english: "sorry|excuse me", emoji: "😅" },
          ],
          sentences: [
            { target: "Je m'appelle Léa.", english: "My name is Léa.|My name is Lea." },
            { target: "Comment tu t'appelles ?", english: "What is your name?|What's your name?" },
            { target: "Je suis de Paris.", english: "I am from Paris.|I'm from Paris." },
          ],
        },
      ],
    },
    {
      id: "fr-u2",
      title: "At the café",
      description: "Order food and drinks like a local.",
      color: "pink",
      lessons: [
        {
          id: "fr-u2-l1",
          title: "Drinks",
          words: [
            { target: "l'eau", english: "the water|water", emoji: "💧" },
            { target: "le café", english: "the coffee|coffee", emoji: "☕" },
            { target: "le lait", english: "the milk|milk", emoji: "🥛" },
            { target: "le thé", english: "the tea|tea", emoji: "🍵" },
          ],
          sentences: [
            { target: "Un café, s'il vous plaît.", english: "A coffee, please.|One coffee, please." },
            { target: "Je bois de l'eau.", english: "I drink water.|I am drinking water." },
            { target: "Elle boit du thé.", english: "She drinks tea.|She is drinking tea." },
          ],
        },
        {
          id: "fr-u2-l2",
          title: "Food",
          words: [
            { target: "le pain", english: "the bread|bread", emoji: "🍞" },
            { target: "la pomme", english: "the apple|apple", emoji: "🍎" },
            { target: "le fromage", english: "the cheese|cheese", emoji: "🧀" },
            { target: "le croissant", english: "the croissant|croissant", emoji: "🥐" },
          ],
          sentences: [
            { target: "Je mange du pain.", english: "I eat bread.|I am eating bread." },
            { target: "Le garçon mange une pomme.", english: "The boy eats an apple.|The boy is eating an apple." },
            { target: "J'aime le fromage.", english: "I like cheese.|I love cheese." },
          ],
        },
        {
          id: "fr-u2-l3",
          title: "Ordering",
          words: [
            { target: "l'addition", english: "the bill|the check", emoji: "🧾" },
            { target: "la carte", english: "the menu", emoji: "📋" },
            { target: "la table", english: "the table", emoji: "🍽️" },
            { target: "je voudrais", english: "I would like|I'd like", emoji: "🙋" },
          ],
          sentences: [
            { target: "Je voudrais un croissant.", english: "I would like a croissant.|I'd like a croissant." },
            { target: "L'addition, s'il vous plaît.", english: "The bill, please.|The check, please." },
            { target: "Une table pour deux, s'il vous plaît.", english: "A table for two, please." },
          ],
        },
      ],
    },
  ],
}
