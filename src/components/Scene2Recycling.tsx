import { useState, useEffect, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Check, X, Leaf, Recycle, Clock } from 'lucide-react';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface WasteItem {
  id: number;
  name: string;
  emoji: string;
  correctBin: 'recyclable' | 'compost' | 'general';
}

const WASTE_ITEMS: WasteItem[] = [
  { id: 1, name: 'Strawberry Stems', emoji: '🍓', correctBin: 'compost' },
  { id: 2, name: 'Chicken Bones', emoji: '🍗', correctBin: 'compost' },
  { id: 3, name: 'Egg Shells', emoji: '🥚', correctBin: 'compost' },
  { id: 4, name: 'Milk Carton', emoji: '🥛', correctBin: 'recyclable' },
  { id: 5, name: 'Plastic Yogurt Cup', emoji: '🥤', correctBin: 'recyclable' },
  { id: 6, name: 'Aluminum Can', emoji: '🥫', correctBin: 'recyclable' },
  { id: 7, name: 'Coffee Grounds', emoji: '☕️', correctBin: 'compost' },
  { id: 8, name: 'Plastic Wrap', emoji: '📄', correctBin: 'general' },
  { id: 9, name: 'Paper Towel', emoji: '🧻', correctBin: 'general' },
];

interface DraggableWasteItemProps {
  item: WasteItem;
  isPlaced: boolean;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

const DraggableWasteItem = ({ item, isPlaced, isSelected, onSelect }: DraggableWasteItemProps) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'waste',
    item: { id: item.id, correctBin: item.correctBin },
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
      whileHover={{ scale: 1.05 }}
      onClick={() => !isPlaced && onSelect(item.id)}
      className={`relative flex flex-col items-center justify-start min-h-[190px] w-24 sm:w-28 transition-all ${
        isDragging
          ? 'cursor-grabbing z-50'
          : isSelected
          ? 'cursor-grab z-[999]'
          : 'cursor-grab z-0'
      }`}
    >
      <div
        className={`relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full ${
          isSelected ? 'ring-4 ring-blue-500 ring-offset-2 animate-pulse' : ''
        }`}
      >
        <div className={`text-5xl ${isDragging ? 'filter drop-shadow-2xl' : ''}`}>{item.emoji}</div>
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

      {isSelected && !isDragging && (
        <motion.div
          key={`${item.id}-tooltip`}
          initial={{ opacity: 0, y: 8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.95 }}
          className="pointer-events-none mt-4 flex flex-col items-center z-[1100]"
        >
          <div className="h-3 w-3 rotate-45 -mb-[6px] bg-white border-t-2 border-l-2 border-blue-400" />
          <div className="bg-white rounded-xl shadow-xl px-3 py-2 whitespace-nowrap border-2 border-blue-400">
            <p className="text-xs text-gray-800">{item.name}</p>
            <p className="text-xs text-blue-600 mt-1">Drag to bin &rarr;</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

interface BinProps {
  binType: 'recyclable' | 'compost' | 'general';
  title: string;
  icon: any;
  color: string;
  items: WasteItem[];
  onDrop: (itemId: number, binType: string) => void;
}

const Bin = ({ binType, title, icon: Icon, color, items, onDrop }: BinProps) => {
  const [isWrongDrop, setIsWrongDrop] = useState(false);
  const [wrongMessage, setWrongMessage] = useState('');
  const [isCorrectDrop, setIsCorrectDrop] = useState(false);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'waste',
    drop: (item: { id: number; correctBin: string }) => {
      if (item.correctBin === binType) {
        setIsCorrectDrop(true);
        setTimeout(() => {
          onDrop(item.id, binType);
          setIsCorrectDrop(false);
        }, 500);
      } else {
        setIsWrongDrop(true);
        setWrongMessage('Wrong bin ⚠️ try another one!');
        setTimeout(() => {
          setIsWrongDrop(false);
          setWrongMessage('');
        }, 1500);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }), [binType]);

  return (
    <div className="flex-1 relative">
      <motion.div
        ref={drop}
        animate={
          isWrongDrop 
            ? { x: [-5, 5, -5, 5, 0] } 
            : isCorrectDrop 
            ? { scale: [1, 1.05, 1] }
            : {}
        }
        className={`h-full rounded-3xl p-4 transition-all border-4 ${
          isOver 
            ? `${color.replace('bg-', 'bg-').replace('-500', '-300')} border-blue-500 shadow-2xl scale-105` 
            : isCorrectDrop
            ? 'bg-green-100 border-green-500'
            : `${color} border-gray-300`
        }`}
        style={{ minHeight: '380px' }}
      >
        {/* Bin Header */}
        <div className="text-center mb-4">
          <div className={`inline-flex items-center justify-center w-16 h-16 ${color.replace('bg-', 'bg-').replace('-100', '-200')} rounded-full shadow-md mb-2`}>
            <Icon className="w-8 h-8 text-gray-700" />
          </div>
          <h4 className="text-gray-800 mb-1">{title}</h4>
        </div>

        {/* Bin Body */}
        <div className="relative bg-white/60 backdrop-blur-sm rounded-2xl p-3 min-h-[240px] border-2 border-dashed border-gray-400">
          <div className="space-y-2">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ scale: 0, opacity: 0, y: -20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="bg-white rounded-lg p-2 shadow-sm flex items-center gap-2 border-2 border-green-200"
                >
                  <div className="text-2xl">{item.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-800 truncate">{item.name}</p>
                  </div>
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {items.length === 0 && !isOver && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
              Drop items here
            </div>
          )}

          {isOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-blue-400/20 rounded-2xl pointer-events-none flex items-center justify-center"
            >
              <div className="text-4xl">♻️</div>
            </motion.div>
          )}

          {isWrongDrop && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white px-3 py-2 rounded-xl shadow-lg flex items-center gap-2 text-xs whitespace-nowrap z-20"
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
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white px-3 py-2 rounded-xl shadow-lg flex items-center gap-2 text-xs whitespace-nowrap z-20"
            >
              <Check className="w-4 h-4" />
              Correct!
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

interface Scene2Props {
  onComplete: () => void;
  timerSeconds: number;
  recordedSeconds?: number;
}

const Scene2Content = ({ onComplete, timerSeconds, recordedSeconds }: Scene2Props) => {
  const [placedItems, setPlacedItems] = useState<{ [key: string]: WasteItem[] }>({
    recyclable: [],
    compost: [],
    general: [],
  });
  const [sortedCount, setSortedCount] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const displayTimerSeconds = recordedSeconds ?? timerSeconds;
  const [completionSecondsState, setCompletionSecondsState] = useState<number | null>(recordedSeconds ?? null);
  const completionSeconds = completionSecondsState ?? displayTimerSeconds;
  const completionNotifiedRef = useRef(false);
  const completionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestCompletionContextRef = useRef({
    onComplete,
    recordedSeconds,
    timerSeconds,
  });

  const handleDrop = (itemId: number, binType: string) => {
    const item = WASTE_ITEMS.find((i) => i.id === itemId);
    if (item) {
      setPlacedItems((prev) => ({
        ...prev,
        [binType]: [...prev[binType], item],
      }));
      setSortedCount((prev) => prev + 1);
      setSelectedItemId(null);
    }
  };

  const handleSelectItem = (itemId: number) => {
    setSelectedItemId(itemId);
  };

  const progress = (sortedCount / WASTE_ITEMS.length) * 100;
  const allSorted = sortedCount === WASTE_ITEMS.length;

  useEffect(() => {
    latestCompletionContextRef.current = {
      onComplete,
      recordedSeconds,
      timerSeconds,
    };
  }, [onComplete, recordedSeconds, timerSeconds]);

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
    const { recordedSeconds: latestRecorded, timerSeconds: latestTimer } = latestCompletionContextRef.current;
    setCompletionSecondsState(latestRecorded ?? latestTimer);
    completionTimeoutRef.current = setTimeout(() => {
      latestCompletionContextRef.current.onComplete();
    }, 5000);
  }, [allSorted]);

  useEffect(() => {
    return () => {
      if (completionTimeoutRef.current) {
        clearTimeout(completionTimeoutRef.current);
        completionTimeoutRef.current = null;
      }
    };
  }, []);

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h2 className="text-gray-800 mb-2">Let's sort the waste that we just created!</h2>
        <p className="text-gray-600 mb-2">Step 2: Sort Your Waste. Click items to see what they are, then drag to the correct bin</p>
        <div className="bg-green-100 text-green-800 text-xs font-semibold inline-flex items-center gap-1 px-3 py-1 rounded-full shadow-sm mb-2">
          <Clock className="w-3 h-3" />
          <span>Task 2 Timer: {displayTimerSeconds}s</span>
        </div>
        <div className="flex items-center gap-4">
          <Progress value={progress} className="flex-1 h-3" />
          <Badge variant="secondary">{sortedCount} / {WASTE_ITEMS.length}</Badge>
        </div>
      </motion.div>

      <div className="grid grid-cols-[400px_1fr] gap-6">
        {/* Left side - Waste Items */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl p-6 shadow-xl border-2 border-slate-300"
        >
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 mb-4 text-center border border-slate-300">
            <h3 className="text-gray-800">♻️ Waste Items</h3>
            <p className="text-xs text-gray-600 mt-1">Click to identify</p>
          </div>

          <div className="grid grid-cols-3 gap-x-16 gap-y-32 sm:gap-x-20 sm:gap-y-36 place-items-center">
            {WASTE_ITEMS.map((item) => (
              <DraggableWasteItem
                key={item.id}
                item={item}
                isPlaced={Object.values(placedItems).flat().some((i) => i.id === item.id)}
                isSelected={selectedItemId === item.id}
                onSelect={handleSelectItem}
              />
            ))}
          </div>
        </motion.div>

        {/* Right side - Bins */}
        <div className="grid grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Bin
              binType="recyclable"
              title="Recyclable"
              icon={Recycle}
              color="bg-blue-100"
              items={placedItems.recyclable}
              onDrop={handleDrop}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Bin
              binType="compost"
              title="Compost"
              icon={Leaf}
              color="bg-green-100"
              items={placedItems.compost}
              onDrop={handleDrop}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Bin
              binType="general"
              title="General Waste"
              icon={Trash2}
              color="bg-gray-100"
              items={placedItems.general}
              onDrop={handleDrop}
            />
          </motion.div>
        </div>
      </div>

      {/* Instructions */}
      {!selectedItemId && sortedCount === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 mt-6 max-w-2xl mx-auto"
        >
          <p className="text-sm text-blue-800">
            ℹ️ <span className="font-semibold">How to sort:</span>
          </p>
          <ol className="text-xs text-blue-700 mt-2 space-y-1 ml-4 list-decimal">
            <li>Click on a waste item to see what it is</li>
            <li>Drag it to the correct bin (Recyclable, Compost, or General)</li>
            <li>Sort all items to proceed to the next step</li>
          </ol>
        </motion.div>
      )}

      {allSorted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center bg-green-50 border-2 border-green-300 rounded-3xl p-6"
        >
          <div className="text-6xl mb-4">🌟</div>
          <h3 className="text-gray-800 mb-2">Excellent! All waste sorted correctly!</h3>
          <p className="text-gray-600 text-sm mb-1">You've spent {completionSeconds}s on Task 2.</p>
          <p className="text-gray-600 text-sm mb-4">Moving to AR Recognition in 5 seconds...</p>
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

export default function Scene2Recycling(props: Scene2Props) {
  return <Scene2Content {...props} />;
}


















