import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: 'breakfast' | 'lunch' | 'snacks' | 'beverages';
  available: boolean;
  image: string | null;
  calories: number | null;
  protein: number | null;
  fats: number | null;
  isVeg: boolean;
  isDailySpecial: boolean;
  description: string | null;
};

/**
 * Convert Supabase menu_items row to app MenuItem format
 */
export function toMenuItem(row: Database['public']['Tables']['menu_items']['Row']): MenuItem {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    category: row.category as 'breakfast' | 'lunch' | 'snacks' | 'beverages',
    available: row.available,
    image: row.image,
    calories: row.calories,
    protein: row.protein,
    fats: row.fats,
    isVeg: row.is_veg,
    isDailySpecial: row.is_daily_special,
    description: row.description,
  };
}

/**
 * Convert app MenuItem to Supabase insert format
 */
export function toMenuItemRow(item: MenuItem): Database['public']['Tables']['menu_items']['Insert'] {
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    category: item.category,
    available: item.available,
    image: item.image,
    calories: item.calories,
    protein: item.protein,
    fats: item.fats,
    is_veg: item.isVeg,
    is_daily_special: item.isDailySpecial,
    description: item.description,
  };
}

/**
 * Load all menu items from Supabase
 */
export async function loadMenuItems(): Promise<MenuItem[]> {
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('category', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      console.warn('Failed to load menu items from Supabase:', error.message);
      return [];
    }

    return (data || []).map(toMenuItem);
  } catch (err) {
    console.warn('Error loading menu items:', err);
    return [];
  }
}

/**
 * Backfill menu items from static data (one-time operation)
 */
export async function backfillMenuItems(items: MenuItem[]): Promise<void> {
  const rows = items.map(toMenuItemRow);
  
  try {
    // Upsert in batches of 50 to avoid payload limits
    const batchSize = 50;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const { error } = await supabase
        .from('menu_items')
        .upsert(batch, { onConflict: 'id' });
      
      if (error) {
        console.warn(`Failed to backfill menu items batch ${i / batchSize + 1}:`, error.message);
      }
    }
  } catch (err) {
    console.warn('Error backfilling menu items:', err);
  }
}

/**
 * Upsert multiple menu items (for bulk operations)
 */
export async function upsertMenuItems(items: MenuItem[]): Promise<MenuItem[]> {
  const rows = items.map(toMenuItemRow);
  
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .upsert(rows, { onConflict: 'id' })
      .select();

    if (error) {
      console.warn('Failed to upsert menu items:', error.message);
      return [];
    }

    return (data || []).map(toMenuItem);
  } catch (err) {
    console.warn('Error upserting menu items:', err);
    return [];
  }
}

/**
 * Update a single menu item (admin only)
 */
export async function updateMenuItem(
  itemId: string,
  updates: Partial<MenuItem>
): Promise<MenuItem | null> {
  const updateData: Database['public']['Tables']['menu_items']['Update'] = {};
  
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.price !== undefined) updateData.price = updates.price;
  if (updates.category !== undefined) updateData.category = updates.category;
  if (updates.available !== undefined) updateData.available = updates.available;
  if (updates.image !== undefined) updateData.image = updates.image;
  if (updates.calories !== undefined) updateData.calories = updates.calories;
  if (updates.protein !== undefined) updateData.protein = updates.protein;
  if (updates.fats !== undefined) updateData.fats = updates.fats;
  if (updates.isVeg !== undefined) updateData.is_veg = updates.isVeg;
  if (updates.isDailySpecial !== undefined) updateData.is_daily_special = updates.isDailySpecial;
  if (updates.description !== undefined) updateData.description = updates.description;

  try {
    const { data, error } = await supabase
      .from('menu_items')
      .update(updateData)
      .eq('id', itemId)
      .select()
      .single();

    if (error) {
      console.warn('Failed to update menu item:', error.message);
      return null;
    }

    return data ? toMenuItem(data) : null;
  } catch (err) {
    console.warn('Error updating menu item:', err);
    return null;
  }
}

/**
 * Add a new menu item (admin only)
 */
export async function addMenuItem(item: MenuItem): Promise<MenuItem | null> {
  const row = toMenuItemRow(item);
  
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .insert([row])
      .select()
      .single();

    if (error) {
      console.warn('Failed to add menu item:', error.message);
      return null;
    }

    return data ? toMenuItem(data) : null;
  } catch (err) {
    console.warn('Error adding menu item:', err);
    return null;
  }
}

/**
 * Delete a menu item (admin only)
 */
export async function deleteMenuItem(itemId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      console.warn('Failed to delete menu item:', error.message);
      return false;
    }

    return true;
  } catch (err) {
    console.warn('Error deleting menu item:', err);
    return false;
  }
}
