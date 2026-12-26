# Karim.ai

A web app for learning AI tools through short courses, practice and a personal coach.

**[Open the live app](https://karim-ai-89c37.web.app)** (no account needed: choose "Explore the demo workspace")

![The Karim.ai sign-in page](docs/sign-in.png)

## Features

- **Courses:** five courses of four lessons each, on Cursor AI, ChatGPT, Midjourney, Claude AI and Perplexity. Finishing a lesson unlocks the next one.
- **Progress:** XP, levels, day streaks, a weekly goal, an activity calendar and badges.
- **AI assistant:** a coach that knows your progress. It uses a local [Ollama](https://ollama.com) model during development and prepared answers everywhere else.
- **AI tools:** a searchable list of tools you can save to your own stack.
- **Notes:** write notes, link them to a course, or save an assistant answer as a note.
- **Accounts:** sign up with email and your progress is saved online. The demo saves only in your browser.

## Built with

| Part | Technology |
| --- | --- |
| Interface | React 19, React Router, plain CSS |
| Build tool | Vite |
| Login and database | Firebase Authentication, Cloud Firestore |
| Hosting | Firebase Hosting |
| Local AI | Ollama |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/kagheem/karim-ai.git
cd karim-ai
npm install
npm run dev
```

Then open http://localhost:5173.

### Turn on the live assistant (optional)

Install Ollama and download a model:

```bash
ollama pull qwen3.5:4b
```

Keep Ollama running and open the Assistant page. The app finds an installed model by itself, and the first start can take a minute or two.

To choose the model or address yourself, create a `.env.local` file:

```bash
VITE_OLLAMA_MODEL=qwen3.5:4b
VITE_OLLAMA_URL=http://localhost:11434
```

### Use your own Firebase project

The app is connected to the project behind the live site. For your own copy:

1. Create a Firebase project, then turn on email/password sign-in and Firestore.
2. Put your project's settings in `src/firebase.js` and its ID in `.firebaserc`.
3. Publish the rules in `firestore.rules`, so each person can only read and change their own data.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build` | Builds the final version into `dist` |
| `npm run preview` | Shows the built version locally |
| `npm run lint` | Checks the code for common mistakes |

To publish a new version, build it and then deploy it:

```bash
npm run build
npx firebase-tools deploy --only hosting
```

## Project structure

```text
src/
  pages/        One file per page
  components/   Shared parts, such as the layout and logo
  store.jsx     App data, progress and saving
  ai.js         Connection to Ollama
  data.js       Courses and tools
  firebase.js   Firebase connection
firestore.rules Database access rules
firebase.json   Hosting settings
```

## Author

Made by [Karim Ait Ali](https://github.com/kagheem).
