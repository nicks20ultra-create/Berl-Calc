import React, { useState } from 'react';
import { CalculationResult } from './types';
import CalorieCalculator from './components/CalorieCalculator';
import MealPlanner from './components/MealPlanner';
import FoodDatabase from './components/FoodDatabase';
import { LOGO_BASE64 } from './constants';

type View = 'calculator' | 'planner' | 'database';

const App: React.FC = () => {
  const [view, setView] = useState<View>('calculator');
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);

  const handleCalculationComplete = (result: CalculationResult) => {
    setCalculationResult(result);
    setView('planner');
  };
  
  const handleNavClick = (targetView: View) => {
    if (targetView === 'planner' && !calculationResult) {
        // Optionally, show a message to the user
        alert('Пожалуйста, сначала рассчитайте свою норму калорий.');
        return;
    }
    setView(targetView);
  }

  const NavButton: React.FC<{
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
    disabled?: boolean;
  }> = ({ active, onClick, children, disabled }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex-1 py-3 px-2 text-xs sm:text-sm md:text-lg font-bold uppercase tracking-wider transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 ${
        active
          ? 'bg-red-700 text-white'
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen bg-black text-gray-200 font-sans">
      <header className="bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-center items-center">
          <img src={LOGO_BASE64} alt="Логотип Берлога" className="h-24 md:h-32" />
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="bg-gray-900 rounded-lg shadow-lg overflow-hidden border border-gray-700">
          <nav className="flex">
            <NavButton active={view === 'calculator'} onClick={() => setView('calculator')}>
              Калькулятор
            </NavButton>
            <NavButton active={view === 'planner'} onClick={() => handleNavClick('planner')} disabled={!calculationResult}>
              Конструктор питания
            </NavButton>
             <NavButton active={view === 'database'} onClick={() => setView('database')}>
              База продуктов
            </NavButton>
          </nav>

          <div className="p-4 md:p-8">
            {view === 'calculator' && (
              <CalorieCalculator onCalculationComplete={handleCalculationComplete} />
            )}
            {view === 'planner' && <MealPlanner result={calculationResult} />}
            {view === 'database' && <FoodDatabase />}
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Центр Единоборств "Берлога". Все права защищены.</p>
      </footer>
    </div>
  );
};

export default App;
