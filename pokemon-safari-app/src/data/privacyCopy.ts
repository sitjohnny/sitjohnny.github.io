/** Privacy and usage-data copy. Plain words, no vendor names in the UI. */
export const privacyCopy = {
  heading: 'Privacy',
  share: 'Share usage data',
  settingsNote:
    'Counts only: visits, encounters, and right or wrong answers. Never what you type, and never a name or location. Turning this off deletes the random ID on this device.',
  more: 'What we count',
  intro:
    'The Safari keeps one random ID on this device so it can tell visits apart. It has no name, no email, and no location, and it is never shared with other sites.',
  countedHeading: 'What we count',
  counted: [
    'When the Safari opens and closes, and how long a visit lasts.',
    'Whether the Pokémon list finished loading, failed, or loaded in a limited mode.',
    'Encounters started, questions answered by subject and level, and whether the answer was right.',
    'Pokémon caught and fled.',
  ],
  neverHeading: 'What we never send',
  never: [
    'Anything you or your child types, including question prompts and answers.',
    'Screen recordings, clicks, or scrolling.',
    'Advertising IDs, and nothing is used to track you on other sites.',
  ],
  offHeading: 'How to turn it off',
  off: 'Settings → Share usage data. Turning it off deletes the random ID on this device, and nothing is sent after that.',
  back: 'Back to Settings',
} as const
