/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Delete, 
  RotateCcw, 
  Equal, 
  Plus, 
  Minus, 
  X, 
  Divide, 
  History, 
  Copy, 
  Check,
  ChevronRight,
  Sun,
  Moon,
  HelpCircle,
  Percent,
  X as CloseIcon,
  FlaskConical,
  LayoutGrid,
  Store,
  GraduationCap,
  Settings2,
  Tag,
  Receipt
} from 'lucide-react';

interface HistoryItem {
  expression: string;
  result: string;
  timestamp: number;
}

type AppMode = 'basic' | 'scientific' | 'shopkeeper' | 'banker';

export default function App() {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [isWaitingForOperand, setIsWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [showTaxSettings, setShowTaxSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mode, setMode] = useState<AppMode>('basic');
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [taxRate, setTaxRate] = useState(18);
  const [discountRate, setDiscountRate] = useState(10);
  const [interestRate, setInterestRate] = useState(5);
  const [copied, setCopied] = useState(false);
  
  // Long press logic
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const [isLongPressing, setIsLongPressing] = useState(false);

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b !== 0 ? a / b : 0;
      case '^': return Math.pow(a, b);
      default: return b;
    }
  };

  const handleNumber = useCallback((num: string) => {
    setDisplay(prev => {
      if (isWaitingForOperand) {
        setIsWaitingForOperand(false);
        return num;
      }
      return prev === '0' ? num : prev + num;
    });
  }, [isWaitingForOperand]);

  const handleOperator = useCallback((nextOperator: string) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operator) {
      const currentValue = prevValue || 0;
      const newValue = calculate(currentValue, inputValue, operator);
      setPrevValue(newValue);
      setDisplay(String(newValue));
    }

    setIsWaitingForOperand(true);
    setOperator(nextOperator);
  }, [display, prevValue, operator]);

  const handleEqual = useCallback(() => {
    const inputValue = parseFloat(display);

    if (operator && prevValue !== null) {
      const newValue = calculate(prevValue, inputValue, operator);
      const expression = `${prevValue} ${operator} ${inputValue}`;
      
      setHistory(prev => [{
        expression,
        result: String(newValue),
        timestamp: Date.now()
      }, ...prev].slice(0, 20));

      setDisplay(String(newValue));
      setPrevValue(null);
      setOperator(null);
      setIsWaitingForOperand(true);
    }
  }, [display, operator, prevValue]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setPrevValue(null);
    setOperator(null);
    setIsWaitingForOperand(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (isWaitingForOperand) {
      handleClear();
      return;
    }
    setDisplay(prev => {
      if (prev.length > 1) return prev.slice(0, -1);
      return '0';
    });
  }, [isWaitingForOperand, handleClear]);

  const startLongPress = () => {
    setIsLongPressing(false);
    longPressTimer.current = setTimeout(() => {
      setIsLongPressing(true);
      handleClear();
      // Visual feedback for long press
      const audio = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YV9vT18=');
      audio.volume = 0.1;
      audio.play().catch(() => {});
    }, 600);
  };

  const endLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      if (!isLongPressing) {
        handleBackspace();
      }
    }
    setIsLongPressing(false);
  };

  const handleDecimal = useCallback(() => {
    if (isWaitingForOperand) {
      setDisplay('0.');
      setIsWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(prev => prev + '.');
    }
  }, [display, isWaitingForOperand]);

  const handlePercentage = useCallback(() => {
    const value = parseFloat(display);
    setDisplay(String(value / 100));
  }, [display]);

  const handleTax = () => {
    const val = parseFloat(display);
    const result = val + (val * (taxRate / 100));
    setDisplay(String(result.toFixed(2)));
    setIsWaitingForOperand(true);
  };

  const handleDiscount = () => {
    const val = parseFloat(display);
    const result = val - (val * (discountRate / 100));
    setDisplay(String(result.toFixed(2)));
    setIsWaitingForOperand(true);
  };

  const handleInterest = () => {
    const val = parseFloat(display);
    const result = val + (val * (interestRate / 100));
    setDisplay(String(result.toFixed(2)));
    setIsWaitingForOperand(true);
  };

  const handleROI = () => {
    if (prevValue !== null) {
      const current = parseFloat(display);
      const roi = ((current - prevValue) / prevValue) * 100;
      setDisplay(String(roi.toFixed(2)) + '%');
      setIsWaitingForOperand(true);
    }
  };

  const handleScientific = (func: string) => {
    const val = parseFloat(display);
    let result = 0;
    switch (func) {
      case 'sqrt': result = Math.sqrt(val); break;
      case 'sin': result = Math.sin(val * (Math.PI / 180)); break;
      case 'cos': result = Math.cos(val * (Math.PI / 180)); break;
      case 'tan': result = Math.tan(val * (Math.PI / 180)); break;
      case 'log': result = Math.log10(val); break;
      case 'pi': setDisplay(String(Math.PI)); return;
      case 'e': setDisplay(String(Math.E)); return;
      default: return;
    }
    setDisplay(String(result));
    setIsWaitingForOperand(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(display);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleNumber(e.key);
      if (e.key === '.') handleDecimal();
      if (e.key === '+') handleOperator('+');
      if (e.key === '-') handleOperator('-');
      if (e.key === '*') handleOperator('*');
      if (e.key === '/') handleOperator('/');
      if (e.key === '%') handlePercentage();
      if (e.key === 'Enter' || e.key === '=') handleEqual();
      if (e.key === 'Backspace') handleBackspace();
      if (e.key === 'Escape') handleClear();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumber, handleOperator, handleEqual, handleBackspace, handleClear, handleDecimal, handlePercentage]);

  const basicButtons = [
    { label: '7', action: () => handleNumber('7'), type: 'number' },
    { label: '8', action: () => handleNumber('8'), type: 'number' },
    { label: '9', action: () => handleNumber('9'), type: 'number' },
    { label: '*', action: () => handleOperator('*'), type: 'operator', icon: <X size={20} /> },
    { label: '4', action: () => handleNumber('4'), type: 'number' },
    { label: '5', action: () => handleNumber('5'), type: 'number' },
    { label: '6', action: () => handleNumber('6'), type: 'number' },
    { label: '-', action: () => handleOperator('-'), type: 'operator', icon: <Minus size={20} /> },
    { label: '1', action: () => handleNumber('1'), type: 'number' },
    { label: '2', action: () => handleNumber('2'), type: 'number' },
    { label: '3', action: () => handleNumber('3'), type: 'number' },
    { label: '+', action: () => handleOperator('+'), type: 'operator', icon: <Plus size={20} /> },
    { label: '0', action: () => handleNumber('0'), type: 'number', span: 'col-span-2' },
    { label: '.', action: handleDecimal, type: 'number' },
    { label: '=', action: handleEqual, type: 'equals', icon: <Equal size={20} /> },
  ];

  const scientificButtons = [
    { label: 'sin', action: () => handleScientific('sin'), type: 'sci', icon: null },
    { label: 'cos', action: () => handleScientific('cos'), type: 'sci', icon: null },
    { label: 'tan', action: () => handleScientific('tan'), type: 'sci', icon: null },
    { label: '√', action: () => handleScientific('sqrt'), type: 'sci', icon: null },
    { label: 'log', action: () => handleScientific('log'), type: 'sci', icon: null },
    { label: 'xʸ', action: () => handleOperator('^'), type: 'sci', icon: null },
    { label: 'π', action: () => handleScientific('pi'), type: 'sci', icon: null },
    { label: 'e', action: () => handleScientific('e'), type: 'sci', icon: null },
  ];

  const shopkeeperButtons = [
    { label: `+${taxRate}%`, action: handleTax, type: 'shop', icon: <Receipt size={18} /> },
    { label: `-${discountRate}%`, action: handleDiscount, type: 'shop', icon: <Tag size={18} /> },
    { label: 'SET', action: () => setShowTaxSettings(true), type: 'shop', icon: <Settings2 size={18} /> },
  ];

  const bankerButtons = [
    { label: 'ROI', action: handleROI, type: 'bank', icon: <Percent size={18} /> },
    { label: `INT ${interestRate}%`, action: handleInterest, type: 'bank', icon: <Plus size={18} /> },
    { label: 'SET', action: () => setShowTaxSettings(true), type: 'bank', icon: <Settings2 size={18} /> },
  ];

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 font-sans transition-colors duration-300 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-100 text-neutral-900'}`}>
      
      {/* Onboarding Overlay */}
      <AnimatePresence>
        {!hasCompletedOnboarding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className={`max-w-2xl w-full p-10 rounded-[3rem] shadow-2xl text-center ${isDarkMode ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200'}`}
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="w-20 h-20 bg-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-orange-500/20"
              >
                <LayoutGrid size={40} className="text-white" />
              </motion.div>
              
              <h2 className="text-4xl font-bold tracking-tight mb-4">Welcome to SmartCalc</h2>
              <p className="text-neutral-500 mb-12 text-lg">To give you the best experience, tell us how you'll use the app.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { id: 'basic', label: 'Student', desc: 'Simple & Clean', icon: <GraduationCap size={24} />, color: 'bg-blue-500' },
                  { id: 'scientific', label: 'Scientist', desc: 'Advanced Math', icon: <FlaskConical size={24} />, color: 'bg-purple-500' },
                  { id: 'shopkeeper', label: 'Shopkeeper', desc: 'Tax & Discounts', icon: <Store size={24} />, color: 'bg-orange-500' },
                  { id: 'banker', label: 'Banker', desc: 'ROI & Interest', icon: <Percent size={24} />, color: 'bg-emerald-500' },
                ].map((persona) => (
                  <button
                    key={persona.id}
                    onClick={() => {
                      setMode(persona.id as AppMode);
                      setHasCompletedOnboarding(true);
                    }}
                    className={`group p-6 rounded-[2rem] border-2 transition-all text-left hover:scale-105 active:scale-95 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 hover:border-orange-500' : 'bg-neutral-50 border-neutral-100 hover:border-orange-500'}`}
                  >
                    <div className={`w-12 h-12 ${persona.color} rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg`}>
                      {persona.icon}
                    </div>
                    <div className="font-bold text-lg mb-1">{persona.label}</div>
                    <div className="text-xs text-neutral-500 uppercase tracking-widest font-medium">{persona.desc}</div>
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => setHasCompletedOnboarding(true)}
                className="mt-12 text-sm text-neutral-500 hover:text-orange-500 transition-colors font-medium"
              >
                I'll decide later
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row gap-6 w-full max-w-5xl items-start justify-center">
        
        {/* Main Calculator Card */}
        <motion.div 
          layout
          className={`p-6 rounded-[2.5rem] shadow-2xl border relative overflow-hidden transition-all duration-500 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'} ${mode !== 'basic' ? 'w-full max-w-md md:max-w-xl' : 'w-full max-w-xs'}`}
        >
          {/* Header Actions */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex gap-1">
              <div className="relative">
                <button 
                  onClick={() => setShowModeMenu(!showModeMenu)}
                  className={`p-2 rounded-full transition-all ${showModeMenu ? 'bg-orange-500 text-white' : 'text-neutral-500 hover:bg-neutral-800/10'}`}
                >
                  <LayoutGrid size={20} />
                </button>
                {/* Mode Menu Dropdown */}
                <AnimatePresence>
                  {showModeMenu && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className={`absolute top-full left-0 mt-2 w-48 p-2 rounded-2xl shadow-2xl border z-50 ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-200'}`}
                    >
                      {[
                        { id: 'basic', label: 'Student', icon: <GraduationCap size={16} /> },
                        { id: 'scientific', label: 'Scientific', icon: <FlaskConical size={16} /> },
                        { id: 'shopkeeper', label: 'Shopkeeper', icon: <Store size={16} /> },
                        { id: 'banker', label: 'Banker', icon: <Store size={16} /> },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => { setMode(m.id as AppMode); setShowModeMenu(false); }}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${mode === m.id ? 'bg-orange-500 text-white' : 'text-neutral-400 hover:bg-neutral-700/50'}`}
                        >
                          {m.icon}
                          {m.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button 
                onClick={() => setShowHistory(!showHistory)}
                className={`p-2 rounded-full transition-colors ${showHistory ? 'bg-orange-500 text-white' : 'text-neutral-500 hover:bg-neutral-800/10'}`}
              >
                <History size={20} />
              </button>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setShowHelp(true)} className="p-2 text-neutral-500 hover:bg-neutral-800/10 rounded-full"><HelpCircle size={20} /></button>
              <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 text-neutral-500 hover:bg-neutral-800/10 rounded-full">{isDarkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
              <button onClick={copyToClipboard} className="p-2 text-neutral-500 hover:bg-neutral-800/10 rounded-full">{copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}</button>
            </div>
          </div>

            {/* Display Area */}
            <div className="mb-8 text-right px-2">
              <div className={`h-6 text-sm font-mono mb-2 truncate ${isDarkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>
                {prevValue !== null ? `${prevValue} ${operator || ''}` : ''}
                {mode === 'shopkeeper' && <span className="ml-2 text-orange-500 opacity-50">Shop Mode</span>}
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={display}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`${mode !== 'basic' ? 'text-5xl md:text-7xl' : 'text-6xl'} font-light tracking-tighter truncate transition-all`}
                >
                  {display}
                </motion.div>
              </AnimatePresence>
            </div>

          {/* Keypad */}
          <div className="flex flex-col gap-3">
            {/* Top Row: Erase, Percent, Divide */}
            <div className={`grid ${mode !== 'basic' ? 'grid-cols-4 md:grid-cols-5' : 'grid-cols-4'} gap-3`}>
              <motion.button
                onMouseDown={startLongPress}
                onMouseUp={endLongPress}
                onMouseLeave={endLongPress}
                onTouchStart={startLongPress}
                onTouchEnd={endLongPress}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                className={`col-span-2 flex items-center justify-center h-14 rounded-2xl text-xl font-medium transition-all relative overflow-hidden ${isDarkMode ? 'bg-neutral-800 text-red-500' : 'bg-neutral-100 text-red-600'}`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={display === '0' ? 'reset' : 'del'}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex items-center gap-2"
                  >
                    {display === '0' ? <RotateCcw size={20} /> : <Delete size={20} />}
                    <span className="text-xs font-bold uppercase tracking-widest opacity-50">
                      {display === '0' ? 'Clear' : 'Del'}
                    </span>
                  </motion.div>
                </AnimatePresence>
                {/* Long press progress bar */}
                {longPressTimer.current && (
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.6, ease: "linear" }}
                    className="absolute bottom-0 left-0 h-1 bg-red-500/30"
                  />
                )}
              </motion.button>
              <button 
                onClick={handlePercentage}
                className={`flex items-center justify-center h-14 rounded-2xl text-xl font-medium transition-all ${isDarkMode ? 'bg-neutral-800 text-orange-500' : 'bg-neutral-100 text-orange-600'}`}
              >
                <Percent size={20} />
              </button>
              <button 
                onClick={() => handleOperator('/')}
                className={`flex items-center justify-center h-14 rounded-2xl text-xl font-medium transition-all ${isDarkMode ? 'bg-neutral-800 text-orange-500' : 'bg-neutral-100 text-orange-600'}`}
              >
                <Divide size={20} />
              </button>
              {mode !== 'basic' && <div className="hidden md:block"></div>}
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              {/* Specialized Column */}
              {mode !== 'basic' && (
                <div className="grid grid-cols-4 md:grid-cols-1 gap-3 md:w-24">
                  {(mode === 'scientific' ? scientificButtons : mode === 'shopkeeper' ? shopkeeperButtons : bankerButtons).map((btn, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={btn.action}
                      className={`h-14 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all flex flex-col items-center justify-center gap-1 ${mode === 'scientific' ? (isDarkMode ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-purple-50 text-purple-600 border border-purple-100') : mode === 'shopkeeper' ? (isDarkMode ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'bg-orange-50 text-orange-600 border border-orange-100') : (isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border border-emerald-100')}`}
                    >
                      {btn.icon && <span>{btn.icon}</span>}
                      <span>{btn.label}</span>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Basic Buttons */}
              <div className="grid grid-cols-4 gap-3 flex-1">
                {basicButtons.map((btn, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={btn.action}
                    className={`
                      flex items-center justify-center h-14 rounded-2xl text-xl font-medium transition-all
                      ${btn.span || ''}
                      ${btn.type === 'number' ? (isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700 text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-900') : ''}
                      ${btn.type === 'operator' ? (isDarkMode ? 'bg-neutral-800 text-orange-500 hover:bg-neutral-700' : 'bg-neutral-100 text-orange-600 hover:bg-neutral-200') : ''}
                      ${btn.type === 'equals' ? 'bg-orange-500 text-white hover:bg-orange-400 shadow-lg shadow-orange-500/20' : ''}
                    `}
                  >
                    {btn.icon || btn.label}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tax Settings Modal */}
        <AnimatePresence>
          {showTaxSettings && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className={`max-w-md w-full p-8 rounded-[2.5rem] shadow-2xl relative ${isDarkMode ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`}>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3"><Settings2 className="text-orange-500" />Shop Settings</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2">Sales Tax Rate (%)</label>
                    <input type="number" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className={`w-full p-4 rounded-2xl border text-xl font-bold outline-none focus:border-orange-500 transition-colors ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2">Default Discount (%)</label>
                    <input type="number" value={discountRate} onChange={(e) => setDiscountRate(Number(e.target.value))} className={`w-full p-4 rounded-2xl border text-xl font-bold outline-none focus:border-orange-500 transition-colors ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2">Interest Rate (%)</label>
                    <input type="number" value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} className={`w-full p-4 rounded-2xl border text-xl font-bold outline-none focus:border-orange-500 transition-colors ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`} />
                  </div>
                </div>
                <button onClick={() => setShowTaxSettings(false)} className="mt-8 w-full py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-400 transition-colors">Save Settings</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Panel (Desktop) */}
        <AnimatePresence>
          {showHistory && (
            <>
              {/* Desktop Sidebar */}
              <motion.div
                initial={{ opacity: 0, x: -20, width: 0 }}
                animate={{ opacity: 1, x: 0, width: 'auto' }}
                exit={{ opacity: 0, x: -20, width: 0 }}
                className={`hidden md:block rounded-[2.5rem] border w-80 h-[580px] overflow-hidden shadow-2xl transition-colors duration-300 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'}`}
              >
                <div className="p-6 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <History size={18} className="text-orange-500" />
                      History
                    </h3>
                    <button 
                      onClick={() => setHistory([])}
                      className="text-xs text-neutral-500 hover:text-red-500 transition-colors"
                    >
                      Clear All
                    </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    {history.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-neutral-600 text-sm text-center">
                        <History size={40} className="mb-2 opacity-20" />
                        <p>No calculations yet</p>
                      </div>
                    ) : (
                      history.map((item) => (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          key={item.timestamp}
                          className={`group p-4 rounded-2xl border border-transparent transition-all cursor-pointer ${isDarkMode ? 'bg-neutral-800/50 hover:border-neutral-700' : 'bg-neutral-50 hover:border-neutral-200'}`}
                          onClick={() => {
                            setDisplay(item.result);
                            setIsWaitingForOperand(true);
                          }}
                        >
                          <div className="text-xs text-neutral-500 font-mono mb-1 flex justify-between items-center">
                            {item.expression}
                            <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <div className={`text-xl font-medium ${isDarkMode ? 'text-white' : 'text-neutral-900'}`}>
                            {item.result}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Mobile Modal */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-end md:hidden p-4 bg-black/60 backdrop-blur-sm"
                onClick={() => setShowHistory(false)}
              >
                <motion.div 
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className={`w-full max-h-[80vh] p-6 rounded-t-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col ${isDarkMode ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-12 h-1.5 bg-neutral-500/20 rounded-full mx-auto mb-6" />
                  
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <History size={20} className="text-orange-500" />
                      History
                    </h3>
                    <button 
                      onClick={() => setHistory([])}
                      className="text-sm text-neutral-500 font-medium"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar pb-8">
                    {history.length === 0 ? (
                      <div className="py-20 flex flex-col items-center justify-center text-neutral-600 text-sm text-center">
                        <History size={48} className="mb-3 opacity-20" />
                        <p>No calculations yet</p>
                      </div>
                    ) : (
                      history.map((item) => (
                        <motion.div 
                          key={item.timestamp}
                          className={`p-5 rounded-2xl border transition-all active:scale-95 ${isDarkMode ? 'bg-neutral-800/50 border-neutral-800' : 'bg-neutral-50 border-neutral-100'}`}
                          onClick={() => {
                            setDisplay(item.result);
                            setIsWaitingForOperand(true);
                            setShowHistory(false);
                          }}
                        >
                          <div className="text-xs text-neutral-500 font-mono mb-1">
                            {item.expression}
                          </div>
                          <div className="text-2xl font-semibold">
                            {item.result}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Help Modal */}
        <AnimatePresence>
          {showHelp && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className={`max-w-md w-full p-8 rounded-[2.5rem] shadow-2xl relative ${isDarkMode ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`}
              >
                <button 
                  onClick={() => setShowHelp(false)}
                  className="absolute top-6 right-6 p-2 hover:bg-neutral-800/10 rounded-full transition-colors"
                >
                  <CloseIcon size={24} />
                </button>
                
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <HelpCircle className="text-orange-500" />
                  How to use
                </h3>
                
                <div className="space-y-6 text-neutral-500">
                  <section>
                    <h4 className="font-semibold text-orange-500 mb-2 uppercase text-xs tracking-widest">Smart Erase</h4>
                    <p className="text-sm leading-relaxed">Click once to delete a digit. **Long press** to clear everything instantly.</p>
                  </section>
                  
                  <section>
                    <h4 className="font-semibold text-purple-500 mb-2 uppercase text-xs tracking-widest">Scientific Mode</h4>
                    <p className="text-sm leading-relaxed">Click the flask icon to unlock advanced math like Sin, Cos, and Square Roots.</p>
                  </section>
                  
                  <section>
                    <h4 className="font-semibold text-orange-500 mb-2 uppercase text-xs tracking-widest">Shortcuts</h4>
                    <ul className="text-sm space-y-1">
                      <li>• <kbd className="bg-neutral-800 px-1 rounded text-xs">Esc</kbd> to Clear All</li>
                      <li>• <kbd className="bg-neutral-800 px-1 rounded text-xs">Backspace</kbd> to Delete</li>
                    </ul>
                  </section>
                  
                  <section className="pt-4 border-t border-neutral-800/50">
                    <button 
                      onClick={() => {
                        setHasCompletedOnboarding(false);
                        setShowHelp(false);
                      }}
                      className="w-full py-3 px-4 rounded-xl border border-neutral-800 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <RotateCcw size={14} />
                      Reset App Experience
                    </button>
                  </section>
                </div>
                
                <button 
                  onClick={() => setShowHelp(false)}
                  className="mt-8 w-full py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-400 transition-colors"
                >
                  Got it!
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #444;
        }
        kbd {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
        }
      `}</style>
    </div>
  );
}




