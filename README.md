# ChatGPT to Anki Flashcards

A powerful Chrome browser extension that converts ChatGPT and Claude.ai conversations into Anki flashcards with one click.

## ✨ Features

### Core Functionality
- 🤖 **Multi-Platform Support**: Works with ChatGPT and Claude.ai
- 📝 **Smart Extraction**: Automatically extracts Q&A pairs from conversations
- 🎯 **Heading Detection**: Creates separate flashcards from response headings
- ✏️ **Inline Editing**: Edit flashcards before exporting
- 🎨 **Visual Distinction**: Different colors for main cards vs heading cards

### Export Options
- ⚡ **Direct to Anki**: One-click export via AnkiConnect
- 💾 **CSV Fallback**: Download CSV for manual import
- 🏷️ **Deck Selection**: Choose which Anki deck to export to
- 🔖 **Tagging**: Add custom tags to organize flashcards
- 🔄 **Duplicate Detection**: Automatically skips duplicate cards

### Extraction Modes
- **Full Conversation**: Extract all Q&A pairs from the entire chat
- **Last Q&A Only**: Extract just the most recent exchange

## 📋 Prerequisites

### For Direct Anki Export
1. **Anki Desktop** - [Download here](https://apps.ankiweb.net/)
2. **AnkiConnect Plugin** - Required for direct export
   - Open Anki
   - Go to Tools → Add-ons → Get Add-ons
   - Enter code: `2055492159`
   - Restart Anki

### For CSV Export
- No additional software needed
- Import the CSV file into Anki manually

## 🚀 Installation

### From Chrome Web Store (Recommended)
1. Visit the [Chrome Web Store listing](#) (link coming soon)
2. Click "Add to Chrome"
3. Click "Add Extension" to confirm

### Manual Installation (Development)
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chatgpt-to-anki-extension` folder

## 📖 How to Use

### Basic Workflow

1. **Navigate** to a ChatGPT or Claude.ai conversation
2. **Click** the extension icon in your browser toolbar
3. **Choose** extraction mode (Full or Last Q&A)
4. **Click** "Extract" to analyze the conversation
5. **Review** the flashcards (uncheck any you don't want)
6. **Edit** flashcards if needed (click Edit button)
7. **Select** your Anki deck (if using direct export)
8. **Add** tags (optional)
9. **Export** to Anki or download as CSV

### Using Direct Anki Export

**Setup (One-time):**
1. Make sure Anki Desktop is running
2. AnkiConnect plugin is installed
3. Open the extension - it should detect your decks automatically

**Exporting:**
1. Extract flashcards from conversation
2. Select your desired deck from dropdown
3. Add tags if desired (comma-separated)
4. Click "Export to Anki"
5. Check Anki - your cards are there! ✨

### Using CSV Export

1. Extract flashcards from conversation
2. Click "Download CSV"
3. Open Anki
4. Go to File → Import
5. Select the downloaded CSV file
6. Set field separator to "Comma"
7. Map fields: Field 1 → Front, Field 2 → Back
8. Click "Import"

## 🎨 Understanding Card Types

### Main Cards (Green Border)
- Created from user questions + full assistant responses
- Contains the complete answer with context

### Heading Cards (Purple Border)
- Created from headings in assistant responses
- Each heading becomes a separate flashcard
- Great for breaking down complex topics

**Example:**
```
User: "Explain React hooks"
Assistant:
  Here's an overview:

  # useState
  useState allows you to...

  # useEffect
  useEffect handles side effects...
```

**Creates 3 cards:**
1. Main: "Explain React hooks" → [full response]
2. Heading: "useState" → "useState allows you to..."
3. Heading: "useEffect" → "useEffect handles side effects..."

## 🔧 Troubleshooting

### "No conversation found on this page"
- Make sure you're on chat.openai.com, chatgpt.com, or claude.ai
- Refresh the page and try again
- Check that the conversation has loaded completely

### "Loading decks..." never changes
- AnkiConnect is not running or not installed
- **Solution**:
  1. Install AnkiConnect add-on in Anki (code: 2055492159)
  2. Make sure Anki Desktop is open
  3. Restart the browser
  4. Try again

### Direct export not working
- Use CSV export as fallback
- Check Anki is running
- Verify AnkiConnect is installed: Anki → Tools → Add-ons
- Check firewall isn't blocking localhost:8765

### Extraction missing some content
- Claude extraction may occasionally miss sidebar headings - this is being improved
- Try the "Last Q&A Only" mode for most recent exchange
- Report issues on GitHub with screenshots

### Cards not appearing in Anki
- They might be duplicates (check the status message)
- Look in the correct deck
- Try syncing Anki

## 🛡️ Privacy & Security

**Your data is completely private:**
- ✅ All processing happens locally in your browser
- ✅ No data is sent to external servers
- ✅ AnkiConnect connection is localhost only (your computer)
- ✅ No tracking, analytics, or data collection
- ✅ Open source code - audit it yourself

See [PRIVACY.md](PRIVACY.md) for full privacy policy.

## 📄 File Structure

```
chatgpt-to-anki-extension/
├── manifest.json          # Extension configuration
├── content.js            # Conversation extraction logic
├── popup.html            # Extension popup interface
├── popup.js              # UI logic and export functionality
├── popup.css             # Styling
├── ankiconnect.js        # AnkiConnect API wrapper
├── icons/                # Extension icons
├── LICENSE               # MIT License
├── PRIVACY.md            # Privacy Policy
├── TERMS.md              # Terms of Service
└── README.md             # This file
```

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚖️ Legal

- See [TERMS.md](TERMS.md) for Terms of Service
- See [PRIVACY.md](PRIVACY.md) for Privacy Policy

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/chatgpt-to-anki-extension/issues)
- **Questions**: Open a discussion on GitHub

## 🗺️ Roadmap

- [ ] Support for Google Gemini
- [ ] Image extraction from conversations
- [ ] Code syntax highlighting in flashcards
- [ ] Custom flashcard templates
- [ ] Bulk export history

## ⚠️ Disclaimer

This extension is not affiliated with, endorsed by, or sponsored by:
- OpenAI (ChatGPT)
- Anthropic (Claude)
- Anki or AnkiWeb

Use of this extension is subject to the terms of service of ChatGPT, Claude, and Anki.

## 🙏 Acknowledgments

- Built with ❤️ for learners everywhere
- Thanks to the Anki and AnkiConnect teams
- Inspired by the need for better study tools

---

**Made with Claude Code** 🤖
