const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY environment variable is required');
  }
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

function imageToBase64(filepath) {
  const data = fs.readFileSync(filepath);
  return data.toString('base64');
}

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const types = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
  };
  return types[ext] || 'image/jpeg';
}

async function generateOutfit({ closetItems, occasion, uploadsDir }) {
  const client = getClient();

  const imageContent = closetItems.map((item) => {
    const filepath = path.join(uploadsDir, 'closet', item.filename);
    const base64 = imageToBase64(filepath);
    const mediaType = getMimeType(item.filename);
    return [
      {
        type: 'image',
        source: { type: 'base64', media_type: mediaType, data: base64 },
      },
      {
        type: 'text',
        text: `Item ID: ${item.id} | Label: ${item.label || 'unlabeled'} | Type: ${item.item_type} | Color: ${item.color} | Season: ${item.season}`,
      },
    ];
  }).flat();

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [
      {
        role: 'user',
        content: [
          ...imageContent,
          {
            type: 'text',
            text: `You are a fashion stylist AI. The user wants an outfit for: "${occasion}".

Above are images of all the clothing items in their closet, each labeled with an ID and metadata.

Please respond in EXACTLY this JSON format (no markdown, no code fences):
{
  "selected_item_ids": ["id1", "id2", ...],
  "reasoning": "Explain why these items work together for the occasion...",
  "missing": "Suggest what clothing items would improve the wardrobe for this occasion...",
  "rating": "Rate the outfit 1-10 with a brief explanation of color coordination, formality match, etc."
}

Pick the best combination of items from the closet for the occasion. Only use item IDs from the list above. Select a complete outfit (typically a top, bottom, and shoes at minimum if available).`,
          },
        ],
      },
    ],
  });

  const text = message.content[0].text;
  try {
    return JSON.parse(text);
  } catch {
    // Try to extract JSON from the response
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    return {
      selected_item_ids: [],
      reasoning: text,
      missing: '',
      rating: 'Could not parse rating',
    };
  }
}

module.exports = { generateOutfit };
