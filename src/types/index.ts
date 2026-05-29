export type UserRole = 'admin' | 'cadet';

export interface User {
  id: string;
  email: string;
  password?: string;
  role: UserRole;
  name: string;
  cadet_id?: string; // If role is cadet, link to their cadet record
}

export interface Cadet {
  id: string;
  last_name: string;
  first_name: string;
  middle_name: string;
  suffix: string;
  age: number;
  address: string;
  dob: string;
  pob: string;
  phone: string;
  photo?: string; // Base64 data URL of cadet photo
  // Additional ID card fields (front & back)
  blood_type?: string;
  cadet_status?: string; // e.g. ACTIVE CADET
  commandant?: string; // Authorizing commandant name
  emergency_name?: string; // Emergency contact name (back of card)
  emergency_phone?: string; // Emergency contact number (back of card)
  // Header banner fields (top of card)
  corps_name?: string; // e.g. ROTC CADET CORPS (editable unit name)
  card_tag?: string;   // e.g. TACTICAL (badge type tag)
  // Cadet rank
  rank?: string; // e.g. GMA, 1CL, 2CL, 3CL, 4CL
  qr_code: string; // Base64 data URL
  created_at: string;
  synced: boolean;
}

export interface AttendanceLog {
  id: string;
  cadet_id: string;
  date: string; // YYYY-MM-DD
  time_in: string | null; // HH:MM:SS AM/PM
  time_out: string | null; // HH:MM:SS AM/PM
  status: 'On Time' | 'Late' | 'Absent' | 'In Progress';
  synced: boolean;
}

export interface QRDataPayload {
  cadet_id: string;
  name: string;
}

export interface SMSMessage {
  id: string;
  phone: string;
  cadetName: string;
  content: string;
  timestamp: string;
  type: 'time_in' | 'time_out' | 'warning';
}

export interface SyncLog {
  id: string;
  timestamp: string;
  message: string;
  status: 'success' | 'pending' | 'error';
  recordsCount: number;
}
