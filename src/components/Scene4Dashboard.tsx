import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, RotateCcw, TrendingUp, ChefHat, Clock, Users, X } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Separator } from './ui/separator';

const TODAY = new Date('2025-10-22');

interface CookingSummary {
  recipeName: string;
  usedItems: Array<{
    id: number;
    name: string;
    emoji: string;
    storageTip: string;
    storageDuration: string;
    wasteItem: string;
    wasteBin: string;
    wasteBinColor: string;
  }>;
  calories: number;
  co2SavedKg: number;
  streak: number;
  recipeEmoji?: string;
  recipeStorageTip?: string;
  recipeStorageDuration?: string;
  totalCo2SavedKg?: number;
}
interface InventoryItem {
  id: number;
  name: string;
  emoji: string;
  quantity: number;
  expiry: string;
  daysLeft: number;
  shelf: number;
  wasteInfo: {
    item: string;
    bin: string;
    binColor: string;
  };
}

const INVENTORY_ITEMS: InventoryItem[] = [
  { id: 1,  name: 'Whole Milk', emoji: '🥛', quantity: 1, expiry: '2025-10-28', daysLeft: 6, shelf: 1,
    wasteInfo: { item: 'Milk carton', bin: 'Recyclable', binColor: 'text-blue-600' } },
  { id: 2,  name: 'Greek Yogurt', emoji: '🥣', quantity: 2, expiry: '2025-10-26', daysLeft: 4, shelf: 1,
    wasteInfo: { item: 'Yogurt cup', bin: 'Recyclable', binColor: 'text-blue-600' } },
  { id: 3,  name: 'Cherry Tomatoes', emoji: '🍅', quantity: 1, expiry: '2025-10-24', daysLeft: 2, shelf: 1,
    wasteInfo: { item: 'Tomato scraps', bin: 'Compost', binColor: 'text-green-600' } },
  { id: 4,  name: 'Cheddar Cheese', emoji: '🧀', quantity: 1, expiry: '2025-11-02', daysLeft: 11, shelf: 1,
    wasteInfo: { item: 'Cheese wrapper', bin: 'General Waste', binColor: 'text-gray-600' } },

  { id: 5,  name: 'Orange Juice', emoji: '🧃', quantity: 1, expiry: '2025-10-27', daysLeft: 5, shelf: 2,
    wasteInfo: { item: 'Juice carton', bin: 'Recyclable', binColor: 'text-blue-600' } },
  { id: 6,  name: 'Baby Carrots', emoji: '🥕', quantity: 1, expiry: '2025-10-25', daysLeft: 3, shelf: 2,
    wasteInfo: { item: 'Carrot peels', bin: 'Compost', binColor: 'text-green-600' } },
  { id: 7,  name: 'Chicken Drumstick', emoji: '🍗', quantity: 1, expiry: '2025-10-21', daysLeft: -1, shelf: 2,
    wasteInfo: { item: 'Chicken bones', bin: 'Compost', binColor: 'text-green-600' } },
  { id: 8,  name: 'Spinach', emoji: '🥬', quantity: 1, expiry: '2025-10-23', daysLeft: 1, shelf: 2,
    wasteInfo: { item: 'Spinach stems', bin: 'Compost', binColor: 'text-green-600' } },

  { id: 9,  name: 'Strawberries', emoji: '🍓', quantity: 1, expiry: '2025-10-24', daysLeft: 2, shelf: 3,
    wasteInfo: { item: 'Strawberry stems', bin: 'Compost', binColor: 'text-green-600' } },
  { id: 10, name: 'Tofu', emoji: '🍱', quantity: 1, expiry: '2025-10-25', daysLeft: 3, shelf: 3,
    wasteInfo: { item: 'Tofu package', bin: 'Recyclable', binColor: 'text-blue-600' } },
  { id: 11, name: 'Hummus', emoji: '🧆', quantity: 1, expiry: '2025-10-22', daysLeft: 0, shelf: 3,
    wasteInfo: { item: 'Hummus container', bin: 'Recyclable', binColor: 'text-blue-600' } },
  { id: 12, name: 'Eggs', emoji: '🥚', quantity: 12, expiry: '2025-11-05', daysLeft: 14, shelf: 3,
    wasteInfo: { item: 'Egg shells', bin: 'Compost', binColor: 'text-green-600' } },
];

interface Recipe {
  id: number;
  name: string;
  emoji: string;
  cookTime: string;
  servings: number;
  difficulty: string;
  ingredients: string[];
  steps: string[];
  expiringItems: string[];
  storageTip?: string;
  storageDuration?: string;
}

const RECIPES: Recipe[] = [
  { id: 1, name: 'Greek Salad Bowl', emoji: '🥗', cookTime: '15 min', servings: 2, difficulty: 'Easy',
    ingredients: ['Cherry Tomatoes', 'Spinach', 'Cheddar Cheese', 'Hummus'],
    steps: [
      'Wash and halve the cherry tomatoes',
      'Rinse spinach leaves thoroughly and pat dry',
      'Cube the cheddar cheese into small pieces',
      'Arrange spinach in a bowl, top with tomatoes and cheese',
      'Add a generous dollop of hummus on top',
      'Drizzle with olive oil and season with salt and pepper',
    ],
    expiringItems: ['Cherry Tomatoes (2d left)', 'Hummus (expires today)'],
  },

  { id: 2, name: 'Veggie Tofu Scramble', emoji: '🥘', cookTime: '20 min', servings: 2, difficulty: 'Medium',
    ingredients: ['Tofu', 'Spinach', 'Cherry Tomatoes', 'Eggs'],
    steps: [
      'Drain and crumble the tofu into small pieces',
      'Heat oil in a pan over medium heat',
      'Add crumbled tofu and cook for 5 minutes until golden',
      'Add chopped spinach and halved tomatoes',
      'Beat eggs and pour into the pan, stirring gently',
      'Cook until eggs are set, season with salt and pepper',
      'Serve hot with toast',
    ],
    expiringItems: ['Spinach (1d left)', 'Cherry Tomatoes (2d left)'],
  },

  { id: 3, name: 'Strawberry Smoothie', emoji: '🥤', cookTime: '5 min', servings: 2, difficulty: 'Easy',
    ingredients: ['Strawberries', 'Greek Yogurt', 'Whole Milk', 'Orange Juice'],
    steps: [
      'Wash and hull the strawberries',
      'Add strawberries to blender with Greek yogurt',
      'Pour in milk and orange juice',
      'Blend until smooth and creamy',
      'Taste and add honey if desired for sweetness',
      'Pour into glasses and serve immediately',
    ],
    expiringItems: ['Strawberries (2d left)', 'Cherry Tomatoes (2d left)'],
  },

  { id: 4, name: 'Carrot & Cheese Omelette', emoji: '🍳', cookTime: '12 min', servings: 1, difficulty: 'Easy',
    ingredients: ['Eggs', 'Baby Carrots', 'Cheddar Cheese'],
    steps: [
      'Grate baby carrots finely',
      'Beat 3 eggs in a bowl with salt and pepper',
      'Grate cheddar cheese',
      'Heat butter in a non-stick pan',
      'Pour eggs into pan, let set slightly',
      'Add grated carrots and cheese to one half',
      'Fold omelette in half and cook until cheese melts',
    ],
    expiringItems: ['Baby Carrots (3d left)'],
  },
];

// Storage guidance for cooked dishes by recipe
const RECIPE_STORAGE: Record<string, { tip: string; duration: string }> = {
  'Greek Salad Bowl': { tip: 'Refrigerate in airtight container; avoid dressing to keep crisp.', duration: '1-2 days' },
  'Veggie Tofu Scramble': { tip: 'Refrigerate in airtight container within 2 hours.', duration: '3-4 days' },
  'Strawberry Smoothie': { tip: 'Refrigerate and consume soon; can freeze in portions.', duration: '1 day (refrigerated)' },
  'Carrot & Cheese Omelette': { tip: 'Refrigerate in airtight container within 2 hours.', duration: '3-4 days' },
};

const getStatusColor = (daysLeft: number) => {
  if (daysLeft <= 0)   return { bg: 'bg-red-100',    text: 'text-red-700',    border: 'border-red-300',    label: 'Expired'  };
  if (daysLeft <= 2)   return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300', label: 'Expiring' };
  if (daysLeft <= 5)   return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300', label: 'Warning'  };
  return                  { bg: 'bg-green-100',  text: 'text-green-700',  border: 'border-green-300',  label: 'Fresh'    };
};

interface Scene4Props {
  sortedItems: any[];
  onPlayAgain: () => void;
}

export default function Scene4Dashboard({ sortedItems, onPlayAgain }: Scene4Props) {
  const [items, setItems] = useState(INVENTORY_ITEMS);
  const [ecoStreak, setEcoStreak] = useState<number>(0);
  const ensureToday = () => {
    const today = new Date().toISOString().slice(0,10);
    const d = localStorage.getItem('ff_today_date');
    if (d !== today) {
      localStorage.setItem('ff_today_date', today);
      localStorage.setItem('ff_today_co2', '0');
      localStorage.setItem('ff_today_calories', '0');
    }
  };
  const [ecoToday, setEcoToday] = useState<{co2:number; calories:number}>({ co2: 0, calories: 0 });
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipes, setRecipes] = useState(RECIPES);
  const [summary, setSummary] = useState<CookingSummary | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem('ff_streak_count', '0');
    localStorage.setItem('ff_streak_last', '');
    localStorage.setItem('ff_today_date', today);
    localStorage.setItem('ff_today_co2', '0');
    localStorage.setItem('ff_today_calories', '0');
    localStorage.setItem('ff_total_co2', '0');
    setEcoStreak(0);
    setEcoToday({ co2: 0, calories: 0 });
    ensureToday();
  }, []);

  const freshCount    = items.filter((item) => item.daysLeft > 5).length;
  const warningCount  = items.filter((item) => item.daysLeft > 2 && item.daysLeft <= 5).length;
  const expiringCount = items.filter((item) => item.daysLeft > 0 && item.daysLeft <= 2).length;
  const expiredCount  = items.filter((item) => item.daysLeft <= 0).length;

  // --- Cooking summary helpers and handlers ---
  const CALORIES: Record<string, number> = {
    'Whole Milk': 150, 'Greek Yogurt': 130, 'Cherry Tomatoes': 25, 'Cheddar Cheese': 110, 'Orange Juice': 110,
    'Baby Carrots': 50, 'Strawberries': 50, 'Tofu': 160, 'Eggs': 70, 'Spinach': 10, 'Hummus': 70, 'Chicken Drumstick': 180,
  };

  const STORAGE_TIPS: Record<string, { tip: string; duration: string }> = {
    'Whole Milk': { tip: 'Back of fridge at 1-4C; keep capped.', duration: '3-5 days after opening' },
    'Greek Yogurt': { tip: 'Keep sealed on middle shelf.', duration: 'Up to 7 days after opening' },
    'Cherry Tomatoes': { tip: 'Crisper drawer; avoid moisture.', duration: '3-5 days' },
    'Cheddar Cheese': { tip: 'Wrap in paper or cheese bag.', duration: '2-3 weeks' },
    'Orange Juice': { tip: 'Keep sealed and cold.', duration: '5-7 days after opening' },
    'Baby Carrots': { tip: 'Crisper drawer; vented bag.', duration: '1-2 weeks' },
    'Strawberries': { tip: 'Unwashed in breathable box.', duration: '3-4 days' },
    'Tofu': { tip: 'Submerged in water; change daily.', duration: '3-5 days' },
    'Eggs': { tip: 'Middle shelf in carton.', duration: '3-5 weeks' },
    'Spinach': { tip: 'Paper towel-lined container.', duration: '3-5 days' },
    'Hummus': { tip: 'Keep sealed; avoid cross-contamination.', duration: '4-7 days after opening' },
    'Chicken Drumstick': { tip: 'Coldest shelf; keep wrapped.', duration: '1-2 days raw; 3-4 days cooked' },
  };

  const CO2_SAVED_PER_ITEM_KG: Record<string, number> = {
    'Whole Milk': 0.2, 'Greek Yogurt': 0.1, 'Cherry Tomatoes': 0.05, 'Cheddar Cheese': 0.25, 'Orange Juice': 0.1,
    'Baby Carrots': 0.05, 'Strawberries': 0.08, 'Tofu': 0.15, 'Eggs': 0.07, 'Spinach': 0.06, 'Hummus': 0.1, 'Chicken Drumstick': 0.4,
  };

  const updateStreak = () => {
    const keyCount = 'ff_streak_count';
    const keyDate = 'ff_streak_last';
    const last = localStorage.getItem(keyDate);
    const today = new Date().toISOString().slice(0, 10);
    let count = Number(localStorage.getItem(keyCount) || '0');
    if (last === today) return count || 1;
    if (last) {
      const y = new Date(new Date(today).getTime() - 86400000).toISOString().slice(0, 10);
      count = last === y ? count + 1 : 1;
    } else {
      count = 1;
    }
    localStorage.setItem(keyCount, String(count));
    localStorage.setItem(keyDate, today);
    return count;
  };

  const handleStartCooking = (recipe: Recipe) => {
    const used: InventoryItem[] = [];
    const nextItems = items
      .map((it) => {
        if (recipe.ingredients.includes(it.name) && it.quantity > 0) {
          used.push(it);
          const newQty = Math.max(0, it.quantity - 1);
          return { ...it, quantity: newQty };
        }
        return it;
      })
      .filter((it) => it.quantity > 0);

    setItems(nextItems);

    const calories = used.reduce((sum, u) => sum + (CALORIES[u.name] || 50), 0);
    const co2 = used.reduce((sum, u) => sum + (CO2_SAVED_PER_ITEM_KG[u.name] || 0.05), 0);
    const streak = updateStreak();

    // update eco today metrics
    ensureToday();
    const prevTodayCo2 = Number(localStorage.getItem('ff_today_co2') || '0');
    const prevTodayCalories = Number(localStorage.getItem('ff_today_calories') || '0');
    const newTodayCo2 = Number((prevTodayCo2 + co2).toFixed(2));
    const newTodayCalories = prevTodayCalories + calories;
    localStorage.setItem('ff_today_co2', String(newTodayCo2));
    localStorage.setItem('ff_today_calories', String(newTodayCalories));
    setEcoStreak(streak);
    setEcoToday({ co2: newTodayCo2, calories: newTodayCalories });

    const usedMapped = used.map((u) => ({
      id: u.id,
      name: u.name,
      emoji: u.emoji,
      storageTip: STORAGE_TIPS[u.name]?.tip || 'Keep chilled in airtight container.',
      storageDuration: STORAGE_TIPS[u.name]?.duration || '2-3 days',
      wasteItem: u.wasteInfo.item,
      wasteBin: u.wasteInfo.bin,
      wasteBinColor: u.wasteInfo.binColor,
    }));

    const totalPrev = Number(localStorage.getItem('ff_total_co2') || '0');
    const totalNow = Number((totalPrev + co2).toFixed(2));
    localStorage.setItem('ff_total_co2', String(totalNow));

    const rs = RECIPE_STORAGE[recipe.name] || { tip: 'Refrigerate in airtight container.', duration: '2-3 days' };
    setSummary({
      recipeName: recipe.name, usedItems: usedMapped, calories,
      co2SavedKg: Number(co2.toFixed(2)), streak,
      recipeEmoji: recipe.emoji, recipeStorageTip: rs.tip, recipeStorageDuration: rs.duration,
      totalCo2SavedKg: totalNow
    });
    setSelectedRecipe(null);
    setRecipes((prev) => prev.filter(r => r.id !== recipe.id));
  };

  const handleDelete = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setSelectedItem(null);
  };

  const handleTakeOut = (id: number) => {
    handleDelete(id);
  };

  return (
    <div className="p-10 space-y-12">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-gray-800 mb-2">Fridge AR Overview</h2>
            <p className="text-gray-600">
              Click the items, view details, manage your fridge inventory and check out our AI recipe recommendations,
              when you cooked our recipes, you will see the Health Stat and the Eco Stat
            </p>
          </div>
          <Button onClick={onPlayAgain} variant="outline" className="rounded-xl flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Play Again
          </Button>
        </div>

        {/* Eco Dashboard — always horizontal */}
        <div className="grid grid-cols-3 gap-6 mb-10">
          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-700 mb-1 uppercase tracking-wide">Eco Streak</p>
                <p className="text-2xl font-semibold text-green-900">{ecoStreak}</p>
                <p className="text-xs text-green-600">days</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-700 mb-1 uppercase tracking-wide">CO2 saved today</p>
                <p className="text-2xl font-semibold text-purple-900">{ecoToday.co2}</p>
                <p className="text-xs text-purple-600">kg</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 border-pink-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-pink-700 mb-1 uppercase tracking-wide">Calories intake today</p>
                <p className="text-2xl font-semibold text-pink-900">{ecoToday.calories}</p>
                <p className="text-xs text-pink-600">kcal</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>
        </div>

        {/* Summary Bar */}
        <div className="grid grid-cols-5 gap-6 mb-10">
          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-700 mb-1">Fresh</p>
                <p className="text-2xl text-green-800">{freshCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                <span className="text-xl">🥬</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-yellow-700 mb-1">Warning</p>
                <p className="text-2xl text-yellow-800">{warningCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center">
                <span className="text-xl">⚠️</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-orange-700 mb-1">Expiring</p>
                <p className="text-2xl text-orange-800">{expiringCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center">
                <span className="text-xl">⏳</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-red-700 mb-1">Expired</p>
                <p className="text-2xl text-red-800">{expiredCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center">
                <span className="text-xl">💀</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-300 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-700 mb-1">Total</p>
                <p className="text-2xl text-blue-800">{items.length}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Fridge + Detail: FLEX row so they stay on the same line */}
      <div className="flex gap-6 items-start">
        {/* Fridge Visualization */}
        <section className="flex-1 min-w-0">
          <div className="bg-gradient-to-b from-blue-100 to-blue-200 rounded-3xl p-6 shadow-xl">
            <div className="bg-white/50 rounded-2xl p-3 mb-4 text-center">
              <h3 className="text-gray-800">🧊 Your Smart Fridge</h3>
            </div>

            <div className="bg-white/40 rounded-3xl p-8 space-y-8 shadow-lg">
              {/* Shelf 1 */}
              <div className="bg-white/70 rounded-2xl p-6 min-h-[160px] relative border-2 border-blue-200 shadow-sm">
                <Badge className="absolute top-2 left-2 bg-blue-500">Shelf 1</Badge>
                <div className="flex flex-wrap gap-4 mt-8">
                  {items
                    .filter((item) => item.shelf === 1)
                    .map((item) => {
                      const status = getStatusColor(item.daysLeft);
                      const selected = selectedItem?.id === item.id;
                      return (
                        <motion.div
                          key={item.id}
                          whileHover={{ scale: 1.05 }}
                          onClick={() => setSelectedItem(item)}
                          className={`cursor-pointer ${status.bg} ${status.border} border-2 rounded-xl p-3 shadow-sm hover:shadow-md transition-all ${selected ? 'ring-2 ring-blue-400' : ''}`}
                          style={{ width: '150px' }}
                        >
                          <div className="text-3xl mb-1 text-center">{item.emoji}</div>
                          <p className={`text-sm ${status.text} mb-1`}>{item.name}</p>
                          <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                          <p className="text-xs text-gray-600">Exp: {item.expiry}</p>
                          <Badge variant="outline" className={`text-xs mt-1 ${status.text}`}>
                            {item.daysLeft > 0 ? `${item.daysLeft}d left` : item.daysLeft === 0 ? 'Today' : 'Expired'}
                          </Badge>
                        </motion.div>
                      );
                    })}
                </div>
              </div>

              {/* Shelf 2 */}
              <div className="bg-white/70 rounded-2xl p-6 min-h-[160px] relative border-2 border-blue-200 shadow-sm">
                <Badge className="absolute top-2 left-2 bg-blue-500">Shelf 2</Badge>
                <div className="flex flex-wrap gap-4 mt-8">
                  {items
                    .filter((item) => item.shelf === 2)
                    .map((item) => {
                      const status = getStatusColor(item.daysLeft);
                      const selected = selectedItem?.id === item.id;
                      return (
                        <motion.div
                          key={item.id}
                          whileHover={{ scale: 1.05 }}
                          onClick={() => setSelectedItem(item)}
                          className={`cursor-pointer ${status.bg} ${status.border} border-2 rounded-xl p-3 shadow-sm hover:shadow-md transition-all ${selected ? 'ring-2 ring-blue-400' : ''}`}
                          style={{ width: '150px' }}
                        >
                          <div className="text-3xl mb-1 text-center">{item.emoji}</div>
                          <p className={`text-sm ${status.text} mb-1`}>{item.name}</p>
                          <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                          <p className="text-xs text-gray-600">Exp: {item.expiry}</p>
                          <Badge variant="outline" className={`text-xs mt-1 ${status.text}`}>
                            {item.daysLeft > 0 ? `${item.daysLeft}d left` : item.daysLeft === 0 ? 'Today' : 'Expired'}
                          </Badge>
                        </motion.div>
                      );
                    })}
                </div>
              </div>

              {/* Shelf 3 */}
              <div className="bg-white/70 rounded-2xl p-6 min-h-[160px] relative border-2 border-blue-200 shadow-sm">
                <Badge className="absolute top-2 left-2 bg-blue-500">Shelf 3</Badge>
                <div className="flex flex-wrap gap-4 mt-8">
                  {items
                    .filter((item) => item.shelf === 3)
                    .map((item) => {
                      const status = getStatusColor(item.daysLeft);
                      const selected = selectedItem?.id === item.id;
                      return (
                        <motion.div
                          key={item.id}
                          whileHover={{ scale: 1.05 }}
                          onClick={() => setSelectedItem(item)}
                          className={`cursor-pointer ${status.bg} ${status.border} border-2 rounded-xl p-3 shadow-sm hover:shadow-md transition-all ${selected ? 'ring-2 ring-blue-400' : ''}`}
                          style={{ width: '150px' }}
                        >
                          <div className="text-3xl mb-1 text-center">{item.emoji}</div>
                          <p className={`text-sm ${status.text} mb-1`}>{item.name}</p>
                          <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                          <p className="text-xs text-gray-600">Exp: {item.expiry}</p>
                          <Badge variant="outline" className={`text-xs mt-1 ${status.text}`}>
                            {item.daysLeft > 0 ? `${item.daysLeft}d left` : item.daysLeft === 0 ? 'Today' : 'Expired'}
                          </Badge>
                        </motion.div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Item Detail Panel — fixed width, sticky on the right */}
        <aside className="w-[360px] shrink-0 bg-white rounded-3xl p-6 shadow-xl ring-1 ring-gray-200 sticky top-8">
          {selectedItem ? (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-4xl">{selectedItem.emoji}</div>
                  <div>
                    <h3 className="text-gray-800">{selectedItem.name}</h3>
                    <p className="text-sm text-gray-600">Qty: {selectedItem.quantity} | Exp: {selectedItem.expiry}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedItem(null)} className="rounded-full">
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-3">
                <div className="text-sm text-gray-700">
                  {getStatusColor(selectedItem.daysLeft).label} |{' '}
                  {selectedItem.daysLeft > 0 ? `${selectedItem.daysLeft}d left` : selectedItem.daysLeft === 0 ? 'Today' : 'Expired'}
                </div>
                <Separator />

                <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
                  <h4 className="text-sm text-blue-800 mb-2">Waste Recommendation</h4>
                  <p className="text-xs text-gray-700">
                    Dispose of <span className="font-semibold">{selectedItem.name}</span> in the{' '}
                    <span className={`font-semibold ${selectedItem.wasteInfo.binColor}`}>{selectedItem.wasteInfo.bin}</span> bin
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <Button
                    onClick={() => handleTakeOut(selectedItem.id)}
                    className="w-full rounded-xl flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 py-3 text-white font-medium"
                  >
                    Take Out & Use
                  </Button>
                  <Button
                    onClick={() => handleDelete(selectedItem.id)}
                    variant="destructive"
                    className="w-full rounded-xl flex items-center justify-center gap-2 py-3"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove from Fridge
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p className="mb-4 font-medium text-gray-600">Select an item to view details</p>
              <div className="text-6xl mb-4">🎉</div>
              <p className="text-sm">Click on any item in the fridge</p>
            </div>
          )}
        </aside>
      </div>

      {/* AI Recipe Suggestions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-12">
        <div className="flex items-center gap-2 mb-4">
          <ChefHat className="w-6 h-6 text-purple-600" />
          <h3 className="text-gray-800">AI Recipe Suggestions</h3>
          <Badge className="bg-purple-500">Use expiring items!</Badge>
        </div>

        <div className="bg-white/70 rounded-3xl p-6 shadow-2xl">
          <div className="grid grid-cols-4 gap-8">
            {recipes.map((recipe) => (
              <motion.div
                key={recipe.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedRecipe(recipe)}
                className="bg-gradient-to-br from-white to-purple-50 rounded-2xl p-6 shadow-md hover:shadow-xl transition-all cursor-pointer border-2 border-purple-200 hover:border-purple-400"
              >
                <div className="text-4xl mb-3 text-center">{recipe.emoji}</div>
                <h4 className="text-gray-800 mb-2 text-center">{recipe.name}</h4>
                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{recipe.cookTime}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{recipe.servings} servings</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {recipe.difficulty}
                  </Badge>
                </div>
                {recipe.expiringItems.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-orange-200">
                    <p className="text-xs text-orange-600">⏳ Uses expiring items</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-8"
            onClick={() => setSelectedRecipe(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">{selectedRecipe.emoji}</div>
                  <div>
                    <h2 className="text-gray-800 mb-2">{selectedRecipe.name}</h2>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {selectedRecipe.cookTime}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {selectedRecipe.servings} servings
                      </div>
                      <Badge variant="secondary">{selectedRecipe.difficulty}</Badge>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedRecipe(null)} className="rounded-full">
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {selectedRecipe.expiringItems.length > 0 && (
                <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 mb-6">
                  <p className="text-sm text-orange-800 mb-2">🛒 <span className="font-semibold">Expiring Items Used:</span></p>
                  <ul className="text-xs text-orange-700 space-y-1">
                    {selectedRecipe.expiringItems.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-gray-800 mb-3">Ingredients</h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedRecipe.ingredients.map((ingredient, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-2 text-sm text-gray-700 flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full" />
                      {ingredient}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-gray-800 mb-3">Cooking Steps</h3>
                <div className="space-y-4">
                  {selectedRecipe.steps.map((step, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-gray-700 pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                className="w-full mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-2xl py-6"
                onClick={() => selectedRecipe && handleStartCooking(selectedRecipe)}
              >
                Start Cooking {selectedRecipe.emoji}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post-cooking Summary */}
      <AnimatePresence>
        {summary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-8"
            onClick={() => setSummary(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <ChefHat className="w-6 h-6 text-purple-600" />
                  <h2 className="text-gray-800">Cooking Summary - {summary.recipeName}</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="bg-white border-2 border-green-200 rounded-2xl p-6 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <div>
                      <p className="text-xs text-gray-700">Eco Streak</p>
                      <p className="text-sm text-gray-900 font-medium">{summary.streak} days</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white border-2 border-purple-200 rounded-2xl p-6 flex items-center gap-3">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-xs text-gray-700">Total CO2 saved</p>
                    <p className="text-sm text-gray-900 font-medium">{summary.totalCo2SavedKg} kg</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
                  <h3 className="text-sm text-blue-800 mb-2">Storage Recommendations</h3>
                  <div className="text-xs text-gray-700 space-y-2">
                    <div className="flex gap-2 items-start">
                      <span className="text-lg leading-none">{summary.recipeEmoji || '🍽️'}</span>
                      <span>
                        <span className="font-semibold">{summary.recipeName}:</span> {summary.recipeStorageTip}
                        <span className="block text-gray-500">Best within {summary.recipeStorageDuration}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6">
                  <h3 className="text-sm text-green-800 mb-2">Waste Recommendations</h3>
                  <ul className="text-xs text-gray-700 space-y-2">
                    {summary.usedItems.map((u) => (
                      <li key={u.id} className="flex gap-2 items-start">
                        <span className="text-lg leading-none">{u.emoji}</span>
                        <span>
                          Dispose of <span className="font-semibold">{u.wasteItem}</span> in
                          <span className={`font-semibold ml-1 ${u.wasteBinColor}`}>{u.wasteBin}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border-2 border-purple-200 rounded-2xl p-6 flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-800">CO2 saved this meal</p>
                    <p className="text-xl text-gray-900">{summary.co2SavedKg} kg</p>
                  </div>
                </div>
                <div className="bg-white border-2 border-pink-200 rounded-2xl p-6 flex items-center gap-3">
                  <ChefHat className="w-5 h-5 text-pink-600" />
                  <div>
                    <p className="text-sm text-gray-800">Calories (approx)</p>
                    <p className="text-xl text-gray-900">{summary.calories}</p>
                  </div>
                </div>
                <div className="bg-white border-2 border-green-200 rounded-2xl p-6 flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-800">Eco Streak</p>
                    <p className="text-xl text-gray-900">{summary.streak} days</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                {/* Force a green background using Tailwind's important (!) utility to override any Button defaults */}
                <Button className="!bg-green-600 !hover:bg-green-700 !text-white rounded-2xl px-8 py-3 shadow-md" onClick={() => setSummary(null)}>
                  Got it
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 bg-white rounded-3xl p-6 shadow-xl text-center"
      >
        <h3 className="text-gray-800 mb-2">🎉 You've completed all tasks!</h3>
        <p className="text-gray-600">
          Fresh: {freshCount} | Warning: {warningCount} | Expiring: {expiringCount} | Expired: {expiredCount} | Total: {items.length}
        </p>
      </motion.div>
    </div>
  );
}
