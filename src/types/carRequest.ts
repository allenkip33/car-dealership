export type CarRequestStatus = "new" | "contacted" | "closed";

export interface CarRequest {
  id: number;
  name: string;
  email: string;
  phone: string;
  wanted: string;
  body: string | null;
  max_price: number | null;
  min_year: number | null;
  notes: string;
  status: CarRequestStatus;
  created_at: Date;
}
