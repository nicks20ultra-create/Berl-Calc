import React, { useState } from 'react';
import { UserData, Gender, ActivityLevel, Goal, CalculationResult } from '../types';

interface CalorieCalculatorProps {
  onCalculationComplete: (result: CalculationResult) => void;
}

const CalorieCalculator: React.FC<CalorieCalculatorProps> = ({ onCalculationComplete }) => {
  const [formData, setFormData] = useState<UserData>({
    gender: Gender.Male,
    age: 30,
    weight: 80,
    height: 180,
    activityLevel: ActivityLevel.Moderate,
    goal: Goal.Maintain,
  });

  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const calculateBMR = (data: UserData): number => {
    if (data.gender === Gender.Male) {
      return 10 * data.weight + 6.25 * data.height - 5 * data.age + 5;
    } else {
      return 10 * data.weight + 6.25 * data.height - 5 * data.age - 161;
    }
  };

  const calculateTDEE = (bmr: number, activityLevel: ActivityLevel): number => {
    return bmr * activityLevel;
  };

  const adjustForGoal = (tdee: number, goal: Goal): number => {
    switch (goal) {
      case Goal.Lose:
        return tdee - 500;
      case Goal.Gain:
        return tdee + 500;
      case Goal.Maintain:
      default:
        return tdee;
    }
  };

  const calculateMacronutrients = (calories: number): Omit<CalculationResult, 'dailyCalories'> => {
      // 40% Protein, 30% Carbs, 30% Fat split
      const proteinCalories = calories * 0.40;
      const carbCalories = calories * 0.30;
      const fatCalories = calories * 0.30;

      const protein = Math.round(proteinCalories / 4);
      const carbs = Math.round(carbCalories / 4);
      const fat = Math.round(fatCalories / 9);
      
      return { protein, carbs, fat };
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bmr = calculateBMR(formData);
    const tdee = calculateTDEE(bmr, Number(formData.activityLevel));
    const dailyCalories = Math.round(adjustForGoal(tdee, formData.goal));
    const macros = calculateMacronutrients(dailyCalories);

    const finalResult: CalculationResult = {
        dailyCalories,
        ...macros
    };
    
    setResult(finalResult);
  };

  const handleProceed = () => {
      if (result) {
          onCalculationComplete(result);
      }
  }

  const activityLevels = [
    { value: ActivityLevel.Sedentary, label: 'Сидячий образ жизни' },
    { value: ActivityLevel.Light, label: 'Легкая активность (1-3 тренировки/нед)' },
    { value: ActivityLevel.Moderate, label: 'Средняя активность (3-5 тренировок/нед)' },
    { value: ActivityLevel.Active, label: 'Высокая активность (6-7 тренировок/нед)' },
    { value: ActivityLevel.VeryActive, label: 'Очень высокая активность (тяжелая физ. работа)' },
  ];

  const goals = [
      { value: Goal.Lose, label: 'Похудение (дефицит ~500 ккал)'},
      { value: Goal.Maintain, label: 'Поддержание веса'},
      { value: Goal.Gain, label: 'Набор массы (профицит ~500 ккал)'},
  ]

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl md:text-4xl font-extrabold text-center uppercase tracking-wide text-white mb-8">
        Расчет суточной нормы
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Column 1 */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold uppercase text-gray-400 mb-2">Пол</label>
            <div className="flex gap-4">
              <label className="flex items-center space-x-2 text-lg cursor-pointer">
                <input type="radio" name="gender" value={Gender.Male} checked={formData.gender === Gender.Male} onChange={handleChange} className="form-radio h-5 w-5 text-red-600 bg-gray-800 border-gray-600 focus:ring-red-500" />
                <span>Мужской</span>
              </label>
              <label className="flex items-center space-x-2 text-lg cursor-pointer">
                <input type="radio" name="gender" value={Gender.Female} checked={formData.gender === Gender.Female} onChange={handleChange} className="form-radio h-5 w-5 text-red-600 bg-gray-800 border-gray-600 focus:ring-red-500" />
                <span>Женский</span>
              </label>
            </div>
          </div>
          <div>
            <label htmlFor="age" className="block text-sm font-bold uppercase text-gray-400 mb-2">Возраст</label>
            <input type="number" id="age" name="age" value={formData.age} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600" required />
          </div>
          <div>
            <label htmlFor="weight" className="block text-sm font-bold uppercase text-gray-400 mb-2">Вес (кг)</label>
            <input type="number" id="weight" name="weight" value={formData.weight} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600" required />
          </div>
        </div>

        {/* Column 2 */}
        <div className="space-y-6">
          <div>
            <label htmlFor="height" className="block text-sm font-bold uppercase text-gray-400 mb-2">Рост (см)</label>
            <input type="number" id="height" name="height" value={formData.height} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600" required />
          </div>
          <div>
            <label htmlFor="activityLevel" className="block text-sm font-bold uppercase text-gray-400 mb-2">Уровень активности</label>
            <select id="activityLevel" name="activityLevel" value={formData.activityLevel} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none">
              {activityLevels.map(level => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="goal" className="block text-sm font-bold uppercase text-gray-400 mb-2">Ваша цель</label>
            <select id="goal" name="goal" value={formData.goal} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none">
              {goals.map(g => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="md:col-span-2 mt-4">
          <button type="submit" className="w-full bg-red-700 hover:bg-red-800 text-white font-bold uppercase tracking-wider py-4 px-4 rounded-md transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500">
            Рассчитать
          </button>
        </div>
      </form>
      
      {result && (
        <div className="mt-10 p-6 bg-gray-800 border border-red-700 rounded-lg shadow-2xl animate-fade-in-up">
          <h3 className="text-2xl font-bold text-center text-red-500 uppercase mb-6">Ваша суточная норма</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            <div className="bg-gray-900 p-4 rounded-lg">
              <p className="text-gray-400 uppercase text-sm">Калории</p>
              <p className="text-3xl font-bold text-white">{result.dailyCalories.toLocaleString('ru-RU')} <span className="text-lg text-gray-400">ккал</span></p>
            </div>
            <div className="bg-gray-900 p-4 rounded-lg">
              <p className="text-gray-400 uppercase text-sm">Белки</p>
              <p className="text-3xl font-bold text-white">{result.protein} <span className="text-lg text-gray-400">г</span></p>
            </div>
            <div className="bg-gray-900 p-4 rounded-lg">
              <p className="text-gray-400 uppercase text-sm">Жиры</p>
              <p className="text-3xl font-bold text-white">{result.fat} <span className="text-lg text-gray-400">г</span></p>
            </div>
            <div className="bg-gray-900 p-4 rounded-lg">
              <p className="text-gray-400 uppercase text-sm">Углеводы</p>
              <p className="text-3xl font-bold text-white">{result.carbs} <span className="text-lg text-gray-400">г</span></p>
            </div>
          </div>
          <div className="mt-8 text-center">
            <button onClick={handleProceed} className="bg-green-600 hover:bg-green-700 text-white font-bold uppercase tracking-wider py-3 px-8 rounded-md transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500">
                Перейти к конструктору питания →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalorieCalculator;
