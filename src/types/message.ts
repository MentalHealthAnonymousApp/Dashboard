import type { ToneKey } from './topic';

export type MessageStatus = 'pending' | 'approved' | 'rejected' | 'delivered';
export type MessageDeliveryStatus = 'queued' | 'delivered' | 'failed';
export type MessageChannel = 'sms' | 'email';

/** Dashboard filter: 'failed' = approved but delivery failed (needs retry or reject). */
export type MessageQueueFilter = 'all' | 'pending' | 'delivered' | 'failed' | 'rejected';

export interface MessageRecord {
  _id: string;
  sender?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    profile_image?: string;
  } | null;
  maskedRecipient: string;
  recipientName?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientRelationship?: string;
  channel: MessageChannel;
  topic?: { _id: string; name: string; slug?: string; tone?: ToneKey } | null;
  customNote?: string;
  articles?: { _id: string; title: string; slug?: string }[];
  submittedAt: string;
  status: MessageStatus;
  deliveryStatus: MessageDeliveryStatus;
  rejectionReason?: string;
  deliveryError?: string;
  approvedAt?: string;
  autoApproveAt?: string;
  autoApproved?: boolean;
  sentAt?: string;
  createdAt: string;
}

export interface MessageStats {
  total: number;
  pending: number;
  approved: number;
  delivered: number;
  rejected: number;
  failed: number;
}

export interface MessageListResponse {
  success: boolean;
  message?: string;
  meta: { page: number; limit: number; total: number; totalPages: number };
  data: MessageRecord[];
}

export interface MessageReviewPayload {
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}

export type DashboardRange = '7d' | '30d' | '90d' | '1y';

export interface DashboardOverview {
  range: DashboardRange;
  rangeStart: string;
  rangeEnd: string;
  kpis: {
    sentInRange: number;
    sentPreviousRange: number;
    totalDelivered: number;
    pending: number;
    failed: number;
    /** 0..1, or null when nothing has been attempted yet. */
    deliverySuccessRate: number | null;
    totalUsers: number;
    newUsersInRange: number;
    revenue: { currency: string; amountMinor: number; purchases: number }[];
  };
  status: MessageStats;
  trend: { label: string; sms: number; email: number }[];
  topics: {
    id: string;
    name: string;
    slug?: string;
    tone?: ToneKey;
    icon?: string;
    shortDescription?: string;
    count: number;
  }[];
}
