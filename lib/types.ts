export type Photo = { id: string; path: string; ext: string; widths: number[]; width: number; height: number; alt: string; focus: string; share_path: string };
export type Extra = { title: string; text: string; items: string[] };
export type Package = {
  slug: string; name: string; card_title: string; category: 'culture' | 'nature' | 'family' | 'group';
  price: number; unit: 'person' | 'family' | 'group' | 'booking'; group_size: number | null;
  min_guests: number | null; min_rule: 'required' | 'pay_minimum' | 'recommended';
  label: string; intro: string; about: string; items: string[]; note: string; extra: Extra | null;
  who: string[]; transport: boolean; photos: string[]; tile_words: string; tile_tone: 'sky' | 'orange' | 'brown';
  published: boolean; updated_at?: string; position: number; home_position: number;
};
export type Photos = Record<string, Photo>;
