import { names } from '../locales/en/items';
export const itemName = (id: string) => names[id] ?? id;
