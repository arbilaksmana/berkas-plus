// ============================================================
// DB Layer — Auto-switches between Supabase and Demo mode
// ============================================================

import { isDemoMode } from './demo.js';
import * as demoDb from './demo.js';
import * as realDb from './db.real.js';

const db = isDemoMode ? demoDb : realDb;

export const getAllSpareparts = db.getAllSpareparts;
export const getSpareparts = db.getSpareparts;
export const getSparepartById = db.getSparepartById;
export const createSparepart = db.createSparepart;
export const updateSparepart = db.updateSparepart;
export const deleteSparepart = db.deleteSparepart;
export const getDashboardStats = db.getDashboardStats;
export const getOrders = db.getOrders;
export const createOrder = db.createOrder;
export const updateOrderStatus = db.updateOrderStatus;
export const getCabangList = db.getCabangList;
export const onSparepartChange = db.onSparepartChange;
export const onOrderChange = db.onOrderChange;

// Re-export getGroupedStats (only in real mode, fallback for demo)
export const getGroupedStats = db.getGroupedStats || (async () => []);
