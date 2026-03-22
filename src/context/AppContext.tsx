import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { menuItems as defaultMenu, coupons } from '@/data/menuData';
import { supabase } from '@/integrations/supabase/client';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import type { Tables } from '@/integrations/supabase/types';
import {
  backfillLegacyLocalData,
  loadRemoteAppData,
  replaceOrderItems,
  type RealtimeBackfillPayload,
  upsertFeedbacks,
  upsertOrders,
  upsertSettings,
  upsertWalletAccounts,
  upsertWalletTransactions,
} from '../lib/supabaseDataSync';
import { loadMenuItems, backfillMenuItems, type MenuItem } from '@/lib/supabaseMenuSync';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'preparing' | 'cooking' | 'packing' | 'ready' | 'completed' | 'rejected';
  tokenNumber: number;
  queuePosition: number;
  estimatedTime: number;
  placedAt: Date;
  stageUpdatedAt: Date;
  paymentMode: PaymentMode;
  couponApplied?: string;
  discount: number;
  rating?: number;
  review?: string;
  orderedForName?: string;
  orderedForEmail?: string;
  placedByRole?: 'student' | 'admin';
  pickupSlot?: string;
}

export type PaymentMode = 'online' | 'offline' | 'wallet';

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  reason: string;
  createdAt: Date;
  userEmail: string;
}

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  message: string;
  type: 'feedback' | 'suggestion';
  suggestedPrice?: number;
  suggestedCategory?: 'breakfast' | 'lunch' | 'snacks' | 'beverages';
  createdAt: Date;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface User {
  email: string;
  name: string;
  role: 'student' | 'admin';
}

export interface RegisteredUser {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  approvalStatus: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export type LoginResult = 'success' | 'invalid_credentials' | 'pending_approval' | 'rejected' | 'not_found';

export interface RegisterResult {
  ok: boolean;
  message: string;
}

export interface StageDurations {
  preparing: number;
  cooking: number;
  packing: number;
}

export type ThemePreset = 'classic' | 'ocean' | 'forest' | 'sunset';

export interface CustomOffer {
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrder: number;
  active: boolean;
}

interface AppContextType {
  authLoading: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  registerUser: (name: string, email: string, password: string) => Promise<RegisterResult>;
  registeredUsers: RegisteredUser[];
  approveUser: (email: string) => Promise<void>;
  rejectUser: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  menuItems: MenuItem[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, qty: number) => void;
  clearCart: () => void;
  orders: Order[];
  placeOrder: (paymentMode: PaymentMode, couponCode?: string, pickupSlot?: string) => Order | null;
  placeAdminOrder: (input: {
    items: CartItem[];
    paymentMode: PaymentMode;
    orderedForName: string;
    orderedForEmail: string;
  }) => { ok: boolean; message?: string; order?: Order };
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  feedbacks: Feedback[];
  addFeedback: (message: string, type: 'feedback' | 'suggestion', suggestedPrice?: number, suggestedCategory?: 'breakfast' | 'lunch' | 'snacks' | 'beverages') => void;
  updateFeedbackStatus: (id: string, status: Feedback['status']) => void;
  addReview: (orderId: string, rating: number, review: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  themePreset: ThemePreset;
  setThemePreset: React.Dispatch<React.SetStateAction<ThemePreset>>;
  canteenCapacity: number;
  setCanteenCapacity: React.Dispatch<React.SetStateAction<number>>;
  currentOccupancy: number;
  setCurrentOccupancy: React.Dispatch<React.SetStateAction<number>>;
  notifications: string[];
  clearNotification: (index: number) => void;
  orderReadyEvents: number;
  newOrderEvents: number;
  onlinePaymentEnabled: boolean;
  setOnlinePaymentEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  offlinePaymentEnabled: boolean;
  setOfflinePaymentEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  walletPaymentEnabled: boolean;
  setWalletPaymentEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  autoStageEnabled: boolean;
  setAutoStageEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  stageDurations: StageDurations;
  setStageDurations: React.Dispatch<React.SetStateAction<StageDurations>>;
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  topUpWallet: (amount: number) => void;
  userDefaultPaymentMode: PaymentMode;
  setUserDefaultPaymentMode: (mode: PaymentMode) => void;
  getRecommendedItems: () => MenuItem[];
  joinWaitlist: (itemId: string) => void;
  waitlistCountByItem: Record<string, number>;
  customOffers: CustomOffer[];
  addCustomOffer: (offer: CustomOffer) => void;
  toggleCustomOffer: (code: string, active: boolean) => void;
  removeCustomOffer: (code: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

interface RealtimeSnapshot {
  version: number;
  sourceId: string;
  tokenCounter: number;
  menuItems: MenuItem[];
  orders: Array<Omit<Order, 'placedAt' | 'stageUpdatedAt'> & { placedAt: string; stageUpdatedAt: string }>;
  feedbacks: Array<Omit<Feedback, 'createdAt'> & { createdAt: string }>;
  canteenCapacity: number;
  currentOccupancy: number;
  onlinePaymentEnabled: boolean;
  offlinePaymentEnabled: boolean;
  walletPaymentEnabled: boolean;
  autoStageEnabled: boolean;
  stageDurations: StageDurations;
  walletByEmail: Record<string, number>;
  walletTransactions: Array<Omit<WalletTransaction, 'createdAt'> & { createdAt: string }>;
  defaultPaymentByEmail: Record<string, PaymentMode>;
}

type ProfileRow = Tables<'profiles'>;

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be within AppProvider');
  return ctx;
};

let tokenCounter = 1000;

// LocalStorage utility functions
const STORAGE_KEYS = {
  CART: 'ub_cart',
  ORDERS: 'ub_orders',
  THEME: 'ub_theme',
  THEME_PRESET: 'ub_theme_preset',
  TOKEN_COUNTER: 'ub_token_counter',
  REALTIME_SNAPSHOT: 'ub_realtime_snapshot',
  WALLET_TRANSACTIONS: 'ub_wallet_transactions',
  CUSTOM_OFFERS: 'ub_custom_offers',
  WAITLIST_BY_ITEM: 'ub_waitlist_by_item',
};

const DEFAULT_STAGE_DURATIONS: StageDurations = {
  preparing: 1,
  cooking: 1,
  packing: 1,
};

const initializeStorageData = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TOKEN_COUNTER);
    if (stored) tokenCounter = parseInt(stored, 10);
  } catch (e) {
    console.warn('Storage not available:', e);
  }
};

const isValidDate = (value: unknown): value is Date => value instanceof Date && !Number.isNaN(value.getTime());

const toSafeDate = (value: unknown, fallback: Date) => {
  if (value instanceof Date) {
    return isValidDate(value) ? value : fallback;
  }
  const parsed = new Date(value as string);
  return isValidDate(parsed) ? parsed : fallback;
};

const toSafeIso = (value: unknown, fallback: Date) => toSafeDate(value, fallback).toISOString();

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const realtimeSourceIdRef = React.useRef(`ub-${Math.random().toString(36).slice(2)}`);
  const lastAppliedVersionRef = React.useRef(0);
  const isApplyingRemoteUpdateRef = React.useRef(false);
  const realtimeChannelRef = React.useRef<BroadcastChannel | null>(null);
  const supabaseRealtimeRef = React.useRef<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dbSyncReady, setDbSyncReady] = useState(false);

  // Initialize storage data
  useEffect(() => {
    initializeStorageData();
  }, []);

  // Load menu from Supabase on app startup
  useEffect(() => {
    const loadMenuFromDb = async () => {
      try {
        const remoteMenu = await loadMenuItems();
        if (remoteMenu.length > 0) {
          setItems(remoteMenu);
        } else {
          // If no menu in DB, backfill from static data
          const staticData = defaultMenu;
          setItems(staticData);
          // Backfill silently in background
          backfillMenuItems(staticData).catch(err => {
            console.warn('Failed to backfill menu items:', err);
          });
        }
      } catch (err) {
        console.warn('Failed to load menu from Supabase, using static menu:', err);
        setItems(defaultMenu);
      }
    };

    loadMenuFromDb();
  }, []);

  const [user, setUser] = useState<User | null>(null);

  const [items, setItems] = useState<MenuItem[]>(defaultMenu);

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CART);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return parsed.map((o: any) => ({
        ...o,
        placedAt: toSafeDate(o.placedAt, new Date()),
        stageUpdatedAt: toSafeDate(o.stageUpdatedAt, toSafeDate(o.placedAt, new Date())),
        createdAt: o.createdAt ? new Date(o.createdAt) : new Date(o.placedAt),
      }));
    } catch {
      return [];
    }
  });

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([
    { id: 'f1', userId: 'demo', userName: 'Rahul Sharma', message: 'The food quality has been great this week! Keep it up.', type: 'feedback', createdAt: new Date(Date.now() - 86400000), status: 'pending' },
    { id: 'f2', userId: 'demo2', userName: 'Priya Patel', message: 'Can we have pasta on the menu tomorrow?', type: 'suggestion', suggestedPrice: 80, suggestedCategory: 'lunch', createdAt: new Date(Date.now() - 43200000), status: 'pending' },
  ]);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME);
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  const [themePreset, setThemePreset] = useState<ThemePreset>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME_PRESET) as ThemePreset | null;
      if (stored === 'classic' || stored === 'ocean' || stored === 'forest' || stored === 'sunset') {
        return stored;
      }
      return 'classic';
    } catch {
      return 'classic';
    }
  });

  const [canteenCapacity, setCanteenCapacity] = useState(80);
  const [currentOccupancy, setCurrentOccupancy] = useState(42);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [orderReadyEvents, setOrderReadyEvents] = useState(0);
  const [newOrderEvents, setNewOrderEvents] = useState(0);
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(true);
  const [offlinePaymentEnabled, setOfflinePaymentEnabled] = useState(true);
  const [walletPaymentEnabled, setWalletPaymentEnabled] = useState(true);
  const [autoStageEnabled, setAutoStageEnabled] = useState(true);
  const [stageDurations, setStageDurations] = useState<StageDurations>(DEFAULT_STAGE_DURATIONS);
  const [walletByEmail, setWalletByEmail] = useState<Record<string, number>>({});
  const [defaultPaymentByEmail, setDefaultPaymentByEmail] = useState<Record<string, PaymentMode>>({});
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.WALLET_TRANSACTIONS);
      if (!stored) return [];
      const parsed = JSON.parse(stored) as Array<Omit<WalletTransaction, 'createdAt'> & { createdAt: string }>;
      return parsed.map(tx => ({ ...tx, createdAt: toSafeDate(tx.createdAt, new Date()) }));
    } catch {
      return [];
    }
  });
  const [customOffers, setCustomOffers] = useState<CustomOffer[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_OFFERS);
      if (!stored) return [];
      const parsed = JSON.parse(stored) as CustomOffer[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [waitlistCountByItem, setWaitlistCountByItem] = useState<Record<string, number>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.WAITLIST_BY_ITEM);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });
  const backfillSnapshotRef = React.useRef<RealtimeBackfillPayload>({
    orders: [],
    feedbacks: [],
    walletByEmail: {},
    walletTransactions: [],
    defaultPaymentByEmail: {},
    settings: {
      canteenCapacity: 80,
      currentOccupancy: 42,
      onlinePaymentEnabled: true,
      offlinePaymentEnabled: true,
      walletPaymentEnabled: true,
      autoStageEnabled: true,
      stageDurations: DEFAULT_STAGE_DURATIONS,
    },
  });

  useEffect(() => {
    backfillSnapshotRef.current = {
      orders,
      feedbacks,
      walletByEmail,
      walletTransactions,
      defaultPaymentByEmail,
      settings: {
        canteenCapacity,
        currentOccupancy,
        onlinePaymentEnabled,
        offlinePaymentEnabled,
        walletPaymentEnabled,
        autoStageEnabled,
        stageDurations,
      },
    };
  }, [
    orders,
    feedbacks,
    walletByEmail,
    walletTransactions,
    defaultPaymentByEmail,
    canteenCapacity,
    currentOccupancy,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
    autoStageEnabled,
    stageDurations,
  ]);

  const mapProfileToRegisteredUser = useCallback((profile: ProfileRow): RegisteredUser => ({
    id: profile.id,
    email: profile.email,
    name: profile.full_name,
    role: profile.role,
    approvalStatus: profile.approval_status,
    requestedAt: profile.created_at,
  }), []);

  const ensureProfile = useCallback(async (authUser: SupabaseUser): Promise<ProfileRow | null> => {
    const { data: existing, error: readError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (readError) {
      console.warn('Failed reading profile:', readError.message);
      return null;
    }

    if (!existing) {
      console.warn('Profile is missing for user. Ensure auth trigger is installed.');
      return null;
    }

    return existing;
  }, []);

  const refreshRegisteredUsers = useCallback(async (role: User['role']) => {
    if (role !== 'admin') {
      setRegisteredUsers([]);
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Failed loading registered users:', error.message);
      return;
    }

    setRegisteredUsers((data ?? []).map(mapProfileToRegisteredUser));
  }, [mapProfileToRegisteredUser]);

  useEffect(() => {
    if (user?.role !== 'admin') return;

    // Fallback refresh path in case realtime replication is not configured.
    void refreshRegisteredUsers('admin');

    const intervalId = window.setInterval(() => {
      void refreshRegisteredUsers('admin');
    }, 8000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshRegisteredUsers('admin');
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const channel = supabase
      .channel('admin-profiles-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          void refreshRegisteredUsers('admin');
        }
      )
      .subscribe();

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      supabase.removeChannel(channel);
    };
  }, [refreshRegisteredUsers, user?.role]);

  const syncFromSession = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setUser(null);
      setRegisteredUsers([]);
      setDbSyncReady(false);
      setAuthLoading(false);
      return;
    }

    const profile = await ensureProfile(session.user);
    if (!profile) {
      setUser(null);
      setDbSyncReady(false);
      setAuthLoading(false);
      return;
    }

    if (profile.approval_status !== 'approved') {
      await supabase.auth.signOut();
      setUser(null);
      setDbSyncReady(false);
      setAuthLoading(false);
      return;
    }

    const nextUser: User = {
      email: profile.email,
      name: profile.full_name,
      role: profile.role,
    };

    setUser(nextUser);

    let remoteHasData = false;
    try {
      const remote = await loadRemoteAppData(nextUser.email, nextUser.role);
      remoteHasData =
        remote.orders.length > 0
        || remote.feedbacks.length > 0
        || Object.keys(remote.walletByEmail).length > 0
        || remote.walletTransactions.length > 0;
      if (remote.orders.length > 0) setOrders(remote.orders);
      if (remote.feedbacks.length > 0) setFeedbacks(remote.feedbacks);
      if (Object.keys(remote.walletByEmail).length > 0) setWalletByEmail(remote.walletByEmail);
      if (Object.keys(remote.defaultPaymentByEmail).length > 0) setDefaultPaymentByEmail(remote.defaultPaymentByEmail);
      if (remote.walletTransactions.length > 0) setWalletTransactions(remote.walletTransactions);
      if (remote.settings) {
        setCanteenCapacity(remote.settings.canteenCapacity);
        setCurrentOccupancy(remote.settings.currentOccupancy);
        setOnlinePaymentEnabled(remote.settings.onlinePaymentEnabled);
        setOfflinePaymentEnabled(remote.settings.offlinePaymentEnabled);
        setWalletPaymentEnabled(remote.settings.walletPaymentEnabled);
        setAutoStageEnabled(remote.settings.autoStageEnabled);
        setStageDurations(remote.settings.stageDurations);
      }
    } catch (e) {
      console.warn('Failed loading app data from Supabase:', e);
    }

    try {
      const localSnapshot = backfillSnapshotRef.current;
      const localHasData =
        localSnapshot.orders.length > 0
        || localSnapshot.feedbacks.length > 0
        || Object.keys(localSnapshot.walletByEmail).length > 0
        || localSnapshot.walletTransactions.length > 0;
      const forceBackfill = !remoteHasData && localHasData;

      await backfillLegacyLocalData(
        {
          email: nextUser.email,
          role: nextUser.role,
          name: nextUser.name,
        },
        session.user.id ?? null,
        localSnapshot,
        { force: forceBackfill },
      );

      if (forceBackfill) {
        const refreshed = await loadRemoteAppData(nextUser.email, nextUser.role);
        if (refreshed.orders.length > 0) setOrders(refreshed.orders);
        if (refreshed.feedbacks.length > 0) setFeedbacks(refreshed.feedbacks);
        if (Object.keys(refreshed.walletByEmail).length > 0) setWalletByEmail(refreshed.walletByEmail);
        if (Object.keys(refreshed.defaultPaymentByEmail).length > 0) setDefaultPaymentByEmail(refreshed.defaultPaymentByEmail);
        if (refreshed.walletTransactions.length > 0) setWalletTransactions(refreshed.walletTransactions);
      }
    } catch (e) {
      console.warn('Failed backfilling local data to Supabase:', e);
    }

    await refreshRegisteredUsers(nextUser.role);
    setDbSyncReady(true);
    setAuthLoading(false);
  }, [ensureProfile, refreshRegisteredUsers]);

  useEffect(() => {
    let isMounted = true;

    const bootstrapAuth = async () => {
      setAuthLoading(true);
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.warn('Failed getting auth session:', error.message);
      }
      if (isMounted) {
        await syncFromSession(data.session ?? null);
      }
    };

    void bootstrapAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      void syncFromSession(session);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [syncFromSession]);

  const applyRealtimeSnapshot = useCallback((snapshot: RealtimeSnapshot) => {
    if (!snapshot || snapshot.sourceId === realtimeSourceIdRef.current) return;
    if (snapshot.version <= lastAppliedVersionRef.current) return;

    isApplyingRemoteUpdateRef.current = true;
    lastAppliedVersionRef.current = snapshot.version;

    tokenCounter = snapshot.tokenCounter;
    setItems(snapshot.menuItems);
    setOrders(snapshot.orders.map(order => ({
      ...order,
      placedAt: toSafeDate(order.placedAt, new Date()),
      stageUpdatedAt: toSafeDate(order.stageUpdatedAt, toSafeDate(order.placedAt, new Date())),
    })));
    setFeedbacks(snapshot.feedbacks.map(feedback => ({ ...feedback, createdAt: new Date(feedback.createdAt) })));
    setCanteenCapacity(snapshot.canteenCapacity);
    setCurrentOccupancy(snapshot.currentOccupancy);
    setOnlinePaymentEnabled(snapshot.onlinePaymentEnabled);
    setOfflinePaymentEnabled(snapshot.offlinePaymentEnabled);
    setWalletPaymentEnabled(snapshot.walletPaymentEnabled ?? true);
    setAutoStageEnabled(snapshot.autoStageEnabled ?? true);
    setStageDurations(snapshot.stageDurations ?? DEFAULT_STAGE_DURATIONS);
    setWalletByEmail(snapshot.walletByEmail ?? {});
    setDefaultPaymentByEmail(snapshot.defaultPaymentByEmail ?? {});
    setWalletTransactions(
      (snapshot.walletTransactions ?? []).map(tx => ({ ...tx, createdAt: toSafeDate(tx.createdAt, new Date()) }))
    );

    try {
      localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, String(snapshot.tokenCounter));
    } catch (e) {
      console.warn('Failed to persist remote token counter:', e);
    }

    setTimeout(() => {
      isApplyingRemoteUpdateRef.current = false;
    }, 0);
  }, []);

  useEffect(() => {
    try {
      const rawSnapshot = localStorage.getItem(STORAGE_KEYS.REALTIME_SNAPSHOT);
      if (rawSnapshot) {
        const parsed = JSON.parse(rawSnapshot) as RealtimeSnapshot;
        applyRealtimeSnapshot(parsed);
      }
    } catch (e) {
      console.warn('Failed to load realtime snapshot:', e);
    }

    if (typeof BroadcastChannel !== 'undefined') {
      realtimeChannelRef.current = new BroadcastChannel('universal-bites-live-sync');
      realtimeChannelRef.current.onmessage = (event: MessageEvent<RealtimeSnapshot>) => {
        applyRealtimeSnapshot(event.data);
      };
    }

    try {
      supabaseRealtimeRef.current = supabase.channel('universal-bites-live-sync')
        .on('broadcast', { event: 'state-sync' }, ({ payload }: { payload: RealtimeSnapshot }) => {
          applyRealtimeSnapshot(payload);
        })
        .subscribe();
    } catch (e) {
      console.warn('Supabase realtime unavailable, using local sync only:', e);
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEYS.REALTIME_SNAPSHOT || !event.newValue) return;
      try {
        const snapshot = JSON.parse(event.newValue) as RealtimeSnapshot;
        applyRealtimeSnapshot(snapshot);
      } catch (e) {
        console.warn('Failed to parse realtime storage event:', e);
      }
    };

    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      realtimeChannelRef.current?.close();
      if (supabaseRealtimeRef.current) {
        supabase.removeChannel(supabaseRealtimeRef.current);
      }
    };
  }, [applyRealtimeSnapshot]);

  useEffect(() => {
    if (isApplyingRemoteUpdateRef.current) return;

    const snapshot: RealtimeSnapshot = {
      version: Date.now(),
      sourceId: realtimeSourceIdRef.current,
      tokenCounter,
      menuItems: items,
      orders: orders.map(order => ({
        ...order,
        placedAt: toSafeIso(order.placedAt, new Date()),
        stageUpdatedAt: toSafeIso(order.stageUpdatedAt, toSafeDate(order.placedAt, new Date())),
      })),
      feedbacks: feedbacks.map(feedback => ({ ...feedback, createdAt: feedback.createdAt.toISOString() })),
      canteenCapacity,
      currentOccupancy,
      onlinePaymentEnabled,
      offlinePaymentEnabled,
      walletPaymentEnabled,
      autoStageEnabled,
      stageDurations,
      walletByEmail,
      walletTransactions: walletTransactions.map(tx => ({ ...tx, createdAt: toSafeIso(tx.createdAt, new Date()) })),
      defaultPaymentByEmail,
    };

    lastAppliedVersionRef.current = snapshot.version;

    try {
      localStorage.setItem(STORAGE_KEYS.REALTIME_SNAPSHOT, JSON.stringify(snapshot));
    } catch (e) {
      console.warn('Failed to persist realtime snapshot:', e);
    }

    realtimeChannelRef.current?.postMessage(snapshot);
    if (supabaseRealtimeRef.current) {
      supabaseRealtimeRef.current.send({ type: 'broadcast', event: 'state-sync', payload: snapshot });
    }
  }, [
    items,
    orders,
    feedbacks,
    canteenCapacity,
    currentOccupancy,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
    autoStageEnabled,
    stageDurations,
    walletByEmail,
    walletTransactions,
    defaultPaymentByEmail,
  ]);

  useEffect(() => {
    if (!dbSyncReady || !user) return;
    if (isApplyingRemoteUpdateRef.current) return;

    let cancelled = false;

    const syncToSupabase = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (cancelled) return;

        const userId = data.user?.id ?? null;
        await upsertOrders(orders, userId, {
          email: user.email,
          role: user.role,
          name: user.name,
        });
        await replaceOrderItems(orders, {
          email: user.email,
          role: user.role,
          name: user.name,
        });
        await upsertFeedbacks(feedbacks, {
          email: user.email,
          role: user.role,
          name: user.name,
        });
        await upsertWalletAccounts(walletByEmail, defaultPaymentByEmail, {
          email: user.email,
          role: user.role,
          name: user.name,
        });
        await upsertWalletTransactions(walletTransactions, {
          email: user.email,
          role: user.role,
          name: user.name,
        });
        if (user.role === 'admin') {
          await upsertSettings({
            canteenCapacity,
            currentOccupancy,
            onlinePaymentEnabled,
            offlinePaymentEnabled,
            walletPaymentEnabled,
            autoStageEnabled,
            stageDurations,
          }, userId);
        }
      } catch (e) {
        console.warn('Failed syncing app data to Supabase:', e);
      }
    };

    void syncToSupabase();

    return () => {
      cancelled = true;
    };
  }, [
    dbSyncReady,
    user,
    orders,
    feedbacks,
    walletByEmail,
    defaultPaymentByEmail,
    walletTransactions,
    canteenCapacity,
    currentOccupancy,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
    autoStageEnabled,
    stageDurations,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.WALLET_TRANSACTIONS,
        JSON.stringify(walletTransactions.map(tx => ({ ...tx, createdAt: toSafeIso(tx.createdAt, new Date()) })))
      );
    } catch (e) {
      console.warn('Failed to persist wallet transactions:', e);
    }
  }, [walletTransactions]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme', themePreset);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(isDark));
      localStorage.setItem(STORAGE_KEYS.THEME_PRESET, themePreset);
    } catch (e) {
      console.warn('Failed to persist theme settings:', e);
    }
  }, [isDark, themePreset]);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch (e) {
      console.warn('Failed to persist cart:', e);
    }
  }, [cart]);

  // Persist orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.warn('Failed to persist orders:', e);
    }
  }, [orders]);

  // Persist token counter
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, tokenCounter.toString());
    } catch (e) {
      console.warn('Failed to persist token counter:', e);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) return 'not_found';

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (signInError) {
      return 'invalid_credentials';
    }

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      await supabase.auth.signOut();
      return 'not_found';
    }

    const profile = await ensureProfile(userData.user);
    if (!profile) {
      await supabase.auth.signOut();
      return 'not_found';
    }

    if (profile.approval_status === 'pending') {
      await supabase.auth.signOut();
      return 'pending_approval';
    }

    if (profile.approval_status === 'rejected') {
      await supabase.auth.signOut();
      return 'rejected';
    }

    const nextUser: User = {
      email: profile.email,
      name: profile.full_name,
      role: profile.role,
    };

    setUser(nextUser);
    await refreshRegisteredUsers(nextUser.role);
    return 'success';
  }, [ensureProfile, refreshRegisteredUsers]);

  const registerUser = useCallback(async (name: string, email: string, password: string): Promise<RegisterResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedName) {
      return { ok: false, message: 'Name is required.' };
    }
    if (!emailRegex.test(normalizedEmail)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { name: normalizedName },
      },
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    if (!data.user) {
      return { ok: false, message: 'Sign-up did not return a user. Please try again.' };
    }

    await supabase.auth.signOut();

    if (user?.role === 'admin') {
      await refreshRegisteredUsers('admin');
    }

    return { ok: true, message: 'Registration submitted. Wait for admin approval before login.' };
  }, [refreshRegisteredUsers, user?.role]);

  const approveUser = useCallback(async (email: string) => {
    if (user?.role !== 'admin') return;

    const { error } = await supabase
      .from('profiles')
      .update({ approval_status: 'approved' })
      .eq('email', email.toLowerCase());

    if (error) {
      console.warn('Failed to approve user:', error.message);
      return;
    }

    await refreshRegisteredUsers('admin');
  }, [refreshRegisteredUsers, user?.role]);

  const rejectUser = useCallback(async (email: string) => {
    if (user?.role !== 'admin') return;

    const { error } = await supabase
      .from('profiles')
      .update({ approval_status: 'rejected' })
      .eq('email', email.toLowerCase());

    if (error) {
      console.warn('Failed to reject user:', error.message);
      return;
    }

    await refreshRegisteredUsers('admin');
  }, [refreshRegisteredUsers, user?.role]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRegisteredUsers([]);
    setCart([]);
  }, []);

  const addToCart = useCallback((item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart(prev => prev.filter(c => c.item.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, qty: number) => {
    if (qty <= 0) return removeFromCart(itemId);
    setCart(prev => prev.map(c => c.item.id === itemId ? { ...c, quantity: qty } : c));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  const pushRoleNotification = useCallback((scope: 'admin' | 'student' | 'all', message: string) => {
    if (!user) return;
    if (scope !== 'all' && user.role !== scope) return;
    const prefix = scope === 'all' ? '[ALL]' : scope === 'admin' ? '[ADMIN]' : '[STUDENT]';
    setNotifications(prev => [...prev, `${prefix} ${message}`]);
  }, [user]);

  const placeOrder = useCallback((paymentMode: PaymentMode, couponCode?: string, pickupSlot?: string) => {
    if (cart.length === 0) return null;
    if (!user) return null;

    if (paymentMode === 'online' && !onlinePaymentEnabled) return null;
    if (paymentMode === 'offline' && !offlinePaymentEnabled) return null;
    if (paymentMode === 'wallet' && !walletPaymentEnabled) return null;

    let subtotal = cart.reduce((s, c) => s + c.item.price * c.quantity, 0);
    let discount = 0;
    if (couponCode) {
      const coupon = coupons.find(c => c.code === couponCode);
      if (coupon && subtotal >= coupon.minOrder) {
        discount = coupon.type === 'percent' ? subtotal * coupon.discount / 100 : coupon.discount;
      }
    }
    const token = ++tokenCounter;
    try {
      localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, tokenCounter.toString());
    } catch (e) {
      console.warn('Failed to persist token counter:', e);
    }
    const activeOrders = orders.filter(o => o.status === 'preparing').length;
    const finalTotal = subtotal - discount;

    if (paymentMode === 'wallet') {
      const balance = walletByEmail[user.email] ?? 0;
      if (balance < finalTotal) return null;

      setWalletByEmail(prev => ({ ...prev, [user.email]: Math.max(0, (prev[user.email] ?? 0) - finalTotal) }));
      setWalletTransactions(prev => [
        {
          id: `wallet-${Date.now()}`,
          type: 'debit',
          amount: finalTotal,
          reason: 'Order payment',
          createdAt: new Date(),
          userEmail: user.email,
        },
        ...prev,
      ]);
    }

    const order: Order = {
      id: `order-${Date.now()}`,
      items: [...cart],
      total: finalTotal,
      status: 'pending',
      tokenNumber: token,
      queuePosition: activeOrders + 1,
      estimatedTime: 10 + activeOrders * 3,
      placedAt: new Date(),
      stageUpdatedAt: new Date(),
      paymentMode,
      couponApplied: couponCode,
      discount,
      orderedForName: user.name,
      orderedForEmail: user.email,
      placedByRole: user.role,
      pickupSlot,
    };
    setOrders(prev => [...prev, order]);
    setNewOrderEvents(c => c + 1);
    pushRoleNotification('admin', `New order #${order.tokenNumber} ${pickupSlot ? `for ${pickupSlot}` : 'placed'}.`);
    setCart([]);
    return order;
  }, [
    cart,
    orders,
    user,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
    walletByEmail,
    pushRoleNotification,
  ]);

  const placeAdminOrder = useCallback((input: {
    items: CartItem[];
    paymentMode: PaymentMode;
    orderedForName: string;
    orderedForEmail: string;
  }) => {
    if (user?.role !== 'admin') return { ok: false, message: 'Only admin can create manual orders.' };
    if (input.items.length === 0) return { ok: false, message: 'Please add items first.' };
    if (!input.orderedForName.trim() || !input.orderedForEmail.trim()) {
      return { ok: false, message: 'Student name and email are required.' };
    }

    const normalizedEmail = input.orderedForEmail.trim().toLowerCase();
    const subtotal = input.items.reduce((s, c) => s + c.item.price * c.quantity, 0);

    if (input.paymentMode === 'online' && !onlinePaymentEnabled) return { ok: false, message: 'Online payment is disabled.' };
    if (input.paymentMode === 'offline' && !offlinePaymentEnabled) return { ok: false, message: 'Cash payment is disabled.' };
    if (input.paymentMode === 'wallet') {
      if (!walletPaymentEnabled) return { ok: false, message: 'Wallet payment is disabled.' };
      const balance = walletByEmail[normalizedEmail] ?? 0;
      if (balance < subtotal) return { ok: false, message: 'Insufficient wallet balance for selected user.' };

      setWalletByEmail(prev => ({ ...prev, [normalizedEmail]: Math.max(0, (prev[normalizedEmail] ?? 0) - subtotal) }));
      setWalletTransactions(prev => [
        {
          id: `wallet-${Date.now()}`,
          type: 'debit',
          amount: subtotal,
          reason: 'Admin created order',
          createdAt: new Date(),
          userEmail: normalizedEmail,
        },
        ...prev,
      ]);
    }

    const token = ++tokenCounter;
    const activeOrders = orders.filter(o => ['preparing', 'cooking', 'packing'].includes(o.status)).length;
    const order: Order = {
      id: `order-${Date.now()}`,
      items: [...input.items],
      total: subtotal,
      status: 'pending',
      tokenNumber: token,
      queuePosition: activeOrders + 1,
      estimatedTime: 10 + activeOrders * 3,
      placedAt: new Date(),
      stageUpdatedAt: new Date(),
      paymentMode: input.paymentMode,
      discount: 0,
      orderedForName: input.orderedForName.trim(),
      orderedForEmail: normalizedEmail,
      placedByRole: 'admin',
    };

    try {
      localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, tokenCounter.toString());
    } catch (e) {
      console.warn('Failed to persist token counter:', e);
    }

    setOrders(prev => [...prev, order]);
    setNewOrderEvents(c => c + 1);
    pushRoleNotification('all', `New admin order created for ${order.orderedForName} (#${order.tokenNumber}).`);
    return { ok: true, order };
  }, [
    user?.role,
    orders,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
    walletByEmail,
    pushRoleNotification,
  ]);

  const updateOrderStatus = useCallback((orderId: string, status: Order['status']) => {
    setOrders(prev => {
      const preparingCount = prev.filter(o => o.status === 'preparing').length;

      return prev.map(o => {
        if (o.id !== orderId) return o;

        if (status === 'preparing' && o.status === 'pending') {
          pushRoleNotification('student', `Order #${o.tokenNumber} has been approved and is now being prepared.`);
        }

        if (status === 'rejected' && o.status !== 'rejected') {
          pushRoleNotification('student', `Order #${o.tokenNumber} was rejected by admin. Please place a new order.`);
        }

        if (status === 'ready') {
          pushRoleNotification('student', `Order #${o.tokenNumber} is ready for pickup! 🎉`);
          setOrderReadyEvents(c => c + 1);
        }

        if (status === 'preparing' && o.status === 'pending') {
          return {
            ...o,
            status,
            queuePosition: preparingCount + 1,
            estimatedTime: 10 + preparingCount * 3,
            stageUpdatedAt: new Date(),
          };
        }

        return { ...o, status, stageUpdatedAt: new Date() };
      });
    });
  }, [pushRoleNotification]);

  useEffect(() => {
    if (!autoStageEnabled) return;

    const interval = setInterval(() => {
      const now = Date.now();
      setOrders(prev => prev.map(order => {
        const elapsed = now - order.stageUpdatedAt.getTime();

        if (order.status === 'preparing' && elapsed > stageDurations.preparing * 60_000) {
          return { ...order, status: 'cooking', stageUpdatedAt: new Date(now) };
        }
        if (order.status === 'cooking' && elapsed > stageDurations.cooking * 60_000) {
          return { ...order, status: 'packing', stageUpdatedAt: new Date(now) };
        }
        if (order.status === 'packing' && elapsed > stageDurations.packing * 60_000) {
          pushRoleNotification('student', `Order #${order.tokenNumber} is ready for pickup! 🎉`);
          setOrderReadyEvents(c => c + 1);
          return { ...order, status: 'ready', stageUpdatedAt: new Date(now) };
        }
        return order;
      }));
    }, 20000);

    return () => clearInterval(interval);
  }, [autoStageEnabled, pushRoleNotification, stageDurations]);

  const addFeedback = useCallback((message: string, type: 'feedback' | 'suggestion', suggestedPrice?: number, suggestedCategory?: 'breakfast' | 'lunch' | 'snacks' | 'beverages') => {
    if (!user) return;
    setFeedbacks(prev => [...prev, {
      id: `fb-${Date.now()}`,
      userId: user.email,
      userName: user.name,
      message,
      type,
      suggestedPrice,
      suggestedCategory,
      createdAt: new Date(),
      status: 'pending',
    }]);
  }, [user]);

  const updateFeedbackStatus = useCallback((id: string, status: Feedback['status']) => {
    setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status } : f));
  }, []);

  const addReview = useCallback((orderId: string, rating: number, review: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, rating, review } : o));
  }, []);

  const toggleTheme = useCallback(() => setIsDark(d => !d), []);

  const clearNotification = useCallback((index: number) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  }, []);

  const walletBalance = user ? walletByEmail[user.email] ?? 0 : 0;

  const topUpWallet = useCallback((amount: number) => {
    if (!user || !Number.isFinite(amount) || amount <= 0) return;

    const normalized = Math.round(amount);
    setWalletByEmail(prev => ({ ...prev, [user.email]: (prev[user.email] ?? 0) + normalized }));
    setWalletTransactions(prev => [
      {
        id: `wallet-${Date.now()}`,
        type: 'credit',
        amount: normalized,
        reason: 'Wallet top-up',
        createdAt: new Date(),
        userEmail: user.email,
      },
      ...prev,
    ]);
  }, [user]);

  const userDefaultPaymentMode = user ? defaultPaymentByEmail[user.email] ?? 'online' : 'online';

  const setUserDefaultPaymentMode = useCallback((mode: PaymentMode) => {
    if (!user) return;
    setDefaultPaymentByEmail(prev => ({ ...prev, [user.email]: mode }));
  }, [user]);

  const getRecommendedItems = useCallback(() => {
    if (!user) return items.slice(0, 6);

    const myOrders = orders.filter(o => o.orderedForEmail === user.email);
    const categoryCounts = myOrders.reduce<Record<string, number>>((acc, order) => {
      order.items.forEach(ci => {
        acc[ci.item.category] = (acc[ci.item.category] ?? 0) + ci.quantity;
      });
      return acc;
    }, {});

    const favoriteCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!favoriteCategory) {
      return items.filter(i => i.isDailySpecial).slice(0, 6);
    }
    return items.filter(i => i.category === favoriteCategory).slice(0, 6);
  }, [items, orders, user]);

  const joinWaitlist = useCallback((itemId: string) => {
    setWaitlistCountByItem(prev => ({ ...prev, [itemId]: (prev[itemId] ?? 0) + 1 }));
  }, []);

  const addCustomOffer = useCallback((offer: CustomOffer) => {
    setCustomOffers(prev => {
      const exists = prev.some(o => o.code.toUpperCase() === offer.code.toUpperCase());
      if (exists) {
        return prev.map(o => o.code.toUpperCase() === offer.code.toUpperCase() ? { ...offer, code: offer.code.toUpperCase() } : o);
      }
      return [...prev, { ...offer, code: offer.code.toUpperCase() }];
    });
  }, []);

  const toggleCustomOffer = useCallback((code: string, active: boolean) => {
    setCustomOffers(prev => prev.map(o => o.code.toUpperCase() === code.toUpperCase() ? { ...o, active } : o));
  }, []);

  const removeCustomOffer = useCallback((code: string) => {
    setCustomOffers(prev => prev.filter(o => o.code.toUpperCase() !== code.toUpperCase()));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_OFFERS, JSON.stringify(customOffers));
    } catch {
      // no-op
    }
  }, [customOffers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WAITLIST_BY_ITEM, JSON.stringify(waitlistCountByItem));
    } catch {
      // no-op
    }
  }, [waitlistCountByItem]);

  return (
    <AppContext.Provider value={{
      authLoading, user, login, registerUser, registeredUsers, approveUser, rejectUser, logout, menuItems: items, setMenuItems: setItems,
      cart, addToCart, removeFromCart, updateQuantity, clearCart,
      orders, placeOrder, placeAdminOrder, updateOrderStatus,
      feedbacks, addFeedback, updateFeedbackStatus, addReview,
      isDark, toggleTheme, themePreset, setThemePreset,
      canteenCapacity, setCanteenCapacity, currentOccupancy, setCurrentOccupancy,
      notifications, clearNotification, orderReadyEvents, newOrderEvents,
      onlinePaymentEnabled, setOnlinePaymentEnabled,
      offlinePaymentEnabled, setOfflinePaymentEnabled,
      walletPaymentEnabled, setWalletPaymentEnabled,
      autoStageEnabled, setAutoStageEnabled,
      stageDurations, setStageDurations,
      walletBalance,
      walletTransactions: user ? walletTransactions.filter(tx => tx.userEmail === user.email) : [],
      topUpWallet,
      userDefaultPaymentMode,
      setUserDefaultPaymentMode,
      getRecommendedItems,
      joinWaitlist,
      waitlistCountByItem,
      customOffers,
      addCustomOffer,
      toggleCustomOffer,
      removeCustomOffer,
    }}>
      {children}
    </AppContext.Provider>
  );
};
