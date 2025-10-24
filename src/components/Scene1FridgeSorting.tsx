import { useState, useEffect, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Calendar, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';

const TODAY = new Date('2025-10-22');

interface FoodItem {
  id: number;
  name: string;
  expiry: string;
  emoji: string;
  correctZone: 'fresh' | 'expiring' | 'expired';
  shelf: number;
}

const FOOD_ITEMS: FoodItem[] = [
  { id: 1, name: 'Milk', expiry: '2025-10-28', emoji: '🥛', correctZone: 'fresh', shelf: 1 },
  { id: 2, name: 'Chicken Drumstick', expiry: '2025-10-21', emoji: '🍗', correctZone: 'expired', shelf: 2 },
  { id: 3, name: 'Spinach', expiry: '2025-10-23', emoji: '🥬', correctZone: 'expiring', shelf: 1 },
  { id: 4, name: 'Yogurt', expiry: '2025-10-26', emoji: '🥣', correctZone: 'fresh', shelf: 1 },
  { id: 5, name: 'Strawberries', expiry: '2025-10-24', emoji: '🍓', correctZone: 'expiring', shelf: 2 },
  { id: 6, name: 'Tofu', expiry: '2025-10-25', emoji: '🍱', correctZone: 'expiring', shelf: 2 },
  { id: 7, name: 'Hummus', expiry: '2025-10-22', emoji: '🫓', correctZone: 'expired', shelf: 3 },
  { id: 8, name: 'Eggs', expiry: '2025-11-05', emoji: '🥚', correctZone: 'fresh', shelf: 3 },
];

interface DraggableFoodItemProps {
  item: FoodItem;
  isPlaced: boolean;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

const DraggableFoodItem = ({ item, isPlaced, isSelected, onSelect }: DraggableFoodItemProps) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'food',
    item: { id: item.id, correctZone: item.correctZone },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
    canDrag: !isPlaced,
  }), [isPlaced]);

  if (isPlaced) return null;

  return (
    <motion.div
      ref={drag}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: isDragging ? 1.2 : 1, 
        opacity: isDragging ? 0.7 : 1,
      }}
      whileHover={{ scale: isSelected ? 1.1 : 1.05 }}
      onClick={() => !isPlaced && onSelect(item.id)}
      className={`relative transition-all ${
        isDragging ? 'cursor-grabbing z-50' : isSelected ? 'cursor-grab z-30' : 'cursor-grab z-0'
      }`}
    >
      <div className={`relative ${isSelected ? 'ring-4 ring-blue-500 ring-offset-2 animate-pulse' : ''} rounded-full`}>
        <div className={`text-5xl ${isDragging ? 'filter drop-shadow-2xl' : ''}`}>{item.emoji}</div>
        {isSelected && !isDragging && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 bg-white rounded-xl shadow-xl p-3 z-10 whitespace-nowrap border-2 border-blue-400"
          >
            <p className="text-xs text-gray-600 mb-1">{item.name}</p>
            <div className="flex items-center gap-1 text-gray-800">
              <Calendar className="w-3 h-3" />
              <span className="text-xs">Exp: {item.expiry}</span>
            </div>
            <p className="text-xs text-blue-600 mt-1">Drag to sort →</p>
          </motion.div>
        )}
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-0 left-0 w-full h-full flex items-center justify-center"
          >
            <div className="text-2xl animate-bounce">⬆️</div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

interface DropZoneProps {
  zone: 'fresh' | 'expiring' | 'expired';
  title: string;
  emoji: string;
  color: string;
  items: FoodItem[];
  onDrop: (itemId: number, zone: string) => void;
}

const DropZone = ({ zone, title, emoji, color, items, onDrop }: DropZoneProps) => {
  const [isWrongDrop, setIsWrongDrop] = useState(false);
  const [wrongMessage, setWrongMessage] = useState('');
  const [isCorrectDrop, setIsCorrectDrop] = useState(false);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'food',
    drop: (item: { id: number; correctZone: string }) => {
      if (item.correctZone === zone) {
        setIsCorrectDrop(true);
        setTimeout(() => {
          onDrop(item.id, zone);
          setIsCorrectDrop(false);
        }, 500);
      } else {
        setIsWrongDrop(true);
        setWrongMessage('Wrong zone ⚠️ check expiry date!');
        setTimeout(() => {
          setIsWrongDrop(false);
          setWrongMessage('');
        }, 1500);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }), [zone]);

  return (
    <div className="flex-1 relative min-w-0">
      <div className={`mb-2 flex items-center gap-2 ${color}`}>
        <span className="text-xl">{emoji}</span>
        <h4 className="text-sm text-gray-800">{title}</h4>
      </div>
      <motion.div
        ref={drop}
        animate={
          isWrongDrop 
            ? { x: [-5, 5, -5, 5, 0] } 
            : isCorrectDrop 
            ? { scale: [1, 1.05, 1] }
            : {}
        }
        className={`min-h-[180px] rounded-2xl p-3 transition-all border-3 border-dashed ${
          isOver 
            ? 'bg-blue-100/80 border-blue-500 shadow-lg scale-105' 
            : isCorrectDrop
            ? 'bg-green-100/80 border-green-500'
            : 'bg-white/40 border-gray-300'
        }`}
      >
        <div className="grid gap-2">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ scale: 0, opacity: 0, x: -20 }}
                animate={{ scale: 1, opacity: 1, x: 0 }}
                exit={{ scale: 0, opacity: 0 }}
                className="bg-white rounded-lg p-2 shadow-sm flex items-center gap-2 border-2 border-green-200"
              >
                <div className="text-2xl">{item.emoji}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-800 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.expiry}</p>
                </div>
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {isOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-blue-400/20 rounded-2xl pointer-events-none flex items-center justify-center"
          >
            <div className="text-4xl">🎯</div>
          </motion.div>
        )}

        {isWrongDrop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 text-sm whitespace-nowrap z-20"
          >
            <X className="w-4 h-4" />
            {wrongMessage}
          </motion.div>
        )}

        {isCorrectDrop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 text-sm whitespace-nowrap z-20"
          >
            <Check className="w-4 h-4" />
            Correct!
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

interface Scene1Props {
  onComplete: (items: FoodItem[]) => void;
  timerSeconds: number;
  recordedSeconds?: number;
}

const Scene1Content = ({ onComplete, timerSeconds, recordedSeconds }: Scene1Props) => {
  const [placedItems, setPlacedItems] = useState<{ [key: string]: FoodItem[] }>({
    fresh: [],
    expiring: [],
    expired: [],
  });
  const [sortedCount, setSortedCount] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const displayTimerSeconds = recordedSeconds ?? timerSeconds;
  const [completionSecondsState, setCompletionSecondsState] = useState<number | null>(recordedSeconds ?? null);
  const completionSeconds = completionSecondsState ?? displayTimerSeconds;
  const completionNotifiedRef = useRef(false);

  const handleDrop = (itemId: number, zone: string) => {
    const item = FOOD_ITEMS.find((i) => i.id === itemId);
    if (item) {
      setPlacedItems((prev) => ({
        ...prev,
        [zone]: [...prev[zone], item],
      }));
      setSortedCount((prev) => prev + 1);
      setSelectedItemId(null);
    }
  };

  const handleSelectItem = (itemId: number) => {
    setSelectedItemId(itemId);
  };

  const progress = (sortedCount / FOOD_ITEMS.length) * 100;
  const allSorted = sortedCount === FOOD_ITEMS.length;

  useEffect(() => {
    if (recordedSeconds !== undefined) {
      setCompletionSecondsState(recordedSeconds);
    }
  }, [recordedSeconds]);

  useEffect(() => {
    if (!allSorted || completionNotifiedRef.current) {
      return;
    }

    completionNotifiedRef.current = true;
    setCompletionSecondsState(recordedSeconds ?? timerSeconds);
    onComplete(FOOD_ITEMS);
  }, [allSorted, onComplete, recordedSeconds, timerSeconds]);

  const shelf1Items = FOOD_ITEMS.filter(item => item.shelf === 1);
  const shelf2Items = FOOD_ITEMS.filter(item => item.shelf === 2);
  const shelf3Items = FOOD_ITEMS.filter(item => item.shelf === 3);

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-4 gap-6">
          <div>
            <h2 className="text-gray-800 mb-2">Hi, welcome to my prototype! Today, we are going to do some tasks and try out my AR-based Fresh Fridge AI prototype. <br />
              </h2>
            <p className="text-gray-600">Step 1: Put the items in stock. Click items to check expiry, then drag to the correct category</p>
          </div>
          <div className="bg-blue-100 text-blue-800 text-xs font-semibold px-4 py-2 rounded-full shadow-sm whitespace-nowrap flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>Task 1 Timer: {displayTimerSeconds}s</span>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-200 overflow-hidden">
          <div className="bg-red-500 text-white text-center py-1 px-4">
            <p className="text-xs">October</p>
          </div>
          <div className="px-4 py-3 text-center">
            <p className="text-4xl text-gray-800 leading-none">22</p>
            <p className="text-xs text-gray-600 mt-1">2025</p>
          </div>
          <div className="bg-gray-100 text-center py-1 px-4">
            <p className="text-xs text-gray-700">Wednesday</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Progress value={progress} className="flex-1 h-3" />
          <Badge variant="secondary">{sortedCount} / {FOOD_ITEMS.length}</Badge>
        </div>
      </motion.div>

      <div className="grid grid-cols-[580px_1fr] gap-6">
        {/* Left side - Realistic Fridge */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative bg-gradient-to-b from-slate-300 via-slate-200 to-slate-300 rounded-3xl shadow-2xl border-4 border-slate-400"
          style={{ height: '700px' }}
        >
          {/* Fridge door handle */}
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 w-3 h-32 bg-slate-500 rounded-full shadow-lg" />
          
          {/* Fridge interior */}
          <div className="p-6 h-full bg-gradient-to-b from-white/40 to-blue-50/60 rounded-2xl">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 mb-4 text-center border border-blue-200">
              <h3 className="text-gray-800">🧊 Your Fridge</h3>
              <p className="text-xs text-gray-600 mt-1">Click items to check expiry date</p>
            </div>

            {/* Shelf 1 - Top */}
            <div className="relative bg-white/50 backdrop-blur-sm rounded-xl p-4 mb-4 min-h-[160px] border-b-4 border-slate-300 shadow-md">
              <Badge className="absolute -top-2 left-2 bg-slate-600 text-white text-xs">Shelf 1</Badge>
              <div className="flex justify-around items-center h-full pt-4">
                {shelf1Items.map((item) => (
                  <DraggableFoodItem
                    key={item.id}
                    item={item}
                    isPlaced={Object.values(placedItems).flat().some((i) => i.id === item.id)}
                    isSelected={selectedItemId === item.id}
                    onSelect={handleSelectItem}
                  />
                ))}
              </div>
            </div>

            {/* Shelf 2 - Middle */}
            <div className="relative bg-white/50 backdrop-blur-sm rounded-xl p-4 mb-4 min-h-[160px] border-b-4 border-slate-300 shadow-md">
              <Badge className="absolute -top-2 left-2 bg-slate-600 text-white text-xs">Shelf 2</Badge>
              <div className="flex justify-around items-center h-full pt-4">
                {shelf2Items.map((item) => (
                  <DraggableFoodItem
                    key={item.id}
                    item={item}
                    isPlaced={Object.values(placedItems).flat().some((i) => i.id === item.id)}
                    isSelected={selectedItemId === item.id}
                    onSelect={handleSelectItem}
                  />
                ))}
              </div>
            </div>

            {/* Shelf 3 - Bottom */}
            <div className="relative bg-white/50 backdrop-blur-sm rounded-xl p-4 min-h-[160px] border-b-4 border-slate-300 shadow-md">
              <Badge className="absolute -top-2 left-2 bg-slate-600 text-white text-xs">Shelf 3</Badge>
              <div className="flex justify-around items-center h-full pt-4">
                {shelf3Items.map((item) => (
                  <DraggableFoodItem
                    key={item.id}
                    item={item}
                    isPlaced={Object.values(placedItems).flat().some((i) => i.id === item.id)}
                    isSelected={selectedItemId === item.id}
                    onSelect={handleSelectItem}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right side - Drop zones (compact, stacked vertically) */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <DropZone
              zone="fresh"
              title="Fresh (> 3 days)"
              emoji="🥬"
              color="text-green-600"
              items={placedItems.fresh}
              onDrop={handleDrop}
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <DropZone
              zone="expiring"
              title="Expiring (≤ 3 days)"
              emoji="⏳"
              color="text-orange-600"
              items={placedItems.expiring}
              onDrop={handleDrop}
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <DropZone
              zone="expired"
              title="Expired (< today)"
              emoji="☠️"
              color="text-red-600"
              items={placedItems.expired}
              onDrop={handleDrop}
            />
          </motion.div>

          {/* Instructions */}
          {!selectedItemId && sortedCount === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 mt-4"
            >
              <p className="text-sm text-blue-800">
                ℹ️ <span className="font-semibold">How to sort:</span>
              </p>
              <ol className="text-xs text-blue-700 mt-2 space-y-1 ml-4 list-decimal">
                <li>Click on a food item in the fridge</li>
                <li>Check the expiry date that appears</li>
                <li>Drag it to the correct zone</li>
              </ol>
            </motion.div>
          )}
        </div>
      </div>

      {allSorted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center bg-green-50 border-2 border-green-300 rounded-3xl p-6"
        >
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-gray-800 mb-2">Perfect! All items sorted correctly!</h3>
          <p className="text-gray-600 text-sm mb-1">You've spent {completionSeconds}s on Task 1.</p>
          <p className="text-gray-600 text-sm mb-4">Moving to next step in 5 seconds...</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default function Scene1FridgeSorting(props: Scene1Props) {
  return <Scene1Content {...props} />;
}










