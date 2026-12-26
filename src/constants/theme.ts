export interface Theme {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  border: string;
  card: string;
  isDark: boolean;
  botanical?: boolean; // uses the muted garden accent colours
}

export interface ThemeDefinition {
  id: string;
  name: string;
  colors: Theme;
}

export const THEMES: ThemeDefinition[] = [
  { id: 'botanical-day', name: 'Botanical Day', colors: { background: '#F5F0E5', surface: '#E9DFC9', text: '#344B3C', textSecondary: '#665D48', primary: '#526B50', border: '#DDD2BA', card: '#FAF6EC', isDark: false, botanical: true } },
  { id: 'midnight-forest', name: 'Midnight Forest', colors: { background: '#1C271F', surface: '#303D30', text: '#F0E9D8', textSecondary: '#B5B99A', primary: '#8FA887', border: '#3E4C3C', card: '#253127', isDark: true, botanical: true } },
  { id: 'wasabi-meadow', name: 'Wasabi Meadow', colors: { background: '#FAF8E8', surface: '#ECF0C9', text: '#2F4224', textSecondary: '#66744A', primary: '#6E8B2E', border: '#DADFAE', card: '#FFFEF4', isDark: false, botanical: true } },
  { id: 'sakura-garden', name: 'Sakura Garden', colors: { background: '#FBF3F1', surface: '#F4DFDF', text: '#4A3438', textSecondary: '#86676C', primary: '#A45D6E', border: '#EACDCF', card: '#FFFBF9', isDark: false, botanical: true } },
  { id: 'enchanted-forest', name: 'Enchanted Forest', colors: { background: '#17201A', surface: '#2A3526', text: '#ECE6CF', textSecondary: '#B3AC8C', primary: '#C2A35A', border: '#3E4A34', card: '#212A1F', isDark: true, botanical: true } },
  { id: 'ocean-garden', name: 'Ocean Garden', colors: { background: '#F5F9F6', surface: '#DCEEE9', text: '#23424A', textSecondary: '#5A767A', primary: '#397A82', border: '#C8E0DA', card: '#FEFFFC', isDark: false, botanical: true } },
  { id: 'autumn-harvest', name: 'Autumn Harvest', colors: { background: '#F8F0E3', surface: '#EEDFC6', text: '#4A3526', textSecondary: '#826A54', primary: '#A4552F', border: '#E0CBA9', card: '#FFFAF0', isDark: false, botanical: true } },
  { id: 'emerald-green', name: 'Emerald Green', colors: { background: '#F0FBF6', surface: '#DFF3E8', text: '#0B3B2E', textSecondary: '#4B7C6B', primary: '#10B981', border: '#BFE3D2', card: '#FFFFFF', isDark: false } },
  { id: 'wasabi', name: 'Wasabi', colors: { background: '#FAFDE7', surface: '#EFF6C2', text: '#33430E', textSecondary: '#74823D', primary: '#86C232', border: '#DCE79A', card: '#FFFFFF', isDark: false } },
  { id: 'creased-khaki', name: 'Creased Khaki', colors: { background: '#F8F5EC', surface: '#ECE4CC', text: '#463D26', textSecondary: '#8A7B57', primary: '#B5A46A', border: '#DDD0AB', card: '#FFFFFF', isDark: false } },
  { id: 'egyptian-earth', name: 'Egyptian Earth', colors: { background: '#FBF2EA', surface: '#F0DAC4', text: '#4A2C1B', textSecondary: '#93684C', primary: '#C17A47', border: '#E2C1A1', card: '#FFFFFF', isDark: false } },
  { id: 'noir-de-vigne', name: 'Noir de Vigne', colors: { background: '#160B10', surface: '#241219', text: '#F3E6EA', textSecondary: '#B78E97', primary: '#9C2D52', border: '#3A1E27', card: '#241219', isDark: true } },

  { id: 'moonlight', name: 'Moonlight', colors: { background: '#0F0F1A', surface: '#1A1A2E', text: '#F5F5F5', textSecondary: '#9CA3AF', primary: '#818CF8', border: '#2A2A3E', card: '#1A1A2E', isDark: true } },
  { id: 'frost-blue', name: 'Frost Blue', colors: { background: '#F1F8FC', surface: '#DFEEF6', text: '#173A4D', textSecondary: '#5C89A0', primary: '#4FA9DB', border: '#C3DFEC', card: '#FFFFFF', isDark: false } },
  { id: 'steel', name: 'Steel', colors: { background: '#15181B', surface: '#1F2427', text: '#E7EBEE', textSecondary: '#9AA6AC', primary: '#6FA0B3', border: '#2E363A', card: '#1F2427', isDark: true } },
  { id: 'storm', name: 'Storm', colors: { background: '#12161F', surface: '#1C222E', text: '#E5E9F2', textSecondary: '#8D96AC', primary: '#5B6EE1', border: '#2B3242', card: '#1C222E', isDark: true } },
  { id: 'oxford-blue', name: 'Oxford Blue', colors: { background: '#0A1128', surface: '#131C3B', text: '#E7ECF9', textSecondary: '#8C97BF', primary: '#4169C4', border: '#1F2A4D', card: '#131C3B', isDark: true } },

  { id: 'back-in-black', name: 'Back in Black', colors: { background: '#000000', surface: '#121212', text: '#F5F5F5', textSecondary: '#9A9A9A', primary: '#E5E5E5', border: '#262626', card: '#121212', isDark: true } },
  { id: 'mountain-feather', name: 'Mountain Feather', colors: { background: '#F4F8F7', surface: '#E1EEEB', text: '#26403D', textSecondary: '#658783', primary: '#4E9A93', border: '#C9E0DB', card: '#FFFFFF', isDark: false } },
  { id: 'decanting', name: 'Decanting', colors: { background: '#170A0D', surface: '#241014', text: '#F3E4E6', textSecondary: '#B78A90', primary: '#9A2140', border: '#3A1B20', card: '#241014', isDark: true } },
  { id: 'funkie-friday', name: 'Funkie Friday', colors: { background: '#160B23', surface: '#241338', text: '#F3E8FF', textSecondary: '#B79CDB', primary: '#C24FE0', border: '#3A2151', card: '#241338', isDark: true } },
  { id: 'moonscape', name: 'Moonscape', colors: { background: '#101114', surface: '#1B1D22', text: '#E8E9EC', textSecondary: '#9497A0', primary: '#8791A8', border: '#2A2D33', card: '#1B1D22', isDark: true } },

  { id: 'champagne', name: 'Champagne', colors: { background: '#FBF6EC', surface: '#F3E7CC', text: '#4A3F26', textSecondary: '#93855E', primary: '#C9A24B', border: '#E5D3A5', card: '#FFFFFF', isDark: false } },
  { id: 'honey-garlic', name: 'Honey Garlic', colors: { background: '#FDF6EA', surface: '#F5E4C2', text: '#4F3A1A', textSecondary: '#967A46', primary: '#D99A34', border: '#ECD6A6', card: '#FFFFFF', isDark: false } },
  { id: 'whiskey-sour', name: 'Whiskey Sour', colors: { background: '#1C130B', surface: '#2A1D10', text: '#F1E2CE', textSecondary: '#B69A78', primary: '#C88A3D', border: '#3D2C18', card: '#2A1D10', isDark: true } },
  { id: 'burnt-coffee', name: 'Burnt Coffee', colors: { background: '#170F0B', surface: '#241811', text: '#EDE1D6', textSecondary: '#A88E77', primary: '#8A5A38', border: '#362519', card: '#241811', isDark: true } },
  { id: 'balsamico', name: 'Balsamico', colors: { background: '#120C0B', surface: '#1C1412', text: '#E9DFDA', textSecondary: '#A08F86', primary: '#6B4A3D', border: '#2E2320', card: '#1C1412', isDark: true } },
];

export const DEFAULT_LIGHT_THEME_ID = 'botanical-day';
export const DEFAULT_DARK_THEME_ID = 'midnight-forest';