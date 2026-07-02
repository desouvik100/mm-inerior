'use strict';

/**
 * BotEngine — Production Quality
 * Premium conversational flow for MM Interior WhatsApp Assistant.
 *
 * Conversation stages:
 *   GREETING_SENT → SERVICE_SELECTED → BUDGET_ASKED → GALLERY_SENT → CLOSING → COMPLETED
 *   HUMAN_CONTROLLED (bot is silent)
 */

const conversationStateManager = require('./conversationStateManager.js');
const { isGreeting, isResetTrigger } = require('./greetingDetector.js');
const { buildMenu, matchService } = require('./serviceMenuBuilder.js');
const { captureBudget, BUDGET_PROMPT, BUDGET_RETRY_PROMPT } = require('./budgetCapture.js');
const { fetchProjects, formatCaption, buildClosingMenu, matchClosingAction } = require('./projectGallery.js');
const metaSenderService = require('./metaSenderService.js');
const handoverService = require('./handoverService.js');
const notificationService = require('../../notifications/services/notificationService.js');
const siteVisitService = require('../../siteVisits/services/siteVisitService.js');
const WhatsAppLead = require('../../leads/models/WhatsAppLead.js');

// ─── Service descriptions for premium budget prompt ───────────────────────────

const SERVICE_DESCRIPTIONS = {
  'false-ceiling': 'False ceilings can transform the appearance of any room while improving acoustics, lighting, and aesthetics.',
  'modular-kitchen': 'A well-designed modular kitchen combines functionality with elegance, making cooking a pleasure.',
  'wardrobe-design': 'Custom wardrobes maximise your storage space while adding a touch of luxury to your bedroom.',
  'pvc-panel': 'PVC wall panels offer a modern, low-maintenance alternative to traditional wall finishes.',
  'wallpaper': 'The right wallpaper can completely transform a room\'s character and atmosphere.',
  'tv-unit': 'A thoughtfully designed TV unit becomes the centrepiece of your living room.',
  'bedroom': 'Your bedroom is your sanctuary. We design spaces that promote rest and reflect your personality.',
  'living-room': 'Your living room is where life happens. We create spaces that are beautiful and functional.',
  'office': 'A well-designed office boosts productivity and makes a strong impression on clients.',
  'commercial': 'Commercial spaces that balance aesthetics with functionality to enhance your brand.',
};

function getServiceDescription(slug) {
  // Try exact match, then partial match
  if (SERVICE_DESCRIPTIONS[slug]) return SERVICE_DESCRIPTIONS[slug];
  for (const [key, desc] of Object.entries(SERVICE_DESCRIPTIONS)) {
    if (slug.includes(key) || key.includes(slug)) return desc;
  }
  return 'Let us help you create a beautiful space that perfectly suits your vision and requirements.';
}

// ─── Message Validator ────────────────────────────────────────────────────────

// Unicode emoji regex — matches any character with the Emoji_Presentation property
// as well as variation selectors, zero-width joiners, and skin-tone modifiers.
const EMOJI_REGEX = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu;

// Generic filler phrases that must not appear in customer-facing messages.
const FILLER_PHRASES = ['Certainly!', 'Of course!', 'Sure thing!', 'Absolutely!'];

/**
 * Validates a customer-facing message against Premium_Message standards.
 *
 * Rules:
 *   1. No paragraph (block of consecutive non-empty lines) may be longer than 2 lines.
 *   2. Total emoji count must not exceed 3.
 *   3. Message must not contain any generic filler phrase.
 *
 * @param {string} text
 * @returns {{ valid: boolean, violations: string[] }}
 */
function validateMessage(text) {
  const violations = [];

  if (typeof text !== 'string') {
    violations.push('Message must be a string.');
    return { valid: false, violations };
  }

  // ── Rule 1: paragraph length ─────────────────────────────────────────────
  // Split on any sequence of blank lines to get paragraphs, then count
  // how many non-empty lines each paragraph contains.
  const lines = text.split('\n');
  let currentParagraphLength = 0;

  for (const line of lines) {
    if (line.trim() === '') {
      // Blank line ends the current paragraph
      currentParagraphLength = 0;
    } else {
      currentParagraphLength += 1;
      if (currentParagraphLength > 2) {
        violations.push('Paragraph exceeds 2 lines.');
        break; // One violation per rule is sufficient
      }
    }
  }

  // ── Rule 2: emoji count ───────────────────────────────────────────────────
  const emojis = text.match(EMOJI_REGEX) || [];
  if (emojis.length > 3) {
    violations.push(`Emoji count (${emojis.length}) exceeds the maximum of 3.`);
  }

  // ── Rule 3: filler phrases ────────────────────────────────────────────────
  for (const phrase of FILLER_PHRASES) {
    if (text.includes(phrase)) {
      violations.push(`Message contains generic filler phrase: "${phrase}".`);
    }
  }

  return { valid: violations.length === 0, violations };
}

// ─── Private helpers ──────────────────────────────────────────────────────────

async function handleGreeting(phone, customerName) {
  await conversationStateManager.clearState(phone);

  const { text, menuSnapshot } = await buildMenu();

  // Task 8.1: Validate the welcome message before sending (Req 1.1, 1.2)
  const GREETING_FALLBACK =
    '👋 Welcome to MM Interior!\n\n' +
    'Please reply with a number to select a service and get started.';

  let outboundText = text;
  const validation = validateMessage(text);
  if (!validation.valid) {
    console.warn('[botEngine] handleGreeting: welcome message failed validation:', validation.violations);
    outboundText = GREETING_FALLBACK;
  }

  await metaSenderService.sendText(phone, outboundText);

  if (menuSnapshot.length > 0) {
    await conversationStateManager.setState(phone, {
      stage: 'GREETING_SENT',
      menuSnapshot,
      selectedServiceSlug: '',
      selectedServiceTitle: '',
      selectedBudgetId: '',
      selectedBudgetLabel: '',
    });
  }
}

async function handleServiceSelection(phone, message, state) {
  const menuSnapshot = state.menuSnapshot || [];
  const selectedItem = matchService(message, menuSnapshot);

  if (selectedItem) {
    const description = getServiceDescription(selectedItem.slug);

    const budgetText =
      `Excellent choice. ✨\n\n` +
      `*${selectedItem.title}* — ${description}\n\n` +
      `Now please choose your approximate project budget:\n\n` +
      BUDGET_PROMPT;

    await metaSenderService.sendText(phone, budgetText);

    await conversationStateManager.setState(phone, {
      stage: 'BUDGET_ASKED',
      selectedServiceSlug: selectedItem.slug,
      selectedServiceTitle: selectedItem.title,
    });

    await WhatsAppLead.findOneAndUpdate(
      { phone },
      { $set: { interestedService: selectedItem.slug } },
      { upsert: true, returnDocument: 'after' }
    );
  } else {
    await metaSenderService.sendText(
      phone,
      "I didn't quite catch that. Please reply with the service number or type the service name.\n\n" +
      'For example, reply *1* for False Ceiling or type *Kitchen*.'
    );
  }
}

async function handleBudgetCapture(phone, message, state) {
  const budgetResult = captureBudget(message);

  if (budgetResult) {
    await conversationStateManager.setState(phone, {
      stage: 'BUDGET_RECEIVED',
      selectedBudgetId: budgetResult.id,
      selectedBudgetLabel: budgetResult.label,
    });

    await WhatsAppLead.findOneAndUpdate(
      { phone },
      { $set: { budget: budgetResult.label } },
      { upsert: true, returnDocument: 'after' }
    );

    await metaSenderService.sendText(
      phone,
      'Perfect. Let me find the most relevant projects for you... 🔍'
    );

    await handleGallery(phone, { ...state, selectedBudgetId: budgetResult.id, selectedBudgetLabel: budgetResult.label });
  } else {
    await metaSenderService.sendText(phone, BUDGET_RETRY_PROMPT);
  }
}

async function handleGallery(phone, state) {
  const projects = await fetchProjects(
    state.selectedServiceSlug,
    state.selectedBudgetLabel || ''
  );

  if (projects && projects.length > 0) {
    for (const project of projects) {
      await metaSenderService.sendImage(
        phone,
        project.thumbnail,
        formatCaption(project)
      );
    }
  } else {
    await metaSenderService.sendText(
      phone,
      'We are currently building our portfolio for this category. Our designer will personally share relevant project images with you shortly.'
    );
  }

  // Send closing menu
  const closingText = buildClosingMenu(state.selectedServiceTitle || '');
  await metaSenderService.sendText(phone, closingText);

  await conversationStateManager.setState(phone, { stage: 'GALLERY_SENT' });
}

async function handleClosingAction(phone, message, state) {
  const action = matchClosingAction(message);

  if (!action) {
    // If they type something else, treat it as a new greeting or free text
    if (isGreeting(message)) {
      await handleGreeting(phone, state.customerName || '');
      return;
    }
    // Re-show closing options — canonical order from Req 4.6 / Design §4
    await metaSenderService.sendText(
      phone,
      "I didn't quite catch that. Please reply with a number:\n\n" +
      '1️⃣  View More Designs\n' +
      '2️⃣  Book a Site Visit\n' +
      '3️⃣  Talk to a Designer\n' +
      '4️⃣  Request a Free Quotation'
    );
    return;
  }

  if (action === 'site_visit') {
    const lead = await WhatsAppLead.findOne({ phone }).lean();
    if (lead) {
      await siteVisitService.upsertSiteVisit({
        phone,
        leadId: lead._id,
        requestedDate: null,
        notes: `Site visit requested via WhatsApp for ${state.selectedServiceTitle || 'interior project'}`,
      });
      // Req 5.4: Only promote status to 'Contacted' in a subsequent interaction
      // (totalConversationCount > 1 means the lead was created in a prior session).
      // On first contact the status must remain 'New'.
      const isSubsequentInteraction = (lead.totalConversationCount || 0) > 1;
      if (isSubsequentInteraction) {
        await WhatsAppLead.findOneAndUpdate(
          { phone },
          { $set: { status: 'Contacted' } },
          { returnDocument: 'after' }
        );
      }
    }
    await metaSenderService.sendText(
      phone,
      '✅ Your site visit request has been received.\n\n' +
      'Our team will contact you shortly to confirm the date and time.\n\n' +
      'Thank you for choosing MM Interior. We look forward to meeting you! 🏡'
    );
    await conversationStateManager.setState(phone, { stage: 'COMPLETED' });
  } else if (action === 'handover') {
    await WhatsAppLead.findOneAndUpdate(
      { phone },
      { $set: { automationStatus: 'Human Controlled' } },
      { upsert: true, returnDocument: 'after' }
    );
    await conversationStateManager.setState(phone, { stage: 'HUMAN_CONTROLLED' });
    await metaSenderService.sendText(
      phone,
      'Thank you! A member of our design team will be with you shortly.\n\n' +
      'Please wait — we will connect you with a designer as soon as possible. 🎨'
    );
  } else if (action === 'quotation') {
    // Req 5.4: Only promote status to 'Quotation Sent' in a subsequent interaction.
    // On first contact the status must remain 'New'.
    const leadForQuotation = await WhatsAppLead.findOne({ phone }).lean();
    const isSubsequentInteractionForQuotation = leadForQuotation
      ? (leadForQuotation.totalConversationCount || 0) > 1
      : false;
    if (isSubsequentInteractionForQuotation) {
      await WhatsAppLead.findOneAndUpdate(
        { phone },
        { $set: { status: 'Quotation Sent' } },
        { upsert: true, returnDocument: 'after' }
      );
    }
    await metaSenderService.sendText(
      phone,
      '📋 Your quotation request has been noted.\n\n' +
      'Our team will prepare a detailed estimate for your *' +
      (state.selectedServiceTitle || 'project') +
      '* and share it with you shortly.\n\n' +
      'Thank you for your interest in MM Interior!'
    );
    await conversationStateManager.setState(phone, { stage: 'COMPLETED' });
  } else if (action === 'more_designs') {
    // Re-fetch and show more projects or restart
    await metaSenderService.sendText(
      phone,
      'We will have our designer share additional portfolio images with you directly.\n\n' +
      'In the meantime, feel free to send *Hi* to explore other services.'
    );
    await conversationStateManager.setState(phone, { stage: 'COMPLETED' });
  }
}

// ─── Main export ──────────────────────────────────────────────────────────────

async function process({ phone, message, customerName }) {
  // ── Per-turn message counter guard (Req 1.7) ─────────────────────────────
  // Track how many messages are sent within this single process() invocation.
  // If the count exceeds 5 we log a warning for observability; the state
  // machine's stage transitions ensure the customer's NEXT message will
  // continue from the correct point — no messages are dropped.
  let turnMessageCount = 0;

  // Capture originals before the try block so finally can always restore them.
  const _origSendText = metaSenderService.sendText.bind(metaSenderService);
  const _origSendImage = metaSenderService.sendImage.bind(metaSenderService);

  metaSenderService.sendText = async (...args) => {
    turnMessageCount += 1;
    if (turnMessageCount > 5) {
      console.warn(`[botEngine] WARNING: ${turnMessageCount} messages sent in single turn for ${phone}`);
    }
    return _origSendText(...args);
  };

  metaSenderService.sendImage = async (...args) => {
    turnMessageCount += 1;
    if (turnMessageCount > 5) {
      console.warn(`[botEngine] WARNING: ${turnMessageCount} messages sent in single turn for ${phone}`);
    }
    return _origSendImage(...args);
  };

  try {
    // Step 1: Load state
    let state = await conversationStateManager.getState(phone);

    // Step 2: Load lead
    const lead = await WhatsAppLead.findOne({ phone }).lean();

    // Step 3: Human Controlled — bot is silent
    if (lead?.automationStatus === 'Human Controlled' || state?.stage === 'HUMAN_CONTROLLED') {
      console.log(`[botEngine] Human controlled — skipping: ${phone}`);
      return;
    }

    // Step 4: Greeting or reset trigger — always start fresh
    if (isGreeting(message) || isResetTrigger(message) || !state || state.stage === 'COMPLETED') {
      await handleGreeting(phone, customerName);
      // Fall through to lead upsert
    }

    // Step 5: Handover trigger phrase
    else if (handoverService.isHandoverTrigger(message)) {
      await WhatsAppLead.findOneAndUpdate(
        { phone },
        { $set: { automationStatus: 'Human Controlled' } },
        { upsert: true, returnDocument: 'after' }
      );
      await conversationStateManager.setState(phone, { stage: 'HUMAN_CONTROLLED' });
      await metaSenderService.sendText(
        phone,
        'Thank you! A team member will be with you shortly. Please wait.'
      );
    }

    // Step 6: Stage routing
    else {
      const stage = state?.stage;

      if (stage === 'GREETING_SENT') {
        await handleServiceSelection(phone, message, state);
      } else if (stage === 'BUDGET_ASKED') {
        await handleBudgetCapture(phone, message, state);
      } else if (stage === 'GALLERY_SENT') {
        await handleClosingAction(phone, message, state);
      } else {
        // Unknown stage — restart
        await handleGreeting(phone, customerName);
      }
    }

    // Step 7: Upsert lead
    const upsertedLead = await WhatsAppLead.findOneAndUpdate(
      { phone },
      {
        $set: {
          customerName,
          latestMessage: message,
          lastInteractionTimestamp: new Date(),
          source: 'WhatsApp',
        },
        $inc: { totalConversationCount: 1 },
        $setOnInsert: { automationStatus: 'Automation Active', status: 'New' },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    // Step 8: Notify on new lead
    if (upsertedLead) {
      try {
        const createdAt = upsertedLead.createdAt ? new Date(upsertedLead.createdAt).getTime() : 0;
        const updatedAt = upsertedLead.updatedAt ? new Date(upsertedLead.updatedAt).getTime() : 1;
        if (Math.abs(updatedAt - createdAt) <= 1000) {
          await notificationService.createForLead(upsertedLead);
        }
      } catch (err) {
        console.error('[botEngine] notification error (non-fatal):', err.message);
      }
    }

  } catch (err) {
    console.error('[botEngine] process error:', err.message || err);
  } finally {
    // Restore original sender methods so the per-turn wrappers don't persist
    // across concurrent invocations sharing the same module singleton.
    metaSenderService.sendText = _origSendText;
    metaSenderService.sendImage = _origSendImage;
  }
}

module.exports = { process, validateMessage };
