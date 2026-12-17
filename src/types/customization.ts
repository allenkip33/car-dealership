export interface Customization {
  paint: string;
  wheels: string;
  interior: string;
}

export interface CustomOption {
  id: string;
  name: string;
  /** In the currency's smallest unit, such as cents. */
  price: number;
  hex?: string;
}
