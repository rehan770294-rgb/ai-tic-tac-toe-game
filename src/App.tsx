/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, RotateCcw, Trophy, User, Cpu } from 'lucide-react';

type Player = 'X' | 'O' | null;
type BoardState = Player[];

const WIN_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export default function App() {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<Player | 'Draw'>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [scores, setScores] = useState({ player: 0, ai: 0 });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Initialize Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
      setIsDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const checkWinner = (currentBoard: BoardState) => {
    for (const [a, b, c] of WIN_COMBINATIONS) {
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: [a, b, c] };
      }
    }
    if (currentBoard.every(cell => cell !== null)) {
      return { winner: 'Draw' as const, line: null };
    }
    return null;
  };

  // Minimax Algorithm
  const minimax = useCallback((currentBoard: BoardState, depth: number, isMaximizing: boolean): number => {
    const result = checkWinner(currentBoard);
    if (result?.winner === 'O') return 10 - depth;
    if (result?.winner === 'X') return depth - 10;
    if (result?.winner === 'Draw') return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'O';
          const score = minimax(currentBoard, depth + 1, false);
          currentBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'X';
          const score = minimax(currentBoard, depth + 1, true);
          currentBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }, []);

  const makeAiMove = useCallback((currentBoard: BoardState) => {
    setIsAiThinking(true);
    // Add a small delay for "thinking" feel
    setTimeout(() => {
      let bestScore = -Infinity;
      let move = -1;
      const boardCopy = [...currentBoard];

      for (let i = 0; i < 9; i++) {
        if (boardCopy[i] === null) {
          boardCopy[i] = 'O';
          const score = minimax(boardCopy, 0, false);
          boardCopy[i] = null;
          if (score > bestScore) {
            bestScore = score;
            move = i;
          }
        }
      }

      if (move !== -1) {
        const nextBoard = [...currentBoard];
        nextBoard[move] = 'O';
        setBoard(nextBoard);
        setIsXNext(true);
        setIsAiThinking(false);

        const result = checkWinner(nextBoard);
        if (result) {
          setWinner(result.winner);
          setWinningLine(result.line);
          if (result.winner === 'O') setScores(s => ({ ...s, ai: s.ai + 1 }));
        }
      }
    }, 600);
  }, [minimax]);

  const handleCellClick = (index: number) => {
    if (board[index] || winner || !isXNext || isAiThinking) return;

    const nextBoard = [...board];
    nextBoard[index] = 'X';
    setBoard(nextBoard);
    setIsXNext(false);

    const result = checkWinner(nextBoard);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      if (result.winner === 'X') setScores(s => ({ ...s, player: s.player + 1 }));
    } else {
      makeAiMove(nextBoard);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
    setIsAiThinking(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans transition-colors duration-300">
      {/* Header & Theme Toggle */}
      <div className="w-full max-w-md flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Tic-Tac-Toe</h1>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-slate-700" />}
        </button>
      </div>

      {/* Scoreboard */}
      <div className="w-full max-w-md grid grid-cols-2 gap-4 mb-8">
        <div className="bg-blue-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-blue-100 dark:border-slate-700 flex flex-col items-center shadow-sm">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1">
            <User className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Player (X)</span>
          </div>
          <span className="text-3xl font-bold">{scores.player}</span>
        </div>
        <div className="bg-rose-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-rose-100 dark:border-slate-700 flex flex-col items-center shadow-sm">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 mb-1">
            <Cpu className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">AI (O)</span>
          </div>
          <span className="text-3xl font-bold">{scores.ai}</span>
        </div>
      </div>

      {/* Game Status */}
      <div className="h-12 mb-4 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {winner ? (
            <motion.div
              key="winner"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 text-xl font-bold"
            >
              <Trophy className="w-6 h-6 text-yellow-500" />
              {winner === 'Draw' ? "It's a Draw!" : `${winner === 'X' ? 'Player' : 'AI'} Wins!`}
            </motion.div>
          ) : isAiThinking ? (
            <motion.div
              key="thinking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-slate-500 dark:text-slate-400 italic flex items-center gap-2"
            >
              <div className="flex gap-1">
                <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }}>.</motion.span>
                <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}>.</motion.span>
                <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}>.</motion.span>
              </div>
              AI is thinking
            </motion.div>
          ) : (
            <motion.div
              key="turn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-lg font-medium opacity-70"
            >
              {isXNext ? "Your turn" : "AI turn"}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 bg-slate-200 dark:bg-slate-700 p-3 rounded-2xl shadow-xl">
        {board.map((cell, i) => {
          const isWinningCell = winningLine?.includes(i);
          return (
            <motion.button
              key={i}
              whileHover={!cell && !winner ? { scale: 0.98 } : {}}
              whileTap={!cell && !winner ? { scale: 0.95 } : {}}
              onClick={() => handleCellClick(i)}
              className={`
                w-24 h-24 sm:w-28 sm:h-28 rounded-xl flex items-center justify-center text-4xl font-black
                transition-all duration-200 shadow-inner
                ${cell ? 'cursor-default' : 'cursor-pointer cell-hover'}
                ${isWinningCell ? 'bg-green-500 text-white shadow-green-500/50' : 'bg-white dark:bg-slate-800'}
                ${!cell && !winner && isDarkMode ? 'hover:bg-slate-700' : ''}
              `}
              disabled={!!cell || !!winner || isAiThinking}
            >
              <AnimatePresence>
                {cell && (
                  <motion.span
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className={isWinningCell ? 'text-white' : cell === 'X' ? 'text-blue-500' : 'text-rose-500'}
                  >
                    {cell}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Restart Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={resetGame}
        className="mt-12 flex items-center gap-2 px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-bold shadow-lg hover:shadow-xl transition-all"
      >
        <RotateCcw className="w-5 h-5" />
        Restart Game
      </motion.button>

      {/* Footer Info */}
      <p className="mt-8 text-xs opacity-40 text-center max-w-xs">
        Challenge the unbeatable AI. Built with React, Tailwind, and Minimax algorithm.
      </p>
    </div>
  );
}
