# UniAdda 🎓

**UniAdda** is a safe, campus-only marketplace designed specifically for university students. It allows students to buy, sell, rent, and exchange items within the campus, as well as view announcements and post requests.

## ✨ Features

*   **Marketplace:** Buy & Sell books, electronics, furniture, and more.
*   **Rentals:** Rent items like calculators or lab coats for short durations.
*   **Barter/Exchange:** Swap items (e.g., books for books) with other students.
*   **Campus Board:** Check 'Lost & Found' announcements or find roommates.
*   **Student Requests:** Post specific requirements (e.g., "Need a Geometry Box").
*   **Verified Profiles:** Campus-specific email validation.
*   **AI Integration:**
    *   **Price Suggestion:** AI analyzes item details to suggest a fair selling price.
    *   **Voice Search:** Search for items using natural voice commands.

## 🛠️ Tech Stack

*   **Frontend:** React (v19), TypeScript
*   **Styling:** Tailwind CSS
*   **AI:** Google Gemini API (`@google/genai`)
*   **Icons:** Lucide React
*   **Build/Runtime:** ES Modules (via `esm.sh`)

## 🚀 Getting Started

### Prerequisites

*   A modern web browser (Chrome, Edge, Firefox).
*   A local web server (optional but recommended, e.g., Live Server extension for VS Code or `npx serve`).

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/uniadda.git
    cd uniadda
    ```

2.  **Run the app:**
    Since this project uses ES Modules directly via `importmap` in `index.html`, you don't necessarily need `npm install`.
    
    Simply serve the files using a local server. If you have Node.js installed:
    ```bash
    npx serve .
    ```
    Then open `http://localhost:3000`.

### 🔑 Environment Variables

To use the AI features (Price Suggestion & Voice Search), you need a Google Gemini API Key.

1.  Get your key from [Google AI Studio](https://aistudio.google.com/).
2.  Note: The current setup expects `process.env.API_KEY`. For local browser testing without a bundler, you may need to manually replace `process.env.API_KEY` in `services/geminiService.ts` with your actual key (do not commit your key to GitHub!).

## 🤝 Contributing

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request
