import type { Course } from "./types"

export const spanish: Course = {
  id: "es",
  language: "Spanish",
  flag: "🇪🇸",
  speech: "es-ES",
  units: [
    {
      id: "es-u1",
      title: "Say hello",
      description: "Greetings, introductions and the first words you need.",
      color: "purple",
      lessons: [
        {
          id: "es-u1-l1",
          title: "Greetings",
          words: [
            { target: "hola", english: "hello|hi", emoji: "👋" },
            { target: "adiós", english: "goodbye|bye", emoji: "🚪" },
            { target: "gracias", english: "thank you|thanks", emoji: "🙏" },
            { target: "sí", english: "yes", emoji: "👍" },
            { target: "no", english: "no", emoji: "👎" },
          ],
          sentences: [
            { target: "Hola, ¿cómo estás?", english: "Hello, how are you?|Hi, how are you?" },
            { target: "Muy bien, gracias.", english: "Very well, thank you.|Very well, thanks.|Very good, thanks." },
            { target: "Adiós, hasta mañana.", english: "Goodbye, see you tomorrow.|Bye, see you tomorrow." },
          ],
        },
        {
          id: "es-u1-l2",
          title: "People",
          words: [
            { target: "el hombre", english: "the man", emoji: "👨" },
            { target: "la mujer", english: "the woman", emoji: "👩" },
            { target: "el niño", english: "the boy", emoji: "👦" },
            { target: "la niña", english: "the girl", emoji: "👧" },
            { target: "el amigo", english: "the friend", emoji: "🤝" },
          ],
          sentences: [
            { target: "Yo soy un niño.", english: "I am a boy.|I'm a boy." },
            { target: "Ella es una mujer.", english: "She is a woman.|She's a woman." },
            { target: "Él es mi amigo.", english: "He is my friend.|He's my friend." },
          ],
        },
        {
          id: "es-u1-l3",
          title: "Introductions",
          words: [
            { target: "me llamo", english: "my name is", emoji: "🏷️" },
            { target: "mucho gusto", english: "nice to meet you", emoji: "😊" },
            { target: "por favor", english: "please", emoji: "🥺" },
            { target: "perdón", english: "sorry|excuse me", emoji: "😅" },
          ],
          sentences: [
            { target: "Me llamo Ana.", english: "My name is Ana.|I am called Ana." },
            { target: "¿Cómo te llamas?", english: "What is your name?|What's your name?" },
            { target: "Mucho gusto, Carlos.", english: "Nice to meet you, Carlos." },
            { target: "Yo soy de México.", english: "I am from Mexico.|I'm from Mexico." },
          ],
        },
        {
          id: "es-u1-l4",
          title: "Numbers",
          words: [
            { target: "uno", english: "one", emoji: "1️⃣" },
            { target: "dos", english: "two", emoji: "2️⃣" },
            { target: "tres", english: "three", emoji: "3️⃣" },
            { target: "cuatro", english: "four", emoji: "4️⃣" },
            { target: "cinco", english: "five", emoji: "5️⃣" },
          ],
          sentences: [
            { target: "Tengo dos hermanos.", english: "I have two brothers.|I have two siblings." },
            { target: "Ella tiene cinco años.", english: "She is five years old.|She is five." },
            { target: "Hay tres niñas.", english: "There are three girls." },
          ],
        },
      ],
    },
    {
      id: "es-u2",
      title: "Food and drink",
      description: "Order at a café and talk about what you like to eat.",
      color: "orange",
      lessons: [
        {
          id: "es-u2-l1",
          title: "Café",
          words: [
            { target: "el agua", english: "the water|water", emoji: "💧" },
            { target: "el café", english: "the coffee|coffee", emoji: "☕" },
            { target: "la leche", english: "the milk|milk", emoji: "🥛" },
            { target: "el té", english: "the tea|tea", emoji: "🍵" },
            { target: "el jugo", english: "the juice|juice", emoji: "🧃" },
          ],
          sentences: [
            { target: "Un café, por favor.", english: "A coffee, please.|One coffee, please." },
            { target: "Yo bebo agua.", english: "I drink water.|I am drinking water." },
            { target: "Ella bebe leche.", english: "She drinks milk.|She is drinking milk." },
          ],
        },
        {
          id: "es-u2-l2",
          title: "Food",
          words: [
            { target: "el pan", english: "the bread|bread", emoji: "🍞" },
            { target: "la manzana", english: "the apple|apple", emoji: "🍎" },
            { target: "el queso", english: "the cheese|cheese", emoji: "🧀" },
            { target: "el huevo", english: "the egg|egg", emoji: "🥚" },
            { target: "el arroz", english: "the rice|rice", emoji: "🍚" },
          ],
          sentences: [
            { target: "Yo como pan.", english: "I eat bread.|I am eating bread." },
            { target: "El niño come una manzana.", english: "The boy eats an apple.|The boy is eating an apple." },
            { target: "Nosotros comemos arroz.", english: "We eat rice.|We are eating rice." },
          ],
        },
        {
          id: "es-u2-l3",
          title: "Likes",
          words: [
            { target: "me gusta", english: "I like", emoji: "😋" },
            { target: "no me gusta", english: "I don't like|I do not like", emoji: "🙅" },
            { target: "delicioso", english: "delicious", emoji: "🤤" },
            { target: "la fruta", english: "the fruit|fruit", emoji: "🍇" },
          ],
          sentences: [
            { target: "Me gusta el queso.", english: "I like cheese.|I like the cheese." },
            { target: "No me gusta el té.", english: "I don't like tea.|I do not like tea.|I don't like the tea." },
            { target: "La fruta es deliciosa.", english: "The fruit is delicious.|Fruit is delicious." },
          ],
        },
        {
          id: "es-u2-l4",
          title: "At the restaurant",
          words: [
            { target: "la cuenta", english: "the bill|the check", emoji: "🧾" },
            { target: "el menú", english: "the menu", emoji: "📋" },
            { target: "la mesa", english: "the table", emoji: "🍽️" },
            { target: "quiero", english: "I want", emoji: "🙋" },
          ],
          sentences: [
            { target: "Quiero una mesa para dos.", english: "I want a table for two." },
            { target: "La cuenta, por favor.", english: "The bill, please.|The check, please." },
            { target: "¿Tienen un menú en inglés?", english: "Do you have a menu in English?" },
          ],
        },
      ],
    },
    {
      id: "es-u3",
      title: "Around town",
      description: "Get around, ask for directions and talk about your family.",
      color: "blue",
      lessons: [
        {
          id: "es-u3-l1",
          title: "Places",
          words: [
            { target: "la casa", english: "the house|the home", emoji: "🏠" },
            { target: "la escuela", english: "the school", emoji: "🏫" },
            { target: "el parque", english: "the park", emoji: "🌳" },
            { target: "la playa", english: "the beach", emoji: "🏖️" },
            { target: "el hotel", english: "the hotel", emoji: "🏨" },
          ],
          sentences: [
            { target: "¿Dónde está el hotel?", english: "Where is the hotel?|Where's the hotel?" },
            { target: "Voy a la playa.", english: "I am going to the beach.|I'm going to the beach.|I go to the beach." },
            { target: "La escuela está cerca.", english: "The school is near.|The school is close.|The school is nearby." },
          ],
        },
        {
          id: "es-u3-l2",
          title: "Getting around",
          words: [
            { target: "el tren", english: "the train", emoji: "🚆" },
            { target: "el autobús", english: "the bus", emoji: "🚌" },
            { target: "el coche", english: "the car", emoji: "🚗" },
            { target: "a la derecha", english: "to the right|on the right", emoji: "👉" },
            { target: "a la izquierda", english: "to the left|on the left", emoji: "👈" },
          ],
          sentences: [
            { target: "El tren sale a las tres.", english: "The train leaves at three.|The train leaves at three o'clock." },
            { target: "El hotel está a la derecha.", english: "The hotel is on the right.|The hotel is to the right." },
            { target: "Tomamos el autobús.", english: "We take the bus.|We are taking the bus." },
          ],
        },
        {
          id: "es-u3-l3",
          title: "Family",
          words: [
            { target: "la madre", english: "the mother|the mom", emoji: "👩‍👧" },
            { target: "el padre", english: "the father|the dad", emoji: "👨‍👦" },
            { target: "el hermano", english: "the brother", emoji: "🧑" },
            { target: "la hermana", english: "the sister", emoji: "👱‍♀️" },
            { target: "el perro", english: "the dog", emoji: "🐶" },
          ],
          sentences: [
            { target: "Mi madre es doctora.", english: "My mother is a doctor.|My mom is a doctor." },
            { target: "Mi hermano tiene un perro.", english: "My brother has a dog." },
            { target: "Mi padre trabaja mucho.", english: "My father works a lot.|My dad works a lot." },
          ],
        },
        {
          id: "es-u3-l4",
          title: "Days",
          words: [
            { target: "hoy", english: "today", emoji: "📅" },
            { target: "mañana", english: "tomorrow", emoji: "🌅" },
            { target: "ayer", english: "yesterday", emoji: "⏪" },
            { target: "la semana", english: "the week", emoji: "🗓️" },
          ],
          sentences: [
            { target: "Hoy es lunes.", english: "Today is Monday.|Today is monday." },
            { target: "Mañana vamos al parque.", english: "Tomorrow we are going to the park.|Tomorrow we go to the park." },
            { target: "Estudio español cada semana.", english: "I study Spanish every week." },
          ],
        },
      ],
    },
  ],
}
