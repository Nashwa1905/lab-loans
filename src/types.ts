export interface Tool {
  id: number;
  code: string;
  name: string;
  available: boolean;
}

export interface Loan {
  id: number;
  toolId: number;
  toolName: string;
  borrower: string;
  startedAt: string;
  returnedAt: string | null;
  note: string | null;
  recordedBy: string | null;
  returnedBy: string | null;
}

export interface BorrowInput {
  toolId: number;
  borrower: string;
  note?: string;
}

export interface CreateToolInput {
  code: string;
  name: string;
}

/** Bentuk error yang dikirim NestJS. `message` berupa string atau array (validasi 400). */
export interface ApiErrorBody {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}