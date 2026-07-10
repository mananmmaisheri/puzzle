import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Search, X, Eye } from 'lucide-react';
import { cn } from './utils';

/* ========================================================================== */
/*                      DATA STRUCTURE DEFINITIONS (DSA)                      */
/* ========================================================================== */

// 1. STACK (Last-In, First-Out)
// Used to manage the user's password input. When they type a number, it's pushed.
// When they press backspace, the last digit is popped.
class Stack {
  constructor() {
    this.items = [];
  }
  push(element) {
    this.items.push(element);
  }
  pop() {
    if (this.isEmpty()) return null;
    return this.items.pop();
  }
  isEmpty() {
    return this.items.length === 0;
  }
  toString() {
    return this.items.join('');
  }
  get length() {
    return this.items.length;
  }
  clear() {
    this.items = [];
  }
}

// 2. QUEUE (First-In, First-Out)
// Used to manage the flow of hints. The oldest hint is given first (dequeued).
class Queue {
  constructor(items = []) {
    this.items = [...items];
  }
  enqueue(element) {
    this.items.push(element);
  }
  dequeue() {
    if (this.isEmpty()) return null;
    return this.items.shift();
  }
  isEmpty() {
    return this.items.length === 0;
  }
  toArray() {
    return [...this.items];
  }
}

// 3. LINKED LIST 
// Used to store the correct password sequence in memory securely.
class ListNode {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class LinkedList {
  constructor(sequenceArray) {
    this.head = null;
    let current = null;
    for (let val of sequenceArray) {
      const newNode = new ListNode(val);
      if (!this.head) {
        this.head = newNode;
        current = this.head;
      } else {
        current.next = newNode;
        current = newNode;
      }
    }
  }
  
  // Validates if the user's stack matches the linked list sequence
  verifyMatch(inputString) {
    let current = this.head;
    for (let char of inputString) {
      if (!current || current.value !== char) return false;
      current = current.next;
    }
    return current === null; // Must match exactly
  }
}

// 4. TREE
// Represents the security clearance levels of the Vault.
class TreeNode {
  constructor(name) {
    this.name = name;
    this.children = [];
  }
  addChild(node) {
    this.children.push(node);
  }
}

// Initialize the Data Structures
const CORRECT_SEQUENCE = new LinkedList(["7", "3", "9", "2"]);

const securityTree = new TreeNode("Root Security");
const vaultNode = new TreeNode("Vault Access");
securityTree.addChild(vaultNode);

const initialClues = [
  { id: 1, text: "The first digit is a lucky number...", position: { top: '15%', left: '15%' } },
  { id: 2, text: "The second digit is a triangle's sides...", position: { top: '70%', right: '20%' } },
  { id: 3, text: "The third digit is the largest single digit...", position: { bottom: '15%', left: '25%' } },
  { id: 4, text: "The final digit is an even prime number...", position: { top: '30%', right: '15%' } },
];

/* ========================================================================== */
/*                               REACT APP CORE                               */
/* ========================================================================== */

function App() {
  // Use Stack for user input
  const [inputStack] = useState(() => new Stack());
  const [displayCode, setDisplayCode] = useState(""); // Used to trigger React re-renders

  // Use Queue for clues
  const [clueQueue] = useState(() => new Queue(initialClues));
  const [availableClues, setAvailableClues] = useState(clueQueue.toArray());
  
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [activeClue, setActiveClue] = useState(null);

  const handleKeyPress = (num) => {
    if (unlocked || inputStack.length >= 4) return;
    setError(false);
    
    // DSA Action: Push to Stack
    inputStack.push(num);
    setDisplayCode(inputStack.toString());
  };

  const handleDelete = () => {
    if (unlocked || inputStack.isEmpty()) return;
    setError(false);
    
    // DSA Action: Pop from Stack
    inputStack.pop();
    setDisplayCode(inputStack.toString());
  };

  const handleClear = () => {
    if (unlocked) return;
    setError(false);
    
    // DSA Action: Clear Stack
    inputStack.clear();
    setDisplayCode(inputStack.toString());
  };

  useEffect(() => {
    if (inputStack.length === 4) {
      // DSA Action: Verify Stack against Linked List
      const isCorrect = CORRECT_SEQUENCE.verifyMatch(inputStack.toString());
      
      if (isCorrect) {
        setUnlocked(true);
      } else {
        setError(true);
        setTimeout(() => {
          inputStack.clear();
          setDisplayCode("");
          setError(false);
        }, 800);
      }
    }
  }, [displayCode, inputStack]);

  return (
    <div className="w-screen h-screen relative bg-zinc-950 overflow-hidden text-white flex items-center justify-center font-['Space_Grotesk']">
      
      {/* Background Lighting Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-zinc-950/80 to-zinc-950 pointer-events-none z-0" />

      {/* Render Clues from Queue */}
      <AnimatePresence>
        {!unlocked && availableClues.map(clue => (
          <motion.div
            key={clue.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{ position: 'absolute', ...clue.position }}
            className="z-10"
          >
            <motion.button
              whileHover={{ scale: 1.1, boxShadow: "0 0 20px rgba(16, 185, 129, 0.4)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveClue(clue)}
              className="w-14 h-14 rounded-full bg-zinc-900/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
            >
              <Eye className="w-6 h-6" />
            </motion.button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Clue Modal */}
      <AnimatePresence>
        {activeClue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setActiveClue(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-zinc-900/90 border border-zinc-700 p-8 rounded-2xl max-w-sm w-full mx-4 shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setActiveClue(null)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center justify-center mb-6">
                <Search className="w-8 h-8 text-emerald-400" />
              </div>
              <p className="text-center text-lg text-zinc-300 leading-relaxed font-light">
                "{activeClue.text}"
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Vault UI */}
      <motion.div 
        className="relative z-20 w-full max-w-md p-10 bg-zinc-900/40 backdrop-blur-2xl rounded-[40px] border border-white/5 shadow-2xl flex flex-col items-center"
        animate={error ? { x: [-10, 10, -10, 10, 0], transition: { duration: 0.4 } } : {}}
      >
        <motion.div 
          className="mb-10 p-6 rounded-full bg-zinc-950/50 shadow-inner border border-white/5"
          animate={{
            borderColor: unlocked ? 'rgba(16, 185, 129, 0.5)' : error ? 'rgba(239, 68, 68, 0.5)' : 'rgba(255, 255, 255, 0.05)',
            boxShadow: unlocked ? '0 0 40px rgba(16, 185, 129, 0.2) inset' : error ? '0 0 40px rgba(239, 68, 68, 0.2) inset' : 'none'
          }}
        >
          {unlocked ? (
            <Unlock className="w-12 h-12 text-emerald-400" />
          ) : (
            <Lock className="w-12 h-12 text-zinc-500" />
          )}
        </motion.div>

        {/* Display from Stack */}
        <div className="w-full h-20 mb-8 bg-zinc-950/80 rounded-2xl border border-white/10 flex items-center justify-center tracking-[1em] text-4xl font-bold font-mono relative overflow-hidden">
          <AnimatePresence mode="popLayout">
            {unlocked ? (
              <motion.span 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-emerald-400 tracking-normal"
              >
                ACCESS GRANTED
              </motion.span>
            ) : (
              <span className={cn(
                "transition-colors duration-300",
                error ? "text-red-500" : "text-white"
              )}>
                {displayCode.padEnd(4, '·')}
              </span>
            )}
          </AnimatePresence>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-4 w-full">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <KeypadButton 
              key={num} 
              num={num} 
              onClick={() => handleKeyPress(num.toString())} 
              disabled={unlocked}
            />
          ))}
          <KeypadButton 
            num={<X className="w-6 h-6" />} 
            onClick={handleClear} 
            disabled={unlocked || displayCode.length === 0}
            variant="danger"
          />
          <KeypadButton 
            num={0} 
            onClick={() => handleKeyPress("0")} 
            disabled={unlocked}
          />
          <KeypadButton 
            num={"←"} 
            onClick={handleDelete} 
            disabled={unlocked || displayCode.length === 0}
            variant="warning"
          />
        </div>
      </motion.div>

    </div>
  );
}

const KeypadButton = ({ num, onClick, disabled, variant = "default" }) => (
  <motion.button
    whileHover={!disabled ? { scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.1)" } : {}}
    whileTap={!disabled ? { scale: 0.95 } : {}}
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "h-16 rounded-xl flex items-center justify-center text-2xl font-medium transition-colors border border-white/5 bg-zinc-800/50",
      disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer shadow-sm",
      variant === "danger" && !disabled && "hover:text-red-400",
      variant === "warning" && !disabled && "hover:text-amber-400"
    )}
  >
    {num}
  </motion.button>
);

export default App;
