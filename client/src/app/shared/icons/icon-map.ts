/**
 * Single mapping from registry icon names to display glyphs.
 * Category and tool entries in tool-registry.json reference these keys.
 */
const ICONS: Record<string, string> = {
  'clock': '🕐',
  'heart-pulse': '❤️',
  'wallet': '💰',
  'briefcase': '💼',
  'calculator': '🧮',
  'house': '🏠',
  'palette': '🎨',
  'code': '💻',
  'plane': '✈️',
  'file-text': '📄',
  'users': '👥',
  'calendar-days': '📅',
  'droplet': '💧',
  'car': '🚗',
  'mouse-pointer': '🖱️',
  'ruler': '📏',
  'type': '🔤',
};

export function getIcon(name: string): string {
  return ICONS[name] ?? '🔧';
}
