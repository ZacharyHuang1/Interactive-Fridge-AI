import { useEffect, useRef, useState } from 'react';
import Scene1FridgeSorting from './components/Scene1FridgeSorting';
import Scene2Recycling from './components/Scene2Recycling';
import Scene3ARSimulation from './components/Scene3ARSimulation';
import Scene4Dashboard from './components/Scene4Dashboard';

export default function App() {
  const [currentScene, setCurrentScene] = useState(1);
  const [sortedItems, setSortedItems] = useState<any[]>([]);
  const [taskTimes, setTaskTimes] = useState<{ task1?: number; task2?: number }>({});
  const [sceneStartTime, setSceneStartTime] = useState<number>(Date.now());
  const [currentTaskSeconds, setCurrentTaskSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoAdvanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ensureToday = () => {
    const today = new Date().toISOString().slice(0, 10);
    const stored = localStorage.getItem('ff_timer_last_date');
    if (stored !== today) {
      localStorage.setItem('ff_timer_last_date', today);
    }
  };

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    let start: number | null = null;

    if (currentScene === 1) {
      if (taskTimes.task1 !== undefined) {
        setCurrentTaskSeconds(taskTimes.task1);
      } else {
        start = Date.now();
        setSceneStartTime(start);
        setCurrentTaskSeconds(0);
      }
    } else if (currentScene === 2) {
      if (taskTimes.task2 !== undefined) {
        setCurrentTaskSeconds(taskTimes.task2);
      } else {
        start = Date.now();
        setSceneStartTime(start);
        setCurrentTaskSeconds(0);
      }
    } else {
      setCurrentTaskSeconds(0);
    }

    if (start !== null) {
      ensureToday();
      timerRef.current = setInterval(() => {
        setCurrentTaskSeconds(Math.round((Date.now() - start!) / 1000));
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [currentScene, taskTimes]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimeoutRef.current) {
        clearTimeout(autoAdvanceTimeoutRef.current);
        autoAdvanceTimeoutRef.current = null;
      }
    };
  }, [currentScene]);


  const handleScene1Complete = (items: any[]) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const elapsedSeconds = Math.round((Date.now() - sceneStartTime) / 1000);
    setTaskTimes((prev) => ({ ...prev, task1: elapsedSeconds }));
    setCurrentTaskSeconds(elapsedSeconds);
    setSortedItems(items);

    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
    }

    autoAdvanceTimeoutRef.current = setTimeout(() => {
      setSceneStartTime(Date.now());
      setCurrentTaskSeconds(0);
      setCurrentScene(2);
      autoAdvanceTimeoutRef.current = null;
    }, 5000);
  };

  const handleScene2Complete = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const elapsedSeconds = Math.round((Date.now() - sceneStartTime) / 1000);
    setTaskTimes((prev) => ({ ...prev, task2: elapsedSeconds }));
    setCurrentTaskSeconds(elapsedSeconds);

    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
    }

    autoAdvanceTimeoutRef.current = setTimeout(() => {
      setSceneStartTime(Date.now());
      setCurrentTaskSeconds(0);
      setCurrentScene(3);
      autoAdvanceTimeoutRef.current = null;
    }, 5000);
  };

  const handleScene3Complete = (detectedItems: any[]) => {
    setCurrentScene(4);
  };

  const handlePlayAgain = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
    setCurrentScene(1);
    setSortedItems([]);
    setTaskTimes({});
    setSceneStartTime(Date.now());
    setCurrentTaskSeconds(0);
  };

  const scene1TimerDisplay = taskTimes.task1 ?? (currentScene === 1 ? currentTaskSeconds : 0);
  const scene2TimerDisplay = taskTimes.task2 ?? (currentScene === 2 ? currentTaskSeconds : 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Top Navigation Bar */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-8 py-4 flex items-center justify-between">
          <h1 className="text-gray-800">Fresh Fridge AI</h1>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((scene) => (
              <button
                key={scene}
                onClick={() => setCurrentScene(scene)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-110 ${
                  currentScene === scene
                    ? 'bg-blue-500 text-white'
                    : currentScene > scene
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                }`}
              >
                {scene}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scene Container */}
      <div className="max-w-[1440px] mx-auto">
        {currentScene === 1 && (
          <Scene1FridgeSorting
            onComplete={handleScene1Complete}
            timerSeconds={scene1TimerDisplay}
            recordedSeconds={taskTimes.task1}
          />
        )}
        {currentScene === 2 && (
          <Scene2Recycling
            onComplete={handleScene2Complete}
            timerSeconds={scene2TimerDisplay}
            recordedSeconds={taskTimes.task2}
          />
        )}
        {currentScene === 3 && <Scene3ARSimulation onComplete={handleScene3Complete} />}
        {currentScene === 4 && (
          <Scene4Dashboard
            sortedItems={sortedItems}
            onPlayAgain={handlePlayAgain}
          />
        )}
      </div>
    </div>
  );
}




