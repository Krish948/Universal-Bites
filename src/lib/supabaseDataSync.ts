import { supabase } from '@/integrations/supabase/client';
import type { Json, Tables, TablesInsert } from '@/integrations/supabase/types';
import type { CartItem, Feedback, Order, PaymentMode, StageDurations, WalletTransaction } from '@/context/AppContext';

export interface AppSettingsPayload {
  canteenCapacity: number;
  currentOccupancy: number;
  onlinePaymentEnabled: boolean;
  offlinePaymentEnabled: boolean;
  walletPaymentEnabled: boolean;
  autoStageEnabled: boolean;
  stageDurations: StageDurations;
}

export interface RealtimeBackfillPayload {
  orders: Order[];
  feedbacks: Feedback[];
  walletByEmail: Record<string, number>;
  walletTransactions: WalletTransaction[];
  defaultPaymentByEmail: Record<string, PaymentMode>;
  settings: AppSettingsPayload;
}

interface SyncActor {
  email: string;
  role: 'student' | 'admin';
  name?: string;
}

const MIGRATION_VERSION = 'v1';
const SETTINGS_KEY = 'app';

type OrdersRow = Tables<'orders'>;
type OrderItemsRow = Tables<'order_items'>;
type FeedbacksRow = Tables<'feedbacks'>;
type WalletAccountsRow = Tables<'wallet_accounts'>;
type WalletTransactionsRow = Tables<'wallet_transactions'>;
type AppSettingsRow = Tables<'app_settings'>;

type OrdersInsert = TablesInsert<'orders'>;
type OrderItemsInsert = TablesInsert<'order_items'>;
type FeedbacksInsert = TablesInsert<'feedbacks'>;
type WalletAccountsInsert = TablesInsert<'wallet_accounts'>;
type WalletTransactionsInsert = TablesInsert<'wallet_transactions'>;
type AppSettingsInsert = TablesInsert<'app_settings'>;

const toPaymentMode = (value: string | null | undefined): PaymentMode => {
  if (value === 'online' || value === 'offline' || value === 'wallet') return value;
  return 'online';
};

const toOrderStatus = (value: string): Order['status'] => {
  if (
    value === 'pending' ||
    value === 'preparing' ||
    value === 'cooking' ||
    value === 'packing' ||
    value === 'ready' ||
    value === 'completed' ||
    value === 'rejected'
  ) {
    return value;
  }
  return 'pending';
};

const toPlacedByRole = (value: string | null): Order['placedByRole'] => {
  if (value === 'student' || value === 'admin') return value;
  return undefined;
};

const toCategory = (value: string | null): 'breakfast' | 'lunch' | 'snacks' | 'beverages' => {
  if (value === 'breakfast' || value === 'lunch' || value === 'snacks' || value === 'beverages') return value;
  return 'snacks';
};

const isAppSettingsPayload = (value: unknown): value is AppSettingsPayload => {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.canteenCapacity !== 'number') return false;
  if (typeof candidate.currentOccupancy !== 'number') return false;
  if (typeof candidate.onlinePaymentEnabled !== 'boolean') return false;
  if (typeof candidate.offlinePaymentEnabled !== 'boolean') return false;
  if (typeof candidate.walletPaymentEnabled !== 'boolean') return false;
  if (typeof candidate.autoStageEnabled !== 'boolean') return false;
  if (!candidate.stageDurations || typeof candidate.stageDurations !== 'object') return false;

  const stageDurations = candidate.stageDurations as Record<string, unknown>;
  return (
    typeof stageDurations.preparing === 'number' &&
    typeof stageDurations.cooking === 'number' &&
    typeof stageDurations.packing === 'number'
  );
};

const normalizeEmail = (value: string | undefined | null) => (value ?? '').trim().toLowerCase();

const isActorAdmin = (actor: SyncActor) => actor.role === 'admin';

const canAccessEmailScopedRecord = (actor: SyncActor, recordEmail: string | undefined | null) => {
  if (isActorAdmin(actor)) return true;
  return normalizeEmail(recordEmail) === normalizeEmail(actor.email);
};

const toAllowedOrders = (orders: Order[], actor: SyncActor): Order[] => {
  if (isActorAdmin(actor)) return orders;
  return orders.filter((order) => {
    const orderedFor = normalizeEmail(order.orderedForEmail);
    return (
      orderedFor === normalizeEmail(actor.email)
      || (orderedFor === '' && order.placedByRole !== 'admin')
    );
  });
};

const toAllowedFeedbacks = (feedbacks: Feedback[], actor: SyncActor): Feedback[] => {
  if (isActorAdmin(actor)) return feedbacks;
  return feedbacks.filter((feedback) => normalizeEmail(feedback.userId) === normalizeEmail(actor.email));
};

const toAllowedWalletByEmail = (
  walletByEmail: Record<string, number>,
  defaultPaymentByEmail: Record<string, PaymentMode>,
  actor: SyncActor,
) => {
  if (isActorAdmin(actor)) {
    return { walletByEmail, defaultPaymentByEmail };
  }

  const email = normalizeEmail(actor.email);
  return {
    walletByEmail: email && walletByEmail[email] != null ? { [email]: walletByEmail[email] } : {},
    defaultPaymentByEmail: email && defaultPaymentByEmail[email] != null ? { [email]: defaultPaymentByEmail[email] } : {},
  };
};

const toAllowedWalletTransactions = (transactions: WalletTransaction[], actor: SyncActor) => {
  if (isActorAdmin(actor)) return transactions;
  return transactions.filter((tx) => normalizeEmail(tx.userEmail) === normalizeEmail(actor.email));
};

const toOrderRow = (order: Order, userId: string | null, actor: SyncActor): OrdersInsert => ({
  id: order.id,
  placed_by_user_id: userId,
  placed_by_email: normalizeEmail(actor.email),
  ordered_for_name: order.orderedForName ?? actor.name ?? null,
  ordered_for_email: normalizeEmail(order.orderedForEmail) || normalizeEmail(actor.email),
  total: order.total,
  status: order.status,
  token_number: order.tokenNumber,
  queue_position: order.queuePosition,
  estimated_time: order.estimatedTime,
  payment_mode: order.paymentMode,
  coupon_applied: order.couponApplied ?? null,
  discount: order.discount,
  rating: order.rating ?? null,
  review: order.review ?? null,
  placed_by_role: order.placedByRole ?? actor.role,
  placed_at: order.placedAt.toISOString(),
  stage_updated_at: order.stageUpdatedAt.toISOString(),
});

const toOrderItemRows = (orderId: string, items: CartItem[]): OrderItemsInsert[] =>
  items.map((entry) => ({
    order_id: orderId,
    item_id: entry.item.id,
    item_name: entry.item.name,
    item_price: entry.item.price,
    item_category: entry.item.category,
    item_image: entry.item.image,
    item_is_veg: entry.item.isVeg,
    quantity: entry.quantity,
  }));

const toFeedbackRow = (feedback: Feedback): FeedbacksInsert => ({
  id: feedback.id,
  user_id: feedback.userId,
  user_name: feedback.userName,
  message: feedback.message,
  feedback_type: feedback.type,
  suggested_price: feedback.suggestedPrice ?? null,
  suggested_category: feedback.suggestedCategory ?? null,
  status: feedback.status,
  created_at: feedback.createdAt.toISOString(),
});

const toWalletTxRow = (tx: WalletTransaction): WalletTransactionsInsert => ({
  id: tx.id,
  user_email: tx.userEmail,
  tx_type: tx.type,
  amount: tx.amount,
  reason: tx.reason,
  created_at: tx.createdAt.toISOString(),
});

export const getMigrationKey = (email: string) => `ub_supabase_migrated_${MIGRATION_VERSION}_${email.toLowerCase()}`;

export const markMigrated = (email: string) => {
  localStorage.setItem(getMigrationKey(email), 'done');
};

export const alreadyMigrated = (email: string) => localStorage.getItem(getMigrationKey(email)) === 'done';

export const backfillLegacyLocalData = async (
  actor: SyncActor,
  userId: string | null,
  payload: RealtimeBackfillPayload,
  options?: { force?: boolean },
): Promise<void> => {
  if (!options?.force && alreadyMigrated(actor.email)) return;

  const allowedOrders = toAllowedOrders(payload.orders, actor);
  const allowedFeedbacks = toAllowedFeedbacks(payload.feedbacks, actor);
  const allowedWallet = toAllowedWalletByEmail(payload.walletByEmail, payload.defaultPaymentByEmail, actor);
  const allowedWalletTransactions = toAllowedWalletTransactions(payload.walletTransactions, actor);

  await upsertOrders(allowedOrders, userId, actor);
  await replaceOrderItems(allowedOrders, actor);
  await upsertFeedbacks(allowedFeedbacks, actor);
  await upsertWalletAccounts(allowedWallet.walletByEmail, allowedWallet.defaultPaymentByEmail, actor);
  await upsertWalletTransactions(allowedWalletTransactions, actor);
  if (isActorAdmin(actor)) {
    await upsertSettings(payload.settings, userId);
  }

  markMigrated(actor.email);
};

export const upsertOrders = async (orders: Order[], userId: string | null, actor: SyncActor) => {
  const rows = toAllowedOrders(orders, actor).map((order) => toOrderRow(order, userId, actor));
  if (rows.length === 0) return;

  for (const row of rows) {
    const { error } = await supabase.from('orders').upsert(row, { onConflict: 'id' });
    if (error) {
      console.warn('Skipping order during sync due to row error:', row.id, error.message);
    }
  }
};

export const replaceOrderItems = async (orders: Order[], actor?: SyncActor) => {
  const allowedOrders = actor ? toAllowedOrders(orders, actor) : orders;
  for (const order of allowedOrders) {
    const { error: deleteError } = await supabase.from('order_items').delete().eq('order_id', order.id);
    if (deleteError) {
      console.warn('Skipping order_items replace due to delete error:', order.id, deleteError.message);
      continue;
    }
    const rows = toOrderItemRows(order.id, order.items);
    if (rows.length === 0) continue;
    const { error: insertError } = await supabase.from('order_items').insert(rows);
    if (insertError) {
      console.warn('Skipping order_items replace due to insert error:', order.id, insertError.message);
    }
  }
};

export const upsertFeedbacks = async (feedbacks: Feedback[], actor?: SyncActor) => {
  const allowedFeedbacks = actor ? toAllowedFeedbacks(feedbacks, actor) : feedbacks;
  if (allowedFeedbacks.length === 0) return;
  const rows = allowedFeedbacks.map(toFeedbackRow);
  const { error } = await supabase.from('feedbacks').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
};

export const upsertWalletAccounts = async (
  walletByEmail: Record<string, number>,
  defaultPaymentByEmail: Record<string, PaymentMode>,
  actor?: SyncActor,
): Promise<void> => {
  const allowedWallet = actor
    ? toAllowedWalletByEmail(walletByEmail, defaultPaymentByEmail, actor)
    : { walletByEmail, defaultPaymentByEmail };

  const rows: WalletAccountsInsert[] = Object.entries(allowedWallet.walletByEmail).map(([userEmail, balance]) => ({
    user_email: userEmail.toLowerCase(),
    balance,
    default_payment_mode: allowedWallet.defaultPaymentByEmail[userEmail] ?? 'online',
  }));

  if (rows.length === 0) return;

  const { error } = await supabase.from('wallet_accounts').upsert(rows, { onConflict: 'user_email' });
  if (error) throw error;
};

export const upsertWalletTransactions = async (transactions: WalletTransaction[], actor?: SyncActor) => {
  const allowedTransactions = actor ? toAllowedWalletTransactions(transactions, actor) : transactions;
  if (allowedTransactions.length === 0) return;
  const rows = allowedTransactions.map(toWalletTxRow);
  const { error } = await supabase.from('wallet_transactions').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
};

export const upsertSettings = async (settings: AppSettingsPayload, userId: string | null) => {
  const row: AppSettingsInsert = {
    key: SETTINGS_KEY,
    value: settings as unknown as Json,
    updated_by: userId,
  };

  const { error } = await supabase.from('app_settings').upsert(row, { onConflict: 'key' });
  if (error) throw error;
};

export const loadRemoteAppData = async (email: string, role: 'student' | 'admin') => {
  const normalizedEmail = normalizeEmail(email);
  const ordersPromise = role === 'admin'
    ? supabase.from('orders').select('*').order('placed_at', { ascending: true })
    : supabase.from('orders').select('*').eq('ordered_for_email', normalizedEmail).order('placed_at', { ascending: true });

  const [
    { data: ordersRows, error: ordersError },
    { data: orderItemRows, error: orderItemsError },
    { data: feedbackRows, error: feedbackError },
    { data: walletRows, error: walletError },
    { data: walletTxRows, error: walletTxError },
    { data: settingsRows, error: settingsError },
  ] = await Promise.all([
    ordersPromise,
    supabase.from('order_items').select('*'),
    role === 'admin'
      ? supabase.from('feedbacks').select('*').order('created_at', { ascending: true })
      : supabase.from('feedbacks').select('*').eq('user_id', normalizedEmail).order('created_at', { ascending: true }),
    role === 'admin'
      ? supabase.from('wallet_accounts').select('*')
      : supabase.from('wallet_accounts').select('*').eq('user_email', normalizedEmail),
    role === 'admin'
      ? supabase.from('wallet_transactions').select('*').order('created_at', { ascending: false })
      : supabase.from('wallet_transactions').select('*').eq('user_email', normalizedEmail).order('created_at', { ascending: false }),
    supabase.from('app_settings').select('*').eq('key', SETTINGS_KEY).maybeSingle(),
  ]);

  if (ordersError) throw ordersError;
  if (orderItemsError) throw orderItemsError;
  if (feedbackError) throw feedbackError;
  if (walletError) throw walletError;
  if (walletTxError) throw walletTxError;
  if (settingsError) throw settingsError;

  const itemsByOrderId = new Map<string, OrderItemsRow[]>();
  for (const row of orderItemRows ?? []) {
    const current = itemsByOrderId.get(row.order_id) ?? [];
    current.push(row);
    itemsByOrderId.set(row.order_id, current);
  }

  const orders: Order[] = (ordersRows ?? []).map((row: OrdersRow) => ({
    id: row.id,
    items: (itemsByOrderId.get(row.id) ?? []).map((item: OrderItemsRow) => ({
      item: {
        id: item.item_id,
        name: item.item_name,
        price: Number(item.item_price),
        category: toCategory(item.item_category),
        available: true,
        image: item.item_image ?? '',
        calories: 0,
        protein: 0,
        fats: 0,
        isVeg: Boolean(item.item_is_veg),
        description: item.item_name,
      },
      quantity: item.quantity,
    })),
    total: Number(row.total),
    status: toOrderStatus(row.status),
    tokenNumber: row.token_number,
    queuePosition: row.queue_position,
    estimatedTime: row.estimated_time,
    placedAt: new Date(row.placed_at),
    stageUpdatedAt: new Date(row.stage_updated_at),
    paymentMode: toPaymentMode(row.payment_mode),
    couponApplied: row.coupon_applied ?? undefined,
    discount: Number(row.discount),
    rating: row.rating ?? undefined,
    review: row.review ?? undefined,
    orderedForName: row.ordered_for_name ?? undefined,
    orderedForEmail: row.ordered_for_email ?? undefined,
    placedByRole: toPlacedByRole(row.placed_by_role),
  }));

  const feedbacks: Feedback[] = (feedbackRows ?? []).map((row: FeedbacksRow) => ({
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    message: row.message,
    type: row.feedback_type === 'suggestion' ? 'suggestion' : 'feedback',
    suggestedPrice: row.suggested_price == null ? undefined : Number(row.suggested_price),
    suggestedCategory: row.suggested_category == null ? undefined : toCategory(row.suggested_category),
    status: row.status === 'accepted' || row.status === 'rejected' ? row.status : 'pending',
    createdAt: new Date(row.created_at),
  }));

  const walletByEmail: Record<string, number> = {};
  const defaultPaymentByEmail: Record<string, PaymentMode> = {};

  for (const row of walletRows ?? []) {
    const walletRow = row as WalletAccountsRow;
    walletByEmail[walletRow.user_email] = Number(walletRow.balance);
    defaultPaymentByEmail[walletRow.user_email] = toPaymentMode(walletRow.default_payment_mode);
  }

  const walletTransactions: WalletTransaction[] = (walletTxRows ?? []).map((row: WalletTransactionsRow) => ({
    id: row.id,
    type: row.tx_type === 'debit' ? 'debit' : 'credit',
    amount: Number(row.amount),
    reason: row.reason,
    createdAt: new Date(row.created_at),
    userEmail: row.user_email,
  }));

  const settingsRow = settingsRows as AppSettingsRow | null;
  const settingsValue = settingsRow?.value ?? null;
  const settings = isAppSettingsPayload(settingsValue) ? settingsValue : null;

  return {
    orders,
    feedbacks,
    walletByEmail,
    defaultPaymentByEmail,
    walletTransactions,
    settings,
  };
};
