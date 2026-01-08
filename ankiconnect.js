// AnkiConnect API wrapper
// Documentation: https://foosoft.net/projects/anki-connect/

const ANKI_CONNECT_URL = 'http://localhost:8765';
const ANKI_CONNECT_VERSION = 6;

class AnkiConnect {
  /**
   * Send a request to AnkiConnect
   */
  async invoke(action, params = {}) {
    const response = await fetch(ANKI_CONNECT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action,
        version: ANKI_CONNECT_VERSION,
        params
      })
    });

    if (!response.ok) {
      throw new Error(`AnkiConnect request failed: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    return data.result;
  }

  /**
   * Check if AnkiConnect is available
   */
  async checkAvailable() {
    try {
      await this.invoke('version');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get list of all deck names
   */
  async getDeckNames() {
    return await this.invoke('deckNames');
  }

  /**
   * Get list of all model (note type) names
   */
  async getModelNames() {
    return await this.invoke('modelNames');
  }

  /**
   * Add a single note to Anki
   */
  async addNote(deckName, front, back, tags = []) {
    const note = {
      deckName,
      modelName: 'Basic',
      fields: {
        Front: front,
        Back: back
      },
      tags,
      options: {
        allowDuplicate: false,
        duplicateScope: 'deck'
      }
    };

    return await this.invoke('addNote', { note });
  }

  /**
   * Add multiple notes to Anki (batch operation)
   */
  async addNotes(deckName, cards, tags = []) {
    const notes = cards.map(card => ({
      deckName,
      modelName: 'Basic',
      fields: {
        Front: this.formatForAnki(card.question),
        Back: this.formatForAnki(card.answer)
      },
      tags,
      options: {
        allowDuplicate: false,
        duplicateScope: 'deck'
      }
    }));

    return await this.invoke('addNotes', { notes });
  }

  /**
   * Format text for Anki (convert newlines to HTML breaks)
   */
  formatForAnki(text) {
    // Convert newlines to <br> tags for proper spacing in Anki
    return text.replace(/\n/g, '<br>');
  }

  /**
   * Create a new deck if it doesn't exist
   */
  async createDeck(deckName) {
    return await this.invoke('createDeck', { deck: deckName });
  }
}

// Export singleton instance
const ankiConnect = new AnkiConnect();
