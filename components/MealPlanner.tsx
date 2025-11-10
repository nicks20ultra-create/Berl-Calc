import React, { useState, useCallback } from 'react';
import { CalculationResult, WeeklyMealPlan, DailyMealPlan } from '../types';
import { generateMealPlan } from '../services/geminiService';
import { SpinnerIcon } from './icons';

interface MealPlannerProps {
  result: CalculationResult | null;
}

const MealPlanner: React.FC<MealPlannerProps> = ({ result }) => {
  const [mealPlan, setMealPlan] = useState<WeeklyMealPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for preferences
  const [preferences, setPreferences] = useState('');
  const [isVegetarian, setIsVegetarian] = useState(false);
  const [isGlutenFree, setIsGlutenFree] = useState(false);
  const [isLactoseFree, setIsLactoseFree] = useState(false);

  const handleGeneratePlan = useCallback(async () => {
    if (!result) return;
    setIsLoading(true);
    setError(null);
    setMealPlan(null);

    // Combine all preferences into one string
    const dietTypes = [];
    if (isVegetarian) dietTypes.push('вегетарианский');
    if (isGlutenFree) dietTypes.push('безглютеновый');
    if (isLactoseFree) dietTypes.push('безлактозный');
    
    const combinedPreferences = [dietTypes.join(', '), preferences].filter(Boolean).join('. ');

    try {
      const plan = await generateMealPlan(result, combinedPreferences);
      setMealPlan(plan);
    } catch (err) {
      setError('Не удалось сгенерировать план питания. Пожалуйста, попробуйте еще раз.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [result, preferences, isVegetarian, isGlutenFree, isLactoseFree]);

  if (!result) {
    return (
      <div className="text-center py-10">
        <p className="text-xl text-gray-400">
          Сначала рассчитайте свою норму калорий на вкладке "Калькулятор".
        </p>
      </div>
    );
  }
  
  const DayCard: React.FC<{ dayPlan: DailyMealPlan }> = ({ dayPlan }) => (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
        <h4 className="text-xl font-bold text-red-500 uppercase mb-3">{dayPlan.day}</h4>
        <div className="text-sm text-gray-400 mb-4 flex justify-around flex-wrap gap-2">
            <span>{dayPlan.dailyTotals.calories} ккал</span>
            <span>Б: {dayPlan.dailyTotals.protein}г</span>
            <span>Ж: {dayPlan.dailyTotals.fat}г</span>
            <span>У: {dayPlan.dailyTotals.carbs}г</span>
        </div>
        <div className="space-y-3">
            <div>
                <p className="font-semibold text-gray-200">Завтрак:</p>
                <p className="text-gray-300 pl-2">{dayPlan.meals.breakfast.name} - <span className="text-gray-400">{dayPlan.meals.breakfast.description}</span></p>
            </div>
            <div>
                <p className="font-semibold text-gray-200">Обед:</p>
                <p className="text-gray-300 pl-2">{dayPlan.meals.lunch.name} - <span className="text-gray-400">{dayPlan.meals.lunch.description}</span></p>
            </div>
            <div>
                <p className="font-semibold text-gray-200">Ужин:</p>
                <p className="text-gray-300 pl-2">{dayPlan.meals.dinner.name} - <span className="text-gray-400">{dayPlan.meals.dinner.description}</span></p>
            </div>
             {dayPlan.meals.snacks && dayPlan.meals.snacks.length > 0 && (
                 <div>
                    <p className="font-semibold text-gray-200">Перекусы:</p>
                    {dayPlan.meals.snacks.map((snack, i) => (
                         <p key={i} className="text-gray-300 pl-2">{snack.name} - <span className="text-gray-400">{snack.description}</span></p>
                    ))}
                </div>
            )}
        </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl md:text-4xl font-extrabold text-center uppercase tracking-wide text-white mb-4">
        Конструктор питания
      </h2>
      <div className="text-center p-4 mb-6 bg-gray-800 border border-red-700/50 rounded-lg">
        <h3 className="text-xl font-bold text-red-500 mb-2">Ваша цель</h3>
        <p className="text-2xl font-bold text-white">
          {result.dailyCalories} ккал / Б {result.protein}г / Ж {result.fat}г / У {result.carbs}г
        </p>
      </div>

      <div className="mb-8 p-6 bg-gray-800 rounded-lg border border-gray-700">
        <h3 className="text-lg font-bold text-white mb-4 uppercase">Настройки плана</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                 <label htmlFor="preferences" className="block text-sm font-bold uppercase text-gray-400 mb-2">
                    Ваши предпочтения и исключения
                </label>
                <input 
                    type="text" 
                    id="preferences" 
                    value={preferences}
                    onChange={(e) => setPreferences(e.target.value)}
                    placeholder="Например: без свинины, больше рыбы..."
                    className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600" 
                />
            </div>
            <div className="space-y-2">
                 <p className="text-sm font-bold uppercase text-gray-400">Ограничения в диете</p>
                 <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" checked={isVegetarian} onChange={() => setIsVegetarian(!isVegetarian)} className="form-checkbox h-5 w-5 text-red-600 bg-gray-700 border-gray-600 rounded focus:ring-red-500" />
                        <span>Вегетарианство</span>
                    </label>
                     <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" checked={isGlutenFree} onChange={() => setIsGlutenFree(!isGlutenFree)} className="form-checkbox h-5 w-5 text-red-600 bg-gray-700 border-gray-600 rounded focus:ring-red-500" />
                        <span>Без глютена</span>
                    </label>
                     <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" checked={isLactoseFree} onChange={() => setIsLactoseFree(!isLactoseFree)} className="form-checkbox h-5 w-5 text-red-600 bg-gray-700 border-gray-600 rounded focus:ring-red-500" />
                        <span>Без лактозы</span>
                    </label>
                 </div>
            </div>
        </div>
      </div>

      <div className="text-center">
        <button
          onClick={handleGeneratePlan}
          disabled={isLoading}
          className="bg-red-700 hover:bg-red-800 text-white font-bold uppercase tracking-wider py-4 px-8 rounded-md transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100"
        >
          {isLoading ? <SpinnerIcon /> : 'Сгенерировать план на неделю'}
        </button>
      </div>

      {error && <p className="text-center text-red-500 mt-4">{error}</p>}
      
      {mealPlan && (
        <div className="mt-8 animate-fade-in-up">
            <h3 className="text-2xl font-bold text-center text-red-500 uppercase mb-6">Ваш план питания на неделю</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {mealPlan.weeklyPlan.map((dayPlan) => (
                    <DayCard key={dayPlan.day} dayPlan={dayPlan}/>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default MealPlanner;
