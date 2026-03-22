import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import MenuCard from '@/components/MenuCard';
import { AdvancedSearch, AdvancedSearchFilters } from '@/components/AdvancedSearch';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, Users, Leaf, Tag, Copy, Check, Sparkles, ArrowRight, Sliders } from 'lucide-react';
import { coupons } from '@/data/menuData';
import type { MenuItem } from '@/data/menuData';

const categories = ['all', 'breakfast', 'lunch', 'snacks', 'beverages'] as const;
const categoryEmoji: Record<string, string> = {
  all: '🍽',
  breakfast: '🌅',
  lunch: '🍛',
  snacks: '🍟',
  beverages: '🥤',
};

const MenuPage = () => {
  const { menuItems, canteenCapacity, currentOccupancy, getRecommendedItems, joinWaitlist, waitlistCountByItem } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedSearchFilters>({
    priceRange: [0, 200],
    calorieRange: [0, 600],
    selectedDietary: [],
    searchName: '',
    sortBy: 'name',
  });

  const occupancyPct = Math.round((currentOccupancy / canteenCapacity) * 100);
  const occupancyColor = occupancyPct > 80 ? 'text-destructive' : occupancyPct > 50 ? 'text-warning' : 'text-canteen-green';

  const filtered = useMemo(() => {
    let list = [...menuItems];

    list = list.filter(item => item.price >= advancedFilters.priceRange[0] && item.price <= advancedFilters.priceRange[1]);
    list = list.filter(item => item.calories >= advancedFilters.calorieRange[0] && item.calories <= advancedFilters.calorieRange[1]);

    if (advancedFilters.searchName.trim()) {
      const query = advancedFilters.searchName.toLowerCase();
      list = list.filter(item => item.name.toLowerCase().includes(query));
    }

    const wantsVeg = advancedFilters.selectedDietary.includes('veg');
    const wantsNonVeg = advancedFilters.selectedDietary.includes('nonveg');
    const wantsSpecial = advancedFilters.selectedDietary.includes('special');

    if (wantsVeg !== wantsNonVeg) {
      list = list.filter(item => (wantsVeg ? item.isVeg : !item.isVeg));
    }

    if (wantsSpecial) {
      list = list.filter(item => item.isDailySpecial);
    }

    if (category !== 'all') {
      list = list.filter(item => item.category === category);
    }

    if (vegOnly) {
      list = list.filter(item => item.isVeg);
    }

    if (search.trim()) {
      const query = search.toLowerCase();
      list = list.filter(item => item.name.toLowerCase().includes(query));
    }

    if (advancedFilters.sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (advancedFilters.sortBy === 'price-low') list.sort((a, b) => a.price - b.price);
    if (advancedFilters.sortBy === 'price-high') list.sort((a, b) => b.price - a.price);
    if (advancedFilters.sortBy === 'calories') list.sort((a, b) => a.calories - b.calories);
    if (advancedFilters.sortBy === 'protein') list.sort((a, b) => b.protein - a.protein);

    return list;
  }, [menuItems, advancedFilters, category, vegOnly, search]);

  const recommendedItems = useMemo(() => getRecommendedItems(), [getRecommendedItems]);

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleOpenDetails = (item: MenuItem) => {
    setSelectedItem(item);
  };

  return (
    <div className="container py-6 px-4">
      {/* Hero Coupons Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="mb-8 relative overflow-hidden rounded-2xl gradient-hero p-[1px]"
      >
        <div className="bg-card/95 backdrop-blur-xl rounded-2xl p-5 relative overflow-hidden">
          {/* Animated mesh background */}
          <div className="absolute inset-0 gradient-mesh opacity-50 animate-gradient-shift" style={{ backgroundSize: '200% 200%' }} />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Tag className="w-5 h-5 text-primary" />
              </motion.div>
              <h2 className="font-display text-lg text-gradient">Offers & Coupons</h2>
              <motion.div
                animate={{ x: [0, 6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </motion.div>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
              {coupons.map((coupon, i) => (
                <motion.div
                  key={coupon.code}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="min-w-[190px] glass rounded-xl p-3 flex-shrink-0 cursor-pointer border border-primary/15 hover:border-primary/30 transition-all hover:shadow-md group"
                  onClick={() => handleCopyCoupon(coupon.code)}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono font-bold text-xs text-primary tracking-wider bg-primary/10 px-2 py-0.5 rounded-md">
                      {coupon.code}
                    </span>
                    <AnimatePresence mode="wait">
                      {copiedCode === coupon.code ? (
                        <motion.div
                          key="check"
                          initial={{ scale: 0, rotate: -90 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                        >
                          <Check className="w-4 h-4 text-canteen-green" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="copy"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="opacity-50 group-hover:opacity-100 transition-opacity"
                        >
                          <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="text-xs text-card-foreground font-semibold">{coupon.description}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Min order: ₹{coupon.minOrder}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Space availability with animated bar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring' }}
        className="mb-6 p-4 glass rounded-xl flex items-center justify-between card-elevated"
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Users className="w-5 h-5 text-muted-foreground" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold">Canteen Space</p>
            <p className="text-xs text-muted-foreground">{currentOccupancy}/{canteenCapacity} seats occupied</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-36 h-2.5 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full gradient-primary"
              initial={{ width: 0 }}
              animate={{ width: `${occupancyPct}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            />
          </div>
          <motion.span
            key={occupancyPct}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className={`text-sm font-bold ${occupancyColor}`}
          >
            {occupancyPct}%
          </motion.span>
        </div>
      </motion.div>

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Search your cravings..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 h-11 rounded-xl border-border/50 focus:border-primary/50 transition-all bg-card/80 backdrop-blur-sm"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setVegOnly(!vegOnly)}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-300 ${
            vegOnly
              ? 'bg-canteen-green text-canteen-green-foreground border-canteen-green shadow-md glow-success'
              : 'bg-card text-card-foreground border-border/50 hover:border-canteen-green/50'
          }`}
        >
          <Leaf className="w-4 h-4" /> Veg Only
        </motion.button>
        <Button
          onClick={() => setAdvancedSearchOpen(true)}
          variant="outline"
          className="gap-2"
        >
          <Sliders className="w-4 h-4" />
          Advanced
        </Button>
      </motion.div>

      <AdvancedSearch
        filters={advancedFilters}
        onFiltersChange={setAdvancedFilters}
        onApply={() => setAdvancedSearchOpen(false)}
        onReset={() => {
          setAdvancedFilters({
            priceRange: [0, 200],
            calorieRange: [0, 600],
            selectedDietary: [],
            searchName: '',
            sortBy: 'name',
          });
        }}
        isOpen={advancedSearchOpen}
        onClose={() => setAdvancedSearchOpen(false)}
      />

      {/* Categories with animated indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide"
      >
        {categories.map((cat, i) => (
          <motion.div
            key={cat}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
          >
            <Badge
              variant={category === cat ? 'default' : 'outline'}
              className={`cursor-pointer capitalize text-sm px-4 py-2 transition-all duration-300 ${
                category === cat
                  ? 'gradient-primary text-primary-foreground border-0 shadow-md glow-primary'
                  : 'hover:bg-primary/5 hover:border-primary/30'
              }`}
              onClick={() => setCategory(cat)}
            >
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="inline-flex items-center gap-1"
              >
                {categoryEmoji[cat]} {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </motion.span>
            </Badge>
          </motion.div>
        ))}
      </motion.div>

      {/* Daily Specials with enhanced styling */}
      <AnimatePresence>
        {category === 'all' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 mb-4">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-5 h-5 text-accent" />
              </motion.div>
              <h2 className="font-display text-xl text-gradient">Today's Specials</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {menuItems.filter(i => i.isDailySpecial).map((item, idx) => (
                <MenuCard key={item.id} item={item} index={idx} onViewDetails={handleOpenDetails} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {category === 'all' && recommendedItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="font-display text-xl text-gradient">Recommended For You</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommendedItems.map((item, idx) => (
              <MenuCard key={`recommended-${item.id}`} item={item} index={idx} onViewDetails={handleOpenDetails} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Menu Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="font-display text-xl mb-4 flex items-center gap-2">
          {category === 'all' ? (
            <>Full Menu <Badge variant="outline" className="text-xs font-normal">{filtered.length} items</Badge></>
          ) : (
            <>{categoryEmoji[category]} {category.charAt(0).toUpperCase() + category.slice(1)} <Badge variant="outline" className="text-xs font-normal">{filtered.length} items</Badge></>
          )}
        </h2>

        <AnimatePresence mode="wait">
          <motion.div
            key={category + (vegOnly ? '-veg' : '') + search}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5"
          >
            {filtered.map((item, idx) => (
              <MenuCard key={item.id} item={item} index={idx} onViewDetails={handleOpenDetails} />
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="text-5xl mb-3 animate-float">🔍</div>
            <p className="text-muted-foreground font-semibold">No items found</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Try a different search or category</p>
          </motion.div>
        )}
      </motion.div>

      <Dialog open={Boolean(selectedItem)} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-xl">
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {selectedItem.name}
                  <Badge variant="outline" className="capitalize">
                    {selectedItem.category}
                  </Badge>
                  {selectedItem.isDailySpecial && (
                    <Badge className="gradient-hero text-primary-foreground border-0">Daily Special</Badge>
                  )}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="relative h-56 overflow-hidden rounded-xl">
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 rounded-md bg-black/60 px-3 py-1 text-lg font-bold text-white">
                    ₹{selectedItem.price}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  {selectedItem.description}
                </p>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Calories</p>
                    <p className="text-base font-semibold">{selectedItem.calories}</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Protein</p>
                    <p className="text-base font-semibold">{selectedItem.protein}g</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Fats</p>
                    <p className="text-base font-semibold">{selectedItem.fats}g</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Type</p>
                    <p className="text-base font-semibold">{selectedItem.isVeg ? 'Veg' : 'Non-Veg'}</p>
                  </div>
                </div>

                {!selectedItem.available && (
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="destructive">Currently unavailable</Badge>
                    <Button
                      variant="outline"
                      onClick={() => joinWaitlist(selectedItem.id)}
                    >
                      Join Waitlist ({waitlistCountByItem[selectedItem.id] ?? 0})
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MenuPage;
