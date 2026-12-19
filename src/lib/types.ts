import type { CoverDesignId, PlasticTypeId } from '../config/siteConfig';

export type OrderStatus =
  | 'order_received'
  | 'quote_sent'
  | 'order_confirmed'
  | 'purchasing'
  | 'covering'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer';
export type PaymentStatus = 'unpaid' | 'slip_uploaded' | 'paid';
export type ServiceType = 'full_package' | 'covering_only';
export type LabelSubjectMode = 'preprint' | 'blank';

export interface Profile {
  id: string;
  role: 'customer' | 'admin';
  full_name: string | null;
  email: string | null;
  phone_primary: string | null;
  phone_primary_whatsapp: boolean;
  phone_secondary: string | null;
  address: string | null;
  city: string | null;
  landmark: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedChild {
  id: string;
  user_id: string;
  child_name: string;
  school_name: string | null;
  grade: string | null;
  class_section: string | null;
  index_number: string | null;
  created_at: string;
}

export interface DeliveryDetails {
  full_name: string;
  email: string;
  phone_primary: string;
  phone_primary_whatsapp: boolean;
  phone_secondary: string;
  address: string;
  city: string;
  landmark: string;
  instructions: string;
}

export interface ManualItem {
  name: string;
  qty: number;
  notes: string;
}

/** Books that need a name card: one card is printed per book. */
export interface LabelSubject {
  name: string;
  qty: number;
}

export interface StationeryAddons {
  items: string[];
  notes: string;
}

export interface UploadedFile {
  path: string;
  name: string;
  type: string;
  size: number;
}

export interface OrderChild {
  id: string;
  order_id: string;
  child_name: string;
  school_name: string | null;
  grade: string | null;
  class_section: string | null;
  index_number: string | null;
  service_type: ServiceType;
  cover_design: CoverDesignId;
  cover_notes: string | null;
  plastic_type: PlasticTypeId;
  label_subject_mode: LabelSubjectMode;
  /** Name card template (components/namecards/themes.tsx). Missing on orders older than the column. */
  name_card?: string | null;
  label_subjects?: LabelSubject[] | null;
  manual_items: ManualItem[];
  stationery_addons: StationeryAddons;
  uploaded_files: UploadedFile[];
  sort_order: number;
}

export interface StatusHistoryEntry {
  id?: string;
  order_id?: string;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_code: string;
  user_id: string;
  status: OrderStatus;
  delivery_details: DeliveryDetails;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_slip_url: string | null;
  quote_items_cost: number | null;
  quote_covering_cost: number | null;
  quote_delivery_cost: number | null;
  quote_total: number | null;
  quote_notes: string | null;
  change_request: string | null;
  /** Optional photos of the handover, added by the admin. */
  delivery_proof: UploadedFile[];
  received_by: string | null;
  /** Storage path of the signature the customer drew on their own phone. */
  delivery_signature: string | null;
  /** Set only by the customer's own confirmation; null means not confirmed by the customer. */
  delivery_confirmed_at: string | null;
  delivery_confirmed_via: 'signature' | 'code' | null;
  needed_by_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderWithRelations extends Order {
  order_children: OrderChild[];
  order_status_history: StatusHistoryEntry[];
}

export interface PublicTrackResult {
  order_code: string;
  status: OrderStatus;
  created_at: string;
  needed_by_date: string | null;
  order_status_history: StatusHistoryEntry[];
}
