/** What the browser keeps in the bag. Never a price: prices are looked up on the server. */
export type BagItem = { slug: string; size: string; quantity: number };

/** Display-only product info passed from the server to the bag panel. */
export type BagCatalogEntry = {
  slug: string;
  itemNumber: string;
  name: string;
  colour: string;
  price: number;
  /** True when price is the development placeholder because no real price is set yet. */
  testPrice?: boolean;
  currency: string;
  image: { src: string; alt: string } | null;
  sizes: { size: string; inStock: boolean }[];
};

export const MAX_QUANTITY_PER_LINE = 5;
