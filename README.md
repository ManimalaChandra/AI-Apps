# 🤖 Pokémon AI Chatbot

An AI-powered Pokémon chatbot for kids built with **Claude AI** + **PokéAPI**.
Ask anything about Pokémon — compare them, find out who wins battles, explore stats and more!

![Pokémon AI Chatbot](https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png)

---

## ✨ Features

- 💬 **Natural language chat** — ask questions in plain English
- 🆚 **Battle comparisons** — "Who would win, Pikachu vs Charizard?"
- 📊 **Full stats** — animated stat bars for every Pokémon
- 🖼️ **Official artwork** — high quality images from PokéAPI
- 🏷️ **Type badges** — color-coded type display
- ⚡ **Abilities & Pokédex descriptions** — real data, no guessing
- 🔄 **Conversation memory** — remembers the last few messages for context
- 📡 **Streaming responses** — answers appear word by word like real chat

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML + CSS + Vanilla JavaScript |
| Backend | Node.js + Express |
| AI | [Claude Haiku](https://www.anthropic.com) (Anthropic API) |
| Pokémon Data | [PokéAPI](https://pokeapi.co) (free, no key needed) |
| Streaming | Server-Sent Events (SSE) |

---

## 📁 Project Structure

```
Project3/
├── public/
│   └── index.html      # Chat UI (frontend)
├── server.js           # Express backend + Claude API + PokéAPI
├── package.json        # Dependencies
├── .env                # API keys (not committed to git)
├── .gitignore          # Excludes .env and node_modules
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- An [Anthropic API key](https://console.anthropic.com) with credits

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd Project3
```

**2. Install dependencies**
```bash
npm install
```

**3. Create your `.env` file**
```bash
cp .env.example .env
```
Then open `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your_api_key_here
PORT=3000
```

**4. Start the server**
```bash
node server.js
```

**5. Open in browser**
```
http://localhost:3000
```

---

## 💡 Example Questions

| Question | What it does |
|---|---|
| `Tell me about Pikachu` | Shows full stats, abilities, Pokédex entry |
| `Who would win, Charizard vs Mewtwo?` | Compares stats and explains the winner |
| `Compare Bulbasaur and Squirtle` | Side-by-side comparison with AI analysis |
| `What makes Gengar special?` | AI explains abilities, typing, strengths |
| `Show me Dragonite` | Full Pokémon card with artwork and stats |

---

## 🔒 Security Notes

- Your `.env` file is listed in `.gitignore` — it will **never** be committed to GitHub
- Never share your API key publicly
- Rotate your API key at [console.anthropic.com](https://console.anthropic.com) if exposed

---

## 📦 Environment Variables

Create a `.env` file in the root folder:

```
ANTHROPIC_API_KEY=your_anthropic_api_key
PORT=3000
```

---

## 🧩 How It Works

1. User types a question in the chat UI
2. Frontend sends the message to the Express backend (`POST /api/chat`)
3. Backend extracts Pokémon names from the message using regex
4. Backend fetches real data from **PokéAPI** (stats, types, abilities, sprites)
5. The real data is injected into the prompt sent to **Claude AI**
6. Claude generates a fun, kid-friendly answer using the actual stats
7. The response streams back to the browser word-by-word via SSE
8. The frontend renders the AI reply alongside Pokémon cards

---

## 📜 License

MIT — free to use and modify.

---

> Built with ❤️ using [Claude AI](https://www.anthropic.com) and [PokéAPI](https://pokeapi.co)
