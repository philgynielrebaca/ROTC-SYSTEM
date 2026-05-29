import { User, Cadet, AttendanceLog, SMSMessage, SyncLog } from '../types';
import QRCode from 'qrcode';

const STORAGE_KEYS = {
  USERS: 'rotc_users',
  CADETS: 'rotc_cadets',
  ATTENDANCE: 'rotc_attendance',
  SMS_LOGS: 'rotc_sms',
  SYNC_LOGS: 'rotc_sync_logs',
  IS_ONLINE: 'rotc_is_online',
};

// Default seed data
const INITIAL_USERS: User[] = [
  {
    id: 'admin-1',
    email: 'admin@rotc.gov',
    password: 'password123',
    role: 'admin',
    name: 'Major Carlos Reyes (Commandant)',
  },
  {
    id: 'cadet-user-1',
    email: 'juan@cadet.rotc',
    password: 'password123',
    role: 'cadet',
    name: 'Juan Dela Cruz',
    cadet_id: 'CDT-2026-001',
  },
  {
    id: 'cadet-user-2',
    email: 'maria@cadet.rotc',
    password: 'password123',
    role: 'cadet',
    name: 'Maria Santos',
    cadet_id: 'CDT-2026-002',
  }
];

const INITIAL_CADETS: Partial<Cadet>[] = [
  {
    id: 'CDT-2026-001',
    last_name: 'Dela Cruz',
    first_name: 'Juan',
    middle_name: 'Bautista',
    suffix: '',
    age: 21,
    address: '123 Rizal Avenue, Manila',
    dob: '2005-04-12',
    pob: 'Quezon City',
    phone: '+63 917 123 4567',
    synced: true,
  },
  {
    id: 'CDT-2026-002',
    last_name: 'Santos',
    first_name: 'Maria',
    middle_name: 'Clara',
    suffix: '',
    age: 20,
    address: '456 Bonifacio St, Makati City',
    dob: '2006-08-25',
    pob: 'Cebu City',
    phone: '+63 918 765 4321',
    synced: true,
  },
  {
    id: 'CDT-2026-003',
    last_name: 'Luna',
    first_name: 'Antonio',
    middle_name: 'Novicio',
    suffix: 'Jr',
    age: 19,
    address: '789 Mabini Highway, Baguio',
    dob: '2007-10-29',
    pob: 'Badoc, Ilocos Norte',
    phone: '+63 922 555 8888',
    synced: true,
  },
  {
    id: 'CDT-2026-004',
    last_name: 'Silang',
    first_name: 'Gabriela',
    middle_name: 'Cariño',
    suffix: '',
    age: 21,
    address: '321 Aguinaldo Blvd, Cavite',
    dob: '2005-03-19',
    pob: 'Santa, Ilocos Sur',
    phone: '+63 933 111 2222',
    synced: true,
  }
];

const INITIAL_ATTENDANCE: AttendanceLog[] = [
  {
    id: 'att-1',
    cadet_id: 'CDT-2026-001',
    date: new Date().toISOString().split('T')[0],
    time_in: '06:45:12 AM',
    time_out: '12:05:30 PM',
    status: 'On Time',
    synced: true,
  },
  {
    id: 'att-2',
    cadet_id: 'CDT-2026-002',
    date: new Date().toISOString().split('T')[0],
    time_in: '07:15:00 AM',
    time_out: '12:10:15 PM',
    status: 'Late',
    synced: true,
  },
  {
    id: 'att-3',
    cadet_id: 'CDT-2026-003',
    date: new Date().toISOString().split('T')[0],
    time_in: '06:30:22 AM',
    time_out: null,
    status: 'In Progress',
    synced: true,
  }
];

export class DatabaseService {
  // Helpers
  private static get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private static set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Error saving to localStorage", e);
    }
  }

  // Check connectivity simulator
  static isOnline(): boolean {
    return this.get(STORAGE_KEYS.IS_ONLINE, true);
  }

  static setOnlineStatus(status: boolean): void {
    this.set(STORAGE_KEYS.IS_ONLINE, status);
  }

  // Initialize DB with seed data and auto-generate QR codes
  static async initialize(): Promise<void> {
    const isFirstRun = localStorage.getItem(STORAGE_KEYS.USERS) === null;
    
    if (isFirstRun) {
      this.set(STORAGE_KEYS.USERS, INITIAL_USERS);
      this.set(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
      this.set(STORAGE_KEYS.SMS_LOGS, []);
      this.set(STORAGE_KEYS.SYNC_LOGS, [
        {
          id: 'sync-init',
          timestamp: new Date().toLocaleTimeString(),
          message: 'System database successfully initialized. Linked Cloud Firebase connection ready.',
          status: 'success',
          recordsCount: INITIAL_CADETS.length + INITIAL_ATTENDANCE.length
        }
      ]);

      // Populate Cadets with fully rendered QR code Data URLs
      const fullyPopulatedCadets: Cadet[] = [];
      for (const partial of INITIAL_CADETS) {
        const fullName = `${partial.first_name} ${partial.last_name}`;
        const qrPayload = JSON.stringify({
          cadet_id: partial.id,
          name: fullName
        });
        
        let qrDataUrl = '';
        try {
          qrDataUrl = await QRCode.toDataURL(qrPayload, {
            width: 300,
            margin: 2,
            color: {
              dark: '#0f172a',
              light: '#ffffff'
            }
          });
        } catch (e) {
          console.error("QR Code init error", e);
        }

        fullyPopulatedCadets.push({
          id: partial.id!,
          last_name: partial.last_name!,
          first_name: partial.first_name!,
          middle_name: partial.middle_name!,
          suffix: partial.suffix || '',
          age: partial.age!,
          address: partial.address!,
          dob: partial.dob!,
          pob: partial.pob!,
          phone: partial.phone!,
          qr_code: qrDataUrl,
          created_at: new Date().toISOString(),
          synced: true
        });
      }

      this.set(STORAGE_KEYS.CADETS, fullyPopulatedCadets);
    }
  }

  // Users API
  static getUsers(): User[] {
    return this.get<User[]>(STORAGE_KEYS.USERS, []);
  }

  static saveUser(user: User): void {
    const users = this.getUsers();
    const existingIndex = users.findIndex(u => u.id === user.id);
    if (existingIndex > -1) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }
    this.set(STORAGE_KEYS.USERS, users);
  }

  // Cadets API
  static getCadets(): Cadet[] {
    return this.get<Cadet[]>(STORAGE_KEYS.CADETS, []);
  }

  static getCadetById(id: string): Cadet | undefined {
    return this.getCadets().find(c => c.id === id);
  }

  static async addCadet(cadetData: Omit<Cadet, 'id' | 'qr_code' | 'created_at' | 'synced'>): Promise<Cadet> {
    const cadets = this.getCadets();
    
    // Generate an ID e.g., CDT-2026-005
    const nextNum = cadets.length + 1;
    const cadetId = `CDT-2026-${nextNum.toString().padStart(3, '0')}`;
    
    const fullName = `${cadetData.first_name} ${cadetData.last_name}`;
    const qrPayload = JSON.stringify({
      cadet_id: cadetId,
      name: fullName
    });

    const qrImage = await QRCode.toDataURL(qrPayload, {
      width: 300,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    const isOnline = this.isOnline();

    const newCadet: Cadet = {
      ...cadetData,
      id: cadetId,
      qr_code: qrImage,
      created_at: new Date().toISOString(),
      synced: isOnline
    };

    cadets.push(newCadet);
    this.set(STORAGE_KEYS.CADETS, cadets);

    // If cadet added offline, log a pending sync
    if (!isOnline) {
      this.addSyncLog({
        id: 'sync-' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        message: `Saved Cadet (${newCadet.first_name} ${newCadet.last_name}) to local SQLite buffer. Awaiting network sync.`,
        status: 'pending',
        recordsCount: 1
      });
    }

    return newCadet;
  }

  static deleteCadet(id: string): void {
    const cadets = this.getCadets().filter(c => c.id !== id);
    this.set(STORAGE_KEYS.CADETS, cadets);
    
    // Also cleanup attendance logs
    const logs = this.getAttendanceLogs().filter(a => a.cadet_id !== id);
    this.set(STORAGE_KEYS.ATTENDANCE, logs);
  }

  // Update a cadet's editable detail fields (regenerates QR if name changes)
  static async updateCadetDetails(
    id: string,
    updates: Partial<Pick<Cadet, 'last_name' | 'first_name' | 'middle_name' | 'suffix' | 'age' | 'address' | 'dob' | 'pob' | 'phone' | 'blood_type' | 'cadet_status' | 'commandant' | 'emergency_name' | 'emergency_phone' | 'corps_name' | 'card_tag' | 'rank'>>
  ): Promise<Cadet | undefined> {
    const cadets = this.getCadets();
    const index = cadets.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    const existing = cadets[index];
    const merged = { ...existing, ...updates };

    // Regenerate QR code if first or last name changed
    const nameChanged =
      (updates.first_name !== undefined && updates.first_name !== existing.first_name) ||
      (updates.last_name !== undefined && updates.last_name !== existing.last_name);

    if (nameChanged) {
      const fullName = `${merged.first_name} ${merged.last_name}`;
      const qrPayload = JSON.stringify({ cadet_id: id, name: fullName });
      try {
        merged.qr_code = await QRCode.toDataURL(qrPayload, {
          width: 300,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' }
        });
      } catch (e) {
        console.error('QR regeneration error', e);
      }
    }

    merged.synced = this.isOnline();
    cadets[index] = merged;
    this.set(STORAGE_KEYS.CADETS, cadets);

    if (!this.isOnline()) {
      this.addSyncLog({
        id: 'sync-' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        message: `Corrected details for Cadet ${merged.last_name} saved to local SQLite buffer. Awaiting sync.`,
        status: 'pending',
        recordsCount: 1
      });
    }

    return merged;
  }

  // Update a cadet's photo (Base64 data URL)
  static updateCadetPhoto(id: string, photo: string): Cadet | undefined {
    const cadets = this.getCadets();
    const index = cadets.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    cadets[index] = {
      ...cadets[index],
      photo,
      synced: this.isOnline()
    };
    this.set(STORAGE_KEYS.CADETS, cadets);

    if (!this.isOnline()) {
      this.addSyncLog({
        id: 'sync-' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        message: `Updated official photo for Cadet ${cadets[index].last_name} in local SQLite buffer. Awaiting sync.`,
        status: 'pending',
        recordsCount: 1
      });
    }

    return cadets[index];
  }

  // Attendance API
  static getAttendanceLogs(): AttendanceLog[] {
    return this.get<AttendanceLog[]>(STORAGE_KEYS.ATTENDANCE, []);
  }

  static getTodayLogs(): AttendanceLog[] {
    const today = new Date().toISOString().split('T')[0];
    return this.getAttendanceLogs().filter(log => log.date === today);
  }

  static markAttendance(cadetId: string): { log: AttendanceLog; action: 'TIME_IN' | 'TIME_OUT'; cadet: Cadet } {
    const cadets = this.getCadets();
    const cadet = cadets.find(c => c.id === cadetId);
    if (!cadet) {
      throw new Error(`Cadet ID ${cadetId} not found in system.`);
    }

    const logs = this.getAttendanceLogs();
    const today = new Date().toISOString().split('T')[0];
    
    // Check if cadet already has an attendance entry for today
    let currentLog = logs.find(log => log.cadet_id === cadetId && log.date === today);
    const isOnline = this.isOnline();

    const currentTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    let action: 'TIME_IN' | 'TIME_OUT';

    if (!currentLog) {
      // First scan -> TIME IN
      // Determine status based on time. Let's say cutoff for "On Time" is 7:00 AM.
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const isLate = hours > 7 || (hours === 7 && minutes > 0);

      currentLog = {
        id: 'att-' + Date.now(),
        cadet_id: cadetId,
        date: today,
        time_in: currentTimeStr,
        time_out: null,
        status: isLate ? 'Late' : 'On Time',
        synced: isOnline
      };
      logs.unshift(currentLog); // Push to top for visibility
      action = 'TIME_IN';

      // Trigger simulated SMS Notification
      this.addSMS({
        id: 'sms-' + Date.now(),
        phone: cadet.phone,
        cadetName: `${cadet.first_name} ${cadet.last_name}`,
        content: `ROTC Alert: TIME IN recorded at ${currentTimeStr}. Status: ${currentLog.status}.`,
        timestamp: currentTimeStr,
        type: 'time_in'
      });

    } else if (currentLog.time_out === null) {
      // Second scan -> TIME OUT
      currentLog.time_out = currentTimeStr;
      currentLog.synced = isOnline; // Update sync status based on current net
      action = 'TIME_OUT';

      // Update in logs array
      const index = logs.findIndex(l => l.id === currentLog!.id);
      if (index > -1) {
        logs[index] = currentLog;
      }

      this.addSMS({
        id: 'sms-' + Date.now(),
        phone: cadet.phone,
        cadetName: `${cadet.first_name} ${cadet.last_name}`,
        content: `ROTC Alert: TIME OUT recorded at ${currentTimeStr}. Training completed for today.`,
        timestamp: currentTimeStr,
        type: 'time_out'
      });

    } else {
      // Already timed out! Can reset or let them know
      throw new Error(`${cadet.first_name} ${cadet.last_name} has already recorded both Time In and Time Out for today!`);
    }

    this.set(STORAGE_KEYS.ATTENDANCE, logs);

    if (!isOnline) {
      this.addSyncLog({
        id: 'sync-' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        message: `Attendance locally buffered (${action}) for Cadet ${cadet.last_name}. Awaiting connection.`,
        status: 'pending',
        recordsCount: 1
      });
    }

    return { log: currentLog, action, cadet };
  }

  // SMS Logs API
  static getSMSLogs(): SMSMessage[] {
    return this.get<SMSMessage[]>(STORAGE_KEYS.SMS_LOGS, []);
  }

  static addSMS(msg: SMSMessage): void {
    const logs = this.getSMSLogs();
    logs.unshift(msg);
    // Keep max 50 recent
    if (logs.length > 50) logs.pop();
    this.set(STORAGE_KEYS.SMS_LOGS, logs);
  }

  static clearSMSLogs(): void {
    this.set(STORAGE_KEYS.SMS_LOGS, []);
  }

  // Cloud Sync Logs API
  static getSyncLogs(): SyncLog[] {
    return this.get<SyncLog[]>(STORAGE_KEYS.SYNC_LOGS, []);
  }

  static addSyncLog(log: SyncLog): void {
    const logs = this.getSyncLogs();
    logs.unshift(log);
    if (logs.length > 40) logs.pop();
    this.set(STORAGE_KEYS.SYNC_LOGS, logs);
  }

  // Offline/Online Synchronization Execution
  static async syncAllOfflineData(): Promise<{ syncedCount: number; message: string }> {
    if (!this.isOnline()) {
      return { syncedCount: 0, message: 'Cannot sync: Network Simulator is currently set to Offline.' };
    }

    const cadets = this.getCadets();
    const attendanceLogs = this.getAttendanceLogs();

    let syncedCadetsCount = 0;
    let syncedAttendanceCount = 0;

    // Simulate uploading unsynced Cadets
    const updatedCadets = cadets.map(c => {
      if (!c.synced) {
        syncedCadetsCount++;
        return { ...c, synced: true };
      }
      return c;
    });

    // Simulate uploading unsynced Attendance
    const updatedAttendance = attendanceLogs.map(a => {
      if (!a.synced) {
        syncedAttendanceCount++;
        return { ...a, synced: true };
      }
      return a;
    });

    const totalSynced = syncedCadetsCount + syncedAttendanceCount;

    if (totalSynced > 0) {
      // Add artificial realistic delay to feel like cloud network upload
      await new Promise(resolve => setTimeout(resolve, 800));

      this.set(STORAGE_KEYS.CADETS, updatedCadets);
      this.set(STORAGE_KEYS.ATTENDANCE, updatedAttendance);

      const msg = `Successfully synced ${syncedCadetsCount} cadet record(s) and ${syncedAttendanceCount} attendance log(s) to Firebase Cloud Storage.`;
      
      this.addSyncLog({
        id: 'sync-' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        message: msg,
        status: 'success',
        recordsCount: totalSynced
      });

      return { syncedCount: totalSynced, message: msg };
    }

    return { syncedCount: 0, message: 'All local databases are already completely synchronized with the Cloud!' };
  }
}
