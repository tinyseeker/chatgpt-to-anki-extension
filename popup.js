let flashcards = [];
let ankiConnectAvailable = false;

const extractBtn = document.getElementById('extractBtn');
const extractMode = document.getElementById('extractMode');
const exportBtn = document.getElementById('exportBtn');
const csvBtn = document.getElementById('csvBtn');
const statusDiv = document.getElementById('status');
const flashcardsContainer = document.getElementById('flashcards');
const exportOptions = document.getElementById('exportOptions');
const deckSelect = document.getElementById('deckSelect');
const tagsInput = document.getElementById('tagsInput');

// Show status message
function showStatus(message, type = 'info') {
  statusDiv.textContent = message;
  statusDiv.className = `status show ${type}`;
  setTimeout(() => {
    statusDiv.classList.remove('show');
  }, 3000);
}

// Check AnkiConnect availability and load decks
async function checkAnkiConnect() {
  try {
    ankiConnectAvailable = await ankiConnect.checkAvailable();

    if (ankiConnectAvailable) {
      const decks = await ankiConnect.getDeckNames();
      populateDeckSelect(decks);
    }
  } catch (error) {
    console.error('AnkiConnect check failed:', error);
    ankiConnectAvailable = false;
  }
}

// Populate deck selection dropdown
function populateDeckSelect(decks) {
  deckSelect.innerHTML = '';

  if (decks.length === 0) {
    deckSelect.innerHTML = '<option value="">No decks found</option>';
    return;
  }

  // Add default deck as first option
  const defaultDeck = decks.includes('Default') ? 'Default' : decks[0];

  decks.forEach(deck => {
    const option = document.createElement('option');
    option.value = deck;
    option.textContent = deck;
    if (deck === defaultDeck) {
      option.selected = true;
    }
    deckSelect.appendChild(option);
  });
}

// Extract conversation from ChatGPT page
extractBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const validSites = ['chat.openai.com', 'chatgpt.com', 'claude.ai'];
    const isValidSite = validSites.some(site => tab.url.includes(site));

    if (!isValidSite) {
      showStatus('Please open a ChatGPT or Claude conversation page', 'error');
      return;
    }

    const mode = extractMode.value;
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'extractConversation',
      mode: mode
    });

    if (response.conversation && response.conversation.length > 0) {
      flashcards = response.conversation.map((card, index) => ({
        ...card,
        id: index,
        selected: true
      }));
      renderFlashcards();
      exportOptions.style.display = 'block';
      exportBtn.disabled = false;
      showStatus(`Extracted ${flashcards.length} flashcards`, 'success');
    } else {
      showStatus('No conversation found on this page', 'error');
    }
  } catch (error) {
    console.error('Error extracting conversation:', error);
    showStatus('Error extracting conversation. Make sure you\'re on a ChatGPT page.', 'error');
  }
});

// Render flashcards
function renderFlashcards() {
  if (flashcards.length === 0) {
    flashcardsContainer.innerHTML = `
      <div class="empty-state">
        <p>No flashcards yet</p>
        <p>Click "Extract Conversation" to get started</p>
      </div>
    `;
    return;
  }

  flashcardsContainer.innerHTML = flashcards.map(card => {
    const isEditing = card.isEditing || false;
    const cardType = card.isHeadingCard ? 'heading-card' : 'main-card';

    if (isEditing) {
      return `
        <div class="flashcard editing" data-id="${card.id}">
          <div class="flashcard-header">
            <span class="flashcard-number">Card ${card.id + 1} ${card.isHeadingCard ? '(Heading)' : ''}</span>
            <div class="edit-actions">
              <button class="save-btn" data-id="${card.id}">Save</button>
              <button class="cancel-btn" data-id="${card.id}">Cancel</button>
            </div>
          </div>
          <div class="flashcard-content">
            <div class="question">
              <div class="question-label">Question:</div>
              <textarea class="question-edit" data-id="${card.id}">${escapeHtml(card.question)}</textarea>
            </div>
            <div class="answer">
              <div class="answer-label">Answer:</div>
              <textarea class="answer-edit" data-id="${card.id}">${escapeHtml(card.answer)}</textarea>
            </div>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="flashcard ${cardType}" data-id="${card.id}">
          <div class="flashcard-header">
            <span class="flashcard-number">Card ${card.id + 1} ${card.isHeadingCard ? '(Heading)' : ''}</span>
            <div class="flashcard-actions">
              <button class="edit-btn" data-id="${card.id}">Edit</button>
              <label class="flashcard-toggle">
                <input type="checkbox"
                       data-id="${card.id}"
                       ${card.selected ? 'checked' : ''}>
                <span>Include</span>
              </label>
            </div>
          </div>
          <div class="flashcard-content">
            <div class="question">
              <div class="question-label">Question:</div>
              <div class="question-text">${escapeHtml(truncate(card.question, 200))}</div>
            </div>
            <div class="answer">
              <div class="answer-label">Answer:</div>
              <div class="answer-text">${escapeHtml(truncate(card.answer, 200))}</div>
            </div>
          </div>
        </div>
      `;
    }
  }).join('');

  // Add event listeners to checkboxes
  flashcardsContainer.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const id = parseInt(e.target.dataset.id);
      const card = flashcards.find(c => c.id === id);
      if (card) {
        card.selected = e.target.checked;
      }
    });
  });

  // Add event listeners for edit buttons
  flashcardsContainer.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      enterEditMode(id);
    });
  });

  // Add event listeners for save buttons
  flashcardsContainer.querySelectorAll('.save-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      saveEdit(id);
    });
  });

  // Add event listeners for cancel buttons
  flashcardsContainer.querySelectorAll('.cancel-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      cancelEdit(id);
    });
  });
}

// Enter edit mode for a flashcard
function enterEditMode(id) {
  const card = flashcards.find(c => c.id === id);
  if (card) {
    card.isEditing = true;
    card.originalQuestion = card.question;
    card.originalAnswer = card.answer;
    renderFlashcards();
  }
}

// Save edited flashcard
function saveEdit(id) {
  const card = flashcards.find(c => c.id === id);
  if (card) {
    const questionTextarea = document.querySelector(`.question-edit[data-id="${id}"]`);
    const answerTextarea = document.querySelector(`.answer-edit[data-id="${id}"]`);

    if (questionTextarea && answerTextarea) {
      card.question = questionTextarea.value.trim();
      card.answer = answerTextarea.value.trim();
      card.isEditing = false;
      delete card.originalQuestion;
      delete card.originalAnswer;
      renderFlashcards();
      showStatus('Flashcard updated', 'success');
    }
  }
}

// Cancel editing
function cancelEdit(id) {
  const card = flashcards.find(c => c.id === id);
  if (card) {
    if (card.originalQuestion !== undefined) {
      card.question = card.originalQuestion;
    }
    if (card.originalAnswer !== undefined) {
      card.answer = card.originalAnswer;
    }
    card.isEditing = false;
    delete card.originalQuestion;
    delete card.originalAnswer;
    renderFlashcards();
  }
}

// Export to Anki via AnkiConnect
exportBtn.addEventListener('click', async () => {
  const selectedCards = flashcards.filter(card => card.selected);

  if (selectedCards.length === 0) {
    showStatus('No flashcards selected', 'error');
    return;
  }

  const selectedDeck = deckSelect.value;
  if (!selectedDeck) {
    showStatus('Please select a deck', 'error');
    return;
  }

  // Parse tags from input
  const tagsValue = tagsInput.value.trim();
  const tags = tagsValue ? tagsValue.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

  try {
    exportBtn.disabled = true;
    exportBtn.textContent = 'Exporting...';

    // Add notes to Anki
    const results = await ankiConnect.addNotes(selectedDeck, selectedCards, tags);

    // Check for failures (null means the note was a duplicate or failed)
    const successCount = results.filter(id => id !== null).length;
    const duplicateCount = results.filter(id => id === null).length;

    if (successCount > 0) {
      let message = `Added ${successCount} flashcard${successCount > 1 ? 's' : ''} to ${selectedDeck}`;
      if (duplicateCount > 0) {
        message += ` (${duplicateCount} duplicate${duplicateCount > 1 ? 's' : ''} skipped)`;
      }
      showStatus(message, 'success');
    } else {
      showStatus('All flashcards were duplicates', 'info');
    }
  } catch (error) {
    console.error('Error exporting to Anki:', error);
    showStatus(`Error: ${error.message}. Try CSV export instead.`, 'error');
  } finally {
    exportBtn.disabled = false;
    exportBtn.textContent = 'Export to Anki';
  }
});

// Export to CSV format (fallback option)
csvBtn.addEventListener('click', () => {
  const selectedCards = flashcards.filter(card => card.selected);

  if (selectedCards.length === 0) {
    showStatus('No flashcards selected', 'error');
    return;
  }

  // Create CSV content (Anki format: front,back)
  let csvContent = '';
  selectedCards.forEach(card => {
    const front = escapeCSV(card.question);
    const back = escapeCSV(card.answer);
    csvContent += `"${front}","${back}"\n`;
  });

  // Download CSV file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `anki-flashcards-${Date.now()}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showStatus(`Downloaded ${selectedCards.length} flashcards as CSV`, 'success');
});

// Utility functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeCSV(text) {
  return text.replace(/"/g, '""');
}

function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// Initialize
renderFlashcards();
checkAnkiConnect();
