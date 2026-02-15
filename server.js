require('dotenv').config();
const express = require('express');
const path    = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const app    = express();
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Extract Pokémon names from a message ──────────────────────────────────────
function extractPokemonNames(text) {
  const cleaned = text.toLowerCase();

  // Known multi-word names
  const multiWord = [
    'mr. mime', 'mr mime', 'mime jr', 'porygon-z', 'porygon z',
    'ho-oh', 'tapu koko', 'tapu lele', 'tapu bulu', 'tapu fini',
    'type: null', 'jangmo-o', 'hakamo-o', 'kommo-o'
  ];
  const found = [];
  for (const mw of multiWord) {
    if (cleaned.includes(mw)) found.push(mw.replace(/\s+/g, '-'));
  }

  // Single-word common Pokémon names
  const singleNames = [
    'bulbasaur','ivysaur','venusaur','charmander','charmeleon','charizard',
    'squirtle','wartortle','blastoise','caterpie','metapod','butterfree',
    'weedle','kakuna','beedrill','pidgey','pidgeotto','pidgeot','rattata',
    'raticate','spearow','fearow','ekans','arbok','pikachu','raichu',
    'sandshrew','sandslash','nidoran','nidorina','nidoqueen','nidorino',
    'nidoking','clefairy','clefable','vulpix','ninetales','jigglypuff',
    'wigglytuff','zubat','golbat','oddish','gloom','vileplume','paras',
    'parasect','venonat','venomoth','diglett','dugtrio','meowth','persian',
    'psyduck','golduck','mankey','primeape','growlithe','arcanine',
    'poliwag','poliwhirl','poliwrath','abra','kadabra','alakazam',
    'machop','machoke','machamp','bellsprout','weepinbell','victreebel',
    'tentacool','tentacruel','geodude','graveler','golem','ponyta',
    'rapidash','slowpoke','slowbro','magnemite','magneton','farfetchd',
    'doduo','dodrio','seel','dewgong','grimer','muk','shellder','cloyster',
    'gastly','haunter','gengar','onix','drowzee','hypno','krabby','kingler',
    'voltorb','electrode','exeggcute','exeggutor','cubone','marowak',
    'hitmonlee','hitmonchan','lickitung','koffing','weezing','rhyhorn',
    'rhydon','chansey','tangela','kangaskhan','horsea','seadra','goldeen',
    'seaking','staryu','starmie','scyther','jynx','electabuzz','magmar',
    'pinsir','tauros','magikarp','gyarados','lapras','ditto','eevee',
    'vaporeon','jolteon','flareon','porygon','omanyte','omastar','kabuto',
    'kabutops','aerodactyl','snorlax','articuno','zapdos','moltres',
    'dratini','dragonair','dragonite','mewtwo','mew','chikorita','bayleef',
    'meganium','cyndaquil','quilava','typhlosion','totodile','croconaw',
    'feraligatr','sentret','furret','hoothoot','noctowl','ledyba','ledian',
    'spinarak','ariados','crobat','chinchou','lanturn','pichu','cleffa',
    'igglybuff','togepi','togetic','natu','xatu','mareep','flaaffy',
    'ampharos','bellossom','marill','azumarill','sudowoodo','politoed',
    'hoppip','skiploom','jumpluff','aipom','sunkern','sunflora','yanma',
    'wooper','quagsire','espeon','umbreon','murkrow','slowking','misdreavus',
    'unown','wobbuffet','girafarig','pineco','forretress','dunsparce',
    'gligar','steelix','snubbull','granbull','qwilfish','scizor','shuckle',
    'heracross','sneasel','teddiursa','ursaring','slugma','magcargo',
    'swinub','piloswine','corsola','remoraid','octillery','delibird',
    'mantine','skarmory','houndour','houndoom','kingdra','phanpy','donphan',
    'porygon2','stantler','smeargle','tyrogue','hitmontop','smoochum',
    'elekid','magby','miltank','blissey','raikou','entei','suicune',
    'larvitar','pupitar','tyranitar','lugia','ho-oh','celebi',
    'treecko','grovyle','sceptile','torchic','combusken','blaziken',
    'mudkip','marshtomp','swampert','lucario','garchomp','metagross',
    'rayquaza','dialga','palkia','giratina','arceus','reshiram','zekrom',
    'kyurem','xerneas','yveltal','zygarde','lunala','solgaleo',
    'necrozma','zacian','zamazenta','eternatus','calyrex'
  ];

  for (const name of singleNames) {
    if (cleaned.includes(name) && !found.includes(name)) {
      found.push(name);
    }
  }

  return [...new Set(found)];
}

// ── Fetch one Pokémon from PokeAPI ────────────────────────────────────────────
async function fetchPokemon(name) {
  try {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    const [pokeRes, speciesRes] = await Promise.all([
      fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`),
      fetch(`https://pokeapi.co/api/v2/pokemon-species/${slug}`)
    ]);

    if (!pokeRes.ok) return null;
    const data    = await pokeRes.json();
    const species = speciesRes.ok ? await speciesRes.json() : null;

    const flavor = species?.flavor_text_entries
      ?.find(e => e.language.name === 'en')
      ?.flavor_text.replace(/\f|\n/g, ' ') || '';

    const statsObj = {};
    data.stats.forEach(s => { statsObj[s.stat.name] = s.base_stat; });

    return {
      id:         data.id,
      name:       data.name,
      types:      data.types.map(t => t.type.name),
      abilities:  data.abilities.map(a => a.ability.name),
      stats:      statsObj,
      totalStats: data.stats.reduce((s, x) => s + x.base_stat, 0),
      height:     data.height / 10,
      weight:     data.weight / 10,
      sprite:     data.sprites.other?.['official-artwork']?.front_default || data.sprites.front_default,
      flavor
    };
  } catch {
    return null;
  }
}

// ── Format Pokémon data as text for the LLM prompt ───────────────────────────
function formatForPrompt(p) {
  return `
Pokémon: ${p.name} (#${p.id})
Type: ${p.types.join(', ')}
Abilities: ${p.abilities.join(', ')}
Stats: HP=${p.stats.hp}, Attack=${p.stats.attack}, Defense=${p.stats.defense}, Sp.Atk=${p.stats['special-attack']}, Sp.Def=${p.stats['special-defense']}, Speed=${p.stats.speed}
Total Base Stats: ${p.totalStats}
Height: ${p.height}m | Weight: ${p.weight}kg
Pokédex: ${p.flavor}
  `.trim();
}

// ── /api/chat  (streaming SSE) ───────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) return res.status(400).json({ error: 'No message provided' });

  // 1. Extract names & fetch data
  const names   = extractPokemonNames(message);
  const results = await Promise.all(names.map(fetchPokemon));
  const pokemon  = results.filter(Boolean);

  // 2. Build context block
  const contextBlock = pokemon.length
    ? `\n\n[POKÉMON DATA FROM POKÉAPI]\n${pokemon.map(formatForPrompt).join('\n\n')}\n[END DATA]`
    : '';

  // 3. System prompt
  const systemPrompt = `You are Pokédex, a friendly and enthusiastic Pokémon assistant for kids aged 8+.
You answer questions about Pokémon in a fun, simple, and exciting way.
Always use the real data provided in [POKÉMON DATA] blocks — never make up stats.
When comparing Pokémon, refer to their actual base stats to determine the winner.
Keep answers concise (3-6 sentences), use emojis, and be encouraging!
If asked who would win a battle, compare total base stats or relevant stats (attack/speed) and explain why.
If no Pokémon data is provided, politely say you need a Pokémon name to help.`;

  // 4. Build messages array (include chat history for context)
  const messages = [
    ...history.slice(-6),  // last 3 turns of context
    {
      role: 'user',
      content: message + contextBlock
    }
  ];

  // 5. Stream response via SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Send pokemon card data first (so frontend can render cards)
  if (pokemon.length) {
    res.write(`data: ${JSON.stringify({ type: 'pokemon', data: pokemon })}\n\n`);
  }

  try {
    const stream = await client.messages.stream({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system: systemPrompt,
      messages
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta?.text) {
        res.write(`data: ${JSON.stringify({ type: 'text', text: chunk.delta.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

  } catch (err) {
    console.error('Claude API error:', err.message);
    res.write(`data: ${JSON.stringify({ type: 'error', text: 'Sorry, I had trouble thinking just now. Try again!' })}\n\n`);
    res.end();
  }
});

// ── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Pokémon AI Chatbot running at http://localhost:${PORT}\n`);
});
