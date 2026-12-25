export interface BroadcastPayload {
  recipients: string[];
  message: string;
}

/** Siaran diantrekan dan dikirim bertahap di latar; tidak ada pelacakan progres */
export interface Broadcast {
  batch_id: string;
  total: number;
}
