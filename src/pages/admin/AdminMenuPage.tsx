import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { addMenuItem, updateMenuItem, deleteMenuItem, type MenuItem } from '@/lib/supabaseMenuSync';

const emptyItem = {
  name: '', price: 0, category: 'breakfast' as const, available: true, image: '', calories: 0, protein: 0, fats: 0, isVeg: true, isDailySpecial: false, description: '',
};

const AdminMenuPage = () => {
  const { menuItems, setMenuItems } = useApp();
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<Omit<MenuItem, 'id'>>(emptyItem);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const openAdd = () => { setEditing(null); setForm(emptyItem); setDialogOpen(true); };
  const openEdit = (item: MenuItem) => { setEditing(item); setForm({ ...item }); setDialogOpen(true); };

  const save = async () => {
    if (!form.name || !form.price) {
      toast({ title: 'Error', description: 'Name and price are required', variant: 'destructive' });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const result = await updateMenuItem(editing.id, form);
        if (result) {
          setMenuItems(prev => prev.map(i => i.id === editing.id ? result : i));
          toast({ title: 'Success', description: 'Item updated in database' });
        } else {
          toast({ title: 'Error', description: 'Failed to update item', variant: 'destructive' });
        }
      } else {
        const newId = `item-${Date.now()}`;
        const newItem: MenuItem = { ...form, id: newId };
        const result = await addMenuItem(newItem);
        if (result) {
          setMenuItems(prev => [...prev, result]);
          toast({ title: 'Success', description: 'Item added to database' });
        } else {
          toast({ title: 'Error', description: 'Failed to add item', variant: 'destructive' });
        }
      }
      setDialogOpen(false);
    } catch (err) {
      console.error('Error saving item:', err);
      toast({ title: 'Error', description: 'Failed to save item', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    
    try {
      const success = await deleteMenuItem(id);
      if (success) {
        setMenuItems(prev => prev.filter(i => i.id !== id));
        toast({ title: 'Success', description: 'Item deleted from database' });
      } else {
        toast({ title: 'Error', description: 'Failed to delete item', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Error deleting item:', err);
      toast({ title: 'Error', description: 'Failed to delete item', variant: 'destructive' });
    }
  };

  const toggleAvail = async (id: string, currentAvailable: boolean) => {
    try {
      const item = menuItems.find(i => i.id === id);
      if (!item) return;
      
      const result = await updateMenuItem(id, { available: !currentAvailable });
      if (result) {
        setMenuItems(prev => prev.map(i => i.id === id ? result : i));
      }
    } catch (err) {
      console.error('Error toggling availability:', err);
      toast({ title: 'Error', description: 'Failed to toggle availability', variant: 'destructive' });
    }
  };

  const toggleSpecial = async (id: string, currentSpecial: boolean) => {
    try {
      const item = menuItems.find(i => i.id === id);
      if (!item) return;
      
      const result = await updateMenuItem(id, { isDailySpecial: !currentSpecial });
      if (result) {
        setMenuItems(prev => prev.map(i => i.id === id ? result : i));
      }
    } catch (err) {
      console.error('Error toggling daily special:', err);
      toast({ title: 'Error', description: 'Failed to toggle daily special', variant: 'destructive' });
    }
  };

  return (
    <div className="container py-6 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-gradient">Manage Menu</h1>
        <Button onClick={openAdd} className="gradient-primary text-primary-foreground gap-2"><Plus className="w-4 h-4" /> Add Item</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuItems.map((item, i) => (
          <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
            <Card className={`${!item.available ? 'opacity-60' : ''}`}>
              <CardContent className="p-3 flex gap-3">
                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <h3 className="font-semibold text-sm truncate">{item.name}</h3>
                    {item.isDailySpecial && <Sparkles className="w-3 h-3 text-accent" />}
                  </div>
                  <p className="text-sm text-gradient font-bold">₹{item.price}</p>
                  <Badge variant="outline" className="text-xs capitalize">{item.category}</Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <Switch checked={item.available} onCheckedChange={() => toggleAvail(item.id, item.available)} />
                  <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => openEdit(item)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="icon" className="w-7 h-7 text-destructive" onClick={() => remove(item.id, item.name)}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Item' : 'Add New Item'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Masala Dosa" /></div>
            <div><Label>Price (₹)</Label><Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: +e.target.value }))} placeholder="50" /></div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v as MenuItem['category'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="snacks">Snacks</SelectItem>
                  <SelectItem value="beverages">Beverages</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Image URL</Label><Input value={form.image} onChange={e => setForm(f => ({ ...f, image: e.target.value }))} placeholder="https://..." /></div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Short description" /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><Label>Calories</Label><Input type="number" value={form.calories} onChange={e => setForm(f => ({ ...f, calories: +e.target.value }))} placeholder="250" /></div>
              <div><Label>Protein (g)</Label><Input type="number" value={form.protein} onChange={e => setForm(f => ({ ...f, protein: +e.target.value }))} placeholder="6" /></div>
              <div><Label>Fats (g)</Label><Input type="number" value={form.fats} onChange={e => setForm(f => ({ ...f, fats: +e.target.value }))} placeholder="8" /></div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2"><Switch checked={form.isVeg} onCheckedChange={v => setForm(f => ({ ...f, isVeg: v }))} /><Label>Vegetarian</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isDailySpecial} onCheckedChange={v => setForm(f => ({ ...f, isDailySpecial: v }))} /><Label>Daily Special</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.available} onCheckedChange={v => setForm(f => ({ ...f, available: v }))} /><Label>Available</Label></div>
            </div>
            <Button onClick={save} disabled={saving} className="w-full gradient-primary text-primary-foreground gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminMenuPage;
