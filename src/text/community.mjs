// Community projects: what a finished business builds for its town (src/community.mjs has the rules
// and the numbers). PLACEHOLDER TEXT AND PLACEHOLDER PROJECTS: this is a prototype of the idea in
// Lowmarsh. Which projects each proprietor chooses, what they're called and how they look are for the
// editorial and art passes. The letters about them are in src/text/letters.mjs. Format: README.md.

export const CAST = {
  ui: 'The line under a town’s meter that says what its proprietor is building, plainly.',
};

export const TEXT = {
  // The projects, in the order the proprietor takes them on. `name` fits after "is building"; `built`
  // names the finished thing.
  projects: {
    who: 'ui',
    when: 'in the line under the town’s meter',
    clubhouse: { name: 'a clubhouse for the Kite Club', built: 'the Kite Club’s clubhouse' },
    garden: { name: 'a garden on the lee side of the hill', built: 'the hill garden' },
  },

  status: {
    who: 'ui',
    building: { when: 'in the town that’s building: who, what, and how much of the building is paid for', text: (proprietor, project, pct) => `${proprietor} is building ${project}: ${pct}% paid for.` },
    paused: { when: 'added while the player is in that town', text: ' (It waits while you’re working here.)' },
    waiting: { when: 'added when goods are still to come from a neighbour', text: (town, goods) => ` Still to come from ${town}: ${goods}.` },
    selling: { when: 'in the neighbour’s town: an order placed with this business', text: (town, project, goods) => `${town} is buying here for ${project}: ${goods}.` },
    goods: { when: 'one kind of goods in either line: how many are still wanted, or how many have come', text: (q, unit, name) => `${q} ${unit} of ${name}` },
    progress: { when: 'in the neighbour’s line: delivered so far, of the order', text: (got, q, unit, name) => `${got} of ${q} ${unit} of ${name}` },
    built: { when: 'in the town, once something is finished', text: things => `Built here: ${things}.` },
  },
};
