// Content script that runs on ChatGPT and Claude pages
// Extracts conversation data and sends it to the popup

// Detect which site we're on
function detectSite() {
  const hostname = window.location.hostname;
  if (hostname.includes('claude.ai')) return 'claude';
  if (hostname.includes('chatgpt.com') || hostname.includes('chat.openai.com')) return 'chatgpt';
  return 'unknown';
}

function extractConversation(mode = 'full') {
  const site = detectSite();

  if (site === 'claude') {
    return extractClaudeConversation(mode);
  } else if (site === 'chatgpt') {
    return extractChatGPTConversation(mode);
  }

  return [];
}

// ChatGPT extraction
function extractChatGPTConversation(mode = 'full') {
  const messages = [];

  // ChatGPT uses different selectors - try to find conversation items
  const conversationElements = document.querySelectorAll('[data-message-author-role]');

  let currentQuestion = null;

  // Convert to array for easier manipulation
  const elementsArray = Array.from(conversationElements);

  // If mode is 'last', only process the last Q&A pair
  const elementsToProcess = mode === 'last'
    ? elementsArray.slice(-2)  // Get last 2 elements (user + assistant)
    : elementsArray;

  elementsToProcess.forEach((element) => {
    const role = element.getAttribute('data-message-author-role');
    const textContent = element.querySelector('.markdown')?.innerText ||
                       element.innerText || '';

    if (role === 'user') {
      currentQuestion = textContent.trim();
    } else if (role === 'assistant' && currentQuestion) {
      // Extract headings from the assistant's response
      const headingCards = extractHeadingsFromResponse(element, currentQuestion);

      // Get content before first heading for the main card
      const mainCardAnswer = getContentBeforeFirstHeading(element, textContent.trim());

      // Only add main Q&A pair if there's content before headings OR no headings at all
      if (mainCardAnswer) {
        messages.push({
          question: currentQuestion,
          answer: mainCardAnswer
        });
      }

      // Add heading-based cards
      messages.push(...headingCards);

      currentQuestion = null;
    }
  });

  return messages;
}

// Get content before the first heading (for main card)
function getContentBeforeFirstHeading(element, fullText) {
  const markdownElement = element.querySelector('.markdown');

  if (!markdownElement) {
    // No markdown element, return full text
    return fullText;
  }

  // Find first heading
  const firstHeading = markdownElement.querySelector('h1, h2, h3, h4, h5, h6');

  if (!firstHeading) {
    // No headings found, return full text
    return fullText;
  }

  // Collect content before first heading
  const content = [];
  let currentElement = markdownElement.firstElementChild;

  while (currentElement && currentElement !== firstHeading) {
    const text = currentElement.innerText || currentElement.textContent || '';
    if (text.trim()) {
      content.push(text.trim());
    }
    currentElement = currentElement.nextElementSibling;
  }

  return content.join('\n\n').trim();
}

// Extract headings and their content from assistant's response
function extractHeadingsFromResponse(element, originalQuestion) {
  const cards = [];
  const markdownElement = element.querySelector('.markdown');

  if (!markdownElement) return cards;

  // Find all heading elements (h1, h2, h3)
  const headings = markdownElement.querySelectorAll('h1, h2, h3');

  headings.forEach((heading) => {
    const headingText = heading.textContent.trim();

    if (!headingText) return;

    // Get content after this heading until the next heading
    const content = getContentAfterHeading(heading);

    if (content && content.trim()) {
      cards.push({
        question: headingText,
        answer: content.trim(),
        isHeadingCard: true,
        originalQuestion: originalQuestion
      });
    }
  });

  return cards;
}

// Get text content between a heading and the next heading
function getContentAfterHeading(heading) {
  const content = [];
  let nextElement = heading.nextElementSibling;

  // Collect content until we hit another heading or run out of siblings
  while (nextElement) {
    const tagName = nextElement.tagName.toLowerCase();

    // Stop if we hit another heading
    if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3' ||
        tagName === 'h4' || tagName === 'h5' || tagName === 'h6') {
      break;
    }

    // Add the text content
    const text = nextElement.innerText || nextElement.textContent || '';
    if (text.trim()) {
      content.push(text.trim());
    }

    nextElement = nextElement.nextElementSibling;
  }

  return content.join('\n\n');
}

// Claude.ai extraction - simplified approach
function extractClaudeConversation(mode = 'full') {
  const messages = [];

  // Simple approach: Just get all paragraphs and group them
  // Claude conversation is usually just paragraphs of text alternating between user and Claude

  // Get all <p> tags which usually contain the actual message text
  const allParagraphs = document.querySelectorAll('p');
  const textBlocks = [];

  allParagraphs.forEach(p => {
    const text = p.innerText?.trim() || '';
    if (text.length > 20) { // Meaningful text
      textBlocks.push(text);
    }
  });

  // If we don't have enough paragraphs, try a different approach
  // Look for any element with substantial text
  if (textBlocks.length < 2) {
    const allElements = document.querySelectorAll('*');
    const candidates = [];

    allElements.forEach(el => {
      const text = el.innerText?.trim() || '';
      // Look for elements with good amount of text
      if (text.length >= 50 && text.length < 10000) {
        const childCount = el.querySelectorAll('*').length;
        // Skip if too many children (likely a container)
        if (childCount < 20) {
          candidates.push({
            text: text,
            length: text.length,
            element: el
          });
        }
      }
    });

    // Remove duplicates - keep shortest unique texts
    const uniqueTexts = new Set();
    candidates.sort((a, b) => a.length - b.length); // Sort by length ascending

    candidates.forEach(candidate => {
      let isDuplicate = false;
      uniqueTexts.forEach(existingText => {
        if (existingText.includes(candidate.text) || candidate.text.includes(existingText)) {
          isDuplicate = true;
        }
      });

      if (!isDuplicate) {
        uniqueTexts.add(candidate.text);
        textBlocks.push(candidate.text);
      }
    });
  }

  // Group consecutive text blocks into messages
  // Simple heuristic: longer blocks (200+ chars) are likely full messages
  // Shorter blocks might be parts of the same message
  let groupedMessages = [];
  let currentMessage = '';

  textBlocks.forEach((block, index) => {
    if (block.length > 200 || currentMessage.length > 0) {
      if (currentMessage.length > 0 && block.length > 200) {
        // Start new message
        if (currentMessage.trim().length > 50) {
          groupedMessages.push(currentMessage.trim());
        }
        currentMessage = block;
      } else {
        // Add to current message
        currentMessage += (currentMessage ? '\n\n' : '') + block;
      }
    } else {
      // Short block, might be standalone
      if (block.trim().length > 50) {
        groupedMessages.push(block.trim());
      }
    }
  });

  // Don't forget the last message
  if (currentMessage.trim().length > 50) {
    groupedMessages.push(currentMessage.trim());
  }

  // Filter mode
  const messagesToProcess = mode === 'last'
    ? groupedMessages.slice(-2)
    : groupedMessages;

  // Look for actual heading elements in the conversation only (exclude sidebar)
  const allHeadings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');

  allHeadings.forEach(heading => {
    const headingText = heading.textContent?.trim();
    if (!headingText || headingText.length < 3) return;

    // Skip headings in navigation/sidebar areas
    // Check if heading is inside common sidebar/nav elements
    if (heading.closest('nav') ||
        heading.closest('aside') ||
        heading.closest('[role="navigation"]') ||
        heading.closest('[class*="sidebar"]') ||
        heading.closest('[class*="Sidebar"]')) {
      return;
    }

    // Get content after this heading until the next heading
    const content = getContentAfterHeading(heading);

    if (content && content.trim().length > 20) {
      messages.push({
        question: headingText,
        answer: content.trim(),
        isHeadingCard: true
      });
    }
  });

  // If no headings found, fall back to Q&A pairs
  if (messages.length === 0) {
    for (let i = 0; i < messagesToProcess.length - 1; i += 2) {
      const userMsg = messagesToProcess[i];
      const assistantMsg = messagesToProcess[i + 1];

      if (!assistantMsg) break;

      // Use first line of user message as question
      const questionLines = userMsg.split('\n');
      const question = questionLines[0].trim();

      if (question && assistantMsg.trim()) {
        messages.push({
          question: question,
          answer: assistantMsg.trim()
        });
      }
    }
  }

  return messages;
}

// Helper: Extract headings from plain text (for Claude)
function extractHeadingsFromText(text, originalQuestion) {
  const cards = [];
  const lines = text.split('\n');

  let currentHeading = null;
  let currentContent = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Detect markdown headings (# Heading, ## Heading, ### Heading)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);

    if (headingMatch) {
      // Save previous heading's content
      if (currentHeading && currentContent.length > 0) {
        cards.push({
          question: currentHeading,
          answer: currentContent.join('\n').trim(),
          isHeadingCard: true,
          originalQuestion: originalQuestion
        });
      }

      // Start new heading
      currentHeading = headingMatch[2].trim();
      currentContent = [];
    } else if (currentHeading && trimmed) {
      // Add content to current heading
      currentContent.push(trimmed);
    }
  });

  // Don't forget the last heading
  if (currentHeading && currentContent.length > 0) {
    cards.push({
      question: currentHeading,
      answer: currentContent.join('\n').trim(),
      isHeadingCard: true,
      originalQuestion: originalQuestion
    });
  }

  return cards;
}

// Helper: Get content before first heading from text (for Claude)
function getContentBeforeFirstHeadingFromText(text) {
  const lines = text.split('\n');
  const content = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Stop at first heading
    if (trimmed.match(/^#{1,6}\s+/)) {
      break;
    }

    if (trimmed) {
      content.push(trimmed);
    }
  }

  const result = content.join('\n').trim();
  return result || text.trim(); // Return full text if no headings found
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractConversation') {
    const mode = request.mode || 'full';
    const conversation = extractConversation(mode);
    sendResponse({ conversation });
  }
  return true;
});
