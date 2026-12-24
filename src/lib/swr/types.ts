export interface Envelope<T> {
  status: string;
  data: T;
  pagination?: Pagination;
}

export interface Pagination {
  current_page: number;
  from: number | null;
  to: number | null;
  last_page: number;
  per_page: number;
  total: number;
}

/** Hasil mutasi: data bila berhasil, atau pesan galat + galat per kolom dari validasi BE */
export interface ActionResult<T> {
  data: T | null;
  error: string | null;
  fields: Record<string, string>;
}
