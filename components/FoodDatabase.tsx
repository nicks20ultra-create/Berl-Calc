import React, { useState, useMemo } from 'react';
import { foodDatabase } from '../data/foods';

const FoodDatabase: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFoods = useMemo(() => {
    if (!searchTerm) {
      return foodDatabase;
    }
    return foodDatabase.filter(food =>
      food.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl md:text-4xl font-extrabold text-center uppercase tracking-wide text-white mb-8">
        База продуктов (КБЖУ на 100г)
      </h2>
      <div className="mb-6">
        <input
          type="text"
          placeholder="Поиск по названию продукта..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-md py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600"
        />
      </div>
      <div className="overflow-x-auto relative shadow-md sm:rounded-lg max-h-[60vh] overflow-y-auto">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-gray-300 uppercase bg-gray-800 sticky top-0">
            <tr>
              <th scope="col" className="py-3 px-6">
                Продукт
              </th>
              <th scope="col" className="py-3 px-6 text-right">
                Калории (ккал)
              </th>
              <th scope="col" className="py-3 px-6 text-right">
                Белки (г)
              </th>
              <th scope="col" className="py-3 px-6 text-right">
                Жиры (г)
              </th>
              <th scope="col" className="py-3 px-6 text-right">
                Углеводы (г)
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredFoods.map((food, index) => (
              <tr key={index} className="bg-gray-900 border-b border-gray-700 hover:bg-gray-800">
                <th scope="row" className="py-4 px-6 font-medium text-white whitespace-nowrap">
                  {food.name}
                </th>
                <td className="py-4 px-6 text-right">{food.calories}</td>
                <td className="py-4 px-6 text-right">{food.protein}</td>
                <td className="py-4 px-6 text-right">{food.fat}</td>
                <td className="py-4 px-6 text-right">{food.carbs}</td>
              </tr>
            ))}
             {filteredFoods.length === 0 && (
                <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-400">
                        Продукт не найден.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FoodDatabase;
