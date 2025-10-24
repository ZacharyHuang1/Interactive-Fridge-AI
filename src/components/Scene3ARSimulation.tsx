import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Check, Scan, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface DetectedItem {
  id: number;
  name: string;
  brand: string;
  weight: string;
  expiry: string;
  confidence: 'high' | 'medium';
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const DETECTED_ITEMS: DetectedItem[] = [
  { id: 1, name: 'Whole Milk', brand: 'Dairy Fresh', weight: '1L', expiry: '2025-10-28', confidence: 'high', icon: '🥛', x: 50, y: 80, width: 100, height: 120 },
  { id: 2, name: 'Greek Yogurt', brand: 'Chobani', weight: '500g', expiry: '2025-10-26', confidence: 'high', icon: '🥣', x: 180, y: 90, width: 90, height: 100 },
  { id: 3, name: 'Cherry Tomatoes', brand: 'Fresh Market', weight: '250g', expiry: '2025-10-24', confidence: 'medium', icon: '🍅', x: 300, y: 100, width: 110, height: 90 },
  { id: 4, name: 'Cheddar Cheese', brand: 'Cabot', weight: '200g', expiry: '2025-11-02', confidence: 'high', icon: '🧀', x: 440, y: 85, width: 95, height: 105 },
  { id: 5, name: 'Orange Juice', brand: 'Tropicana', weight: '1.5L', expiry: '2025-10-27', confidence: 'high', icon: '🧃', x: 70, y: 250, width: 85, height: 130 },
  { id: 6, name: 'Baby Carrots', brand: 'Organic', weight: '300g', expiry: '2025-10-25', confidence: 'medium', icon: '🥕', x: 190, y: 260, width: 100, height: 95 },
];

interface Scene3Props {
  onComplete: (items: DetectedItem[]) => void;
}

export default function Scene3ARSimulation({ onComplete }: Scene3Props) {
  const [isScanning, setIsScanning] = useState(true);
  const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<DetectedItem | null>(null);
  const [editedItem, setEditedItem] = useState<DetectedItem | null>(null);

  useState(() => {
    // Simulate scanning delay
    const timer = setTimeout(() => {
      setIsScanning(false);
      setDetectedItems(DETECTED_ITEMS);
    }, 2000);
    return () => clearTimeout(timer);
  });

  const handleItemClick = (item: DetectedItem) => {
    setSelectedItem(item);
    setEditedItem({ ...item });
  };

  const handleFieldChange = (field: keyof DetectedItem, value: string) => {
    if (editedItem) {
      setEditedItem({ ...editedItem, [field]: value });
    }
  };

  const handleSaveEdit = () => {
    if (editedItem) {
      setDetectedItems((prev) =>
        prev.map((item) => (item.id === editedItem.id ? editedItem : item))
      );
      setSelectedItem(null);
      setEditedItem(null);
    }
  };

  const handleConfirmStockIn = () => {
    onComplete(detectedItems);
  };

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 text-center"
      >
        <h2 className="text-gray-800 mb-2">Let's look at my prototype</h2>
        <p className="text-gray-600">In my prototype, when you point your camera to the items, they will be automatically detected. Click them if you want to make any changes, and put them in stock in the fridge.</p>
      </motion.div>

      <div className="grid grid-cols-[1fr_400px] gap-6">
        {/* AR Camera View */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl overflow-hidden shadow-2xl"
          style={{ height: '600px' }}
        >
          {/* Camera overlay */}
          <div className="absolute top-4 left-4 bg-red-500 text-white px-4 py-2 rounded-full flex items-center gap-2 text-sm shadow-lg">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
            AR Camera Active
          </div>

          {/* Simulated fridge shelf image */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-70"
            style={{
              backgroundImage: 'linear-gradient(to bottom, rgba(148, 163, 184, 0.3), rgba(226, 232, 240, 0.5))',
            }}
          >
            {/* Simulated fridge shelves */}
            <div className="absolute inset-0 flex flex-col justify-around p-12">
              <div className="h-1 bg-white/30 rounded" />
              <div className="h-1 bg-white/30 rounded" />
              <div className="h-1 bg-white/30 rounded" />
            </div>
          </div>

          {/* Scanning overlay */}
          <AnimatePresence>
            {isScanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-blue-500/20 flex items-center justify-center"
              >
                <motion.div
                  animate={{ y: [-300, 300] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-full h-1 bg-blue-400 shadow-lg shadow-blue-500"
                />
                <div className="absolute flex items-center gap-3 bg-white/90 px-6 py-4 rounded-2xl shadow-xl">
                  <Scan className="w-6 h-6 text-blue-600 animate-pulse" />
                  <span className="text-gray-800">Scanning fridge contents...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bounding boxes */}
          {!isScanning &&
            detectedItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleItemClick(item)}
                className={`absolute cursor-pointer transition-all flex items-center justify-center ${
                  item.confidence === 'high' ? 'border-2 border-green-400' : 'border-2 border-yellow-400'
                } ${selectedItem?.id === item.id ? 'ring-4 ring-blue-500' : ''}`}
                style={{
                  left: item.x,
                  top: item.y,
                  width: item.width,
                  height: item.height,
                }}
              >
                <div
                  className={`absolute -top-8 left-0 ${
                    item.confidence === 'high' ? 'bg-green-500' : 'bg-yellow-500'
                  } text-white px-3 py-1 rounded-lg text-xs shadow-lg whitespace-nowrap`}
                >
                  {item.name}
                  {item.confidence === 'medium' && (
                    <AlertCircle className="inline-block w-3 h-3 ml-1" />
                  )}
                </div>
                <div className="pointer-events-none text-4xl drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]">
                  {item.icon}
                </div>
              </motion.div>
            ))}

          {!isScanning && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/90 px-6 py-3 rounded-2xl shadow-xl"
            >
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <span className="text-gray-800">{detectedItems.length} items detected</span>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Detected Items Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-6 shadow-xl overflow-y-auto"
          style={{ maxHeight: '600px' }}
        >
          <h3 className="text-gray-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            Detected Items
          </h3>

          {isScanning ? (
            <div className="text-center py-12 text-gray-500">
              <Scan className="w-12 h-12 mx-auto mb-4 animate-pulse" />
              Scanning...
            </div>
          ) : selectedItem && editedItem ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-gray-700">Edit Item</h4>
                <Button variant="ghost" size="sm" onClick={() => setSelectedItem(null)}>
                  ← Back
                </Button>
              </div>

              <div>
                <Label>Name</Label>
                <Input
                  value={editedItem.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label>Brand</Label>
                <Input
                  value={editedItem.brand}
                  onChange={(e) => handleFieldChange('brand', e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label>Weight</Label>
                <Input
                  value={editedItem.weight}
                  onChange={(e) => handleFieldChange('weight', e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={editedItem.expiry}
                  onChange={(e) => handleFieldChange('expiry', e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <Button onClick={handleSaveEdit} className="w-full rounded-xl">
                Save Changes
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {detectedItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => handleItemClick(item)}
                  className="bg-gray-50 rounded-xl p-4 cursor-pointer hover:bg-gray-100 transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-gray-800">{item.name}</p>
                    <Badge
                      variant={item.confidence === 'high' ? 'default' : 'secondary'}
                      className={item.confidence === 'high' ? 'bg-green-500' : 'bg-yellow-500'}
                    >
                      {item.confidence === 'high' ? '✓' : '?'}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-xs text-gray-600">
                    <p>Brand: {item.brand}</p>
                    <p>Weight: {item.weight}</p>
                    <p>Expiry: {item.expiry}</p>
                  </div>
                </motion.div>
              ))}

              <Button
                onClick={handleConfirmStockIn}
                className="w-full mt-6 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-2xl py-6"
              >
                Confirm Stock-In
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
