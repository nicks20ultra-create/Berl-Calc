import { GoogleGenAI, Type } from "@google/genai";
import { CalculationResult, WeeklyMealPlan } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const mealPlanSchema = {
    type: Type.OBJECT,
    properties: {
        weeklyPlan: {
            type: Type.ARRAY,
            description: "Список планов питания на 7 дней.",
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.STRING, description: "День недели (напр., 'Понедельник')." },
                    meals: {
                        type: Type.OBJECT,
                        properties: {
                            breakfast: { 
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING, description: "Название блюда для завтрака." },
                                    description: { type: Type.STRING, description: "Краткое описание или состав блюда с примерными граммовками." }
                                }
                            },
                            lunch: { 
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING, description: "Название блюда для обеда." },
                                    description: { type: Type.STRING, description: "Краткое описание или состав блюда с примерными граммовками." }
                                }
                             },
                            dinner: { 
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING, description: "Название блюда для ужина." },
                                    description: { type: Type.STRING, description: "Краткое описание или состав блюда с примерными граммовками." }
                                }
                            },
                            snacks: {
                                type: Type.ARRAY,
                                description: "Список перекусов (может быть 1 или 2).",
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        name: { type: Type.STRING, description: "Название перекуса." },
                                        description: { type: Type.STRING, description: "Краткое описание или состав перекуса с примерными граммовками." }
                                    }
                                }
                            }
                        }
                    },
                    dailyTotals: {
                        type: Type.OBJECT,
                        properties: {
                            calories: { type: Type.NUMBER, description: "Общая калорийность за день. Должна быть близка к целевой." },
                            protein: { type: Type.NUMBER, description: "Общее количество белков (в граммах) за день. Должно быть близко к целевому." },
                            carbs: { type: Type.NUMBER, description: "Общее количество углеводов (в граммах) за день. Должно быть близко к целевому." },
                            fat: { type: Type.NUMBER, description: "Общее количество жиров (в граммах) за день. Должно быть близко к целевому." }
                        }
                    }
                }
            }
        }
    }
};


export const generateMealPlan = async (
    { dailyCalories, protein, fat, carbs }: CalculationResult,
    preferences: string
): Promise<WeeklyMealPlan> => {

    const prompt = `
        Создай сбалансированный и разнообразный план питания на 7 дней для человека, занимающегося единоборствами.
        
        Целевые суточные показатели (старайся придерживаться их как можно точнее для каждого дня):
        - Калории: ~${dailyCalories} ккал
        - Белки: ~${protein} г
        - Жиры: ~${fat} г
        - Углеводы: ~${carbs} г
        
        Требования к плану:
        1.  План должен быть на 7 дней: Понедельник, Вторник, Среда, Четверг, Пятница, Суббота, Воскресенье.
        2.  Каждый день должен включать: завтрак, обед, ужин и один или два перекуса.
        3.  Блюда должны быть простыми в приготовлении и состоять из доступных продуктов (например, курица, гречка, творог, овощи, фрукты).
        4.  Акцент на высокое содержание белка для восстановления и роста мышц.
        5.  Включи сложные углеводы (крупы, цельнозерновой хлеб) для стабильной энергии.
        6.  Для каждого блюда и перекуса укажи название и краткий состав с примерными граммовками (например: "Гречневая каша (100г сухой крупы) с куриной грудкой (150г)").
        7.  Строго учитывай следующие пищевые предпочтения и ограничения: "${preferences || 'Нет особых предпочтений'}". Если указано "вегетарианский", исключи мясо и рыбу. Если "безглютеновый", исключи продукты с глютеном. Если "безлактозный", исключи молочные продукты с лактозой.
        8.  Предоставь ответ строго в формате JSON в соответствии с предоставленной схемой. Не добавляй никаких пояснений, вступлений или заключений вне JSON.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: mealPlanSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedPlan = JSON.parse(jsonText) as WeeklyMealPlan;

        if (!parsedPlan.weeklyPlan || parsedPlan.weeklyPlan.length !== 7) {
            throw new Error("Получен неверный формат плана питания.");
        }

        return parsedPlan;

    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("Ошибка при генерации плана питания от AI.");
    }
};
