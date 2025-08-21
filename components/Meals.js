import { Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DBAPI_URI } from '@env';
import MealModal from './modals/MealModal';
import { getMeals, getNutrition, updateMeals } from 'utils/cache_and_data';

export default ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [nut, setNut] = useState({});
  const [showMealModal, setShowMealModal] = useState(false);
  const [meals, setMeals] = useState({});
  const [meal, setCurrentMeal] = useState({});
  const [mealName, setMealName] = useState("");

  function macroByServings(nut_as_str, servings) {
    let nutrient_str = nut_as_str.match(/[0-9.]+/);
    let nutrient_amount = parseFloat(nutrient_str);
    nutrient_amount *= servings;
    return parseInt(Math.round(nutrient_amount * 100) / 100);
  }

  useEffect(() => {
    async function checkLogin() {
      const data = await AsyncStorage.getItem("userData");
      if (data && data != "{}") {
        setUser(JSON.parse(data));
      }
      setIsLoading(false);
    }
    checkLogin();
  }, []);

  useEffect(() => {
    if (!user) return;
    async function load() {
      setNut(await getNutrition());
      setMeals(await getMeals());
    }
    load();
  }, [user]);

  if (isLoading) {
    return (
      <View className="h-full justify-center items-center bg-white">
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View className="h-full bg-white flex justify-center items-center px-8">
        <Text className="text-2xl text-center text-red-600 font-semibold">You must login to use this feature</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <MealModal
        visible={showMealModal}
        onClose={() => setShowMealModal(false)}
        prevDiningHall="none"
        name={mealName}
        currentMeal={meal}
        allNut={nut}
        existingMeals={meals}
        setMeals={(newMeals) => {
          setMeals(newMeals);
          updateMeals(newMeals);
        }}
      />

      <View className={`h-full ${showMealModal ? "opacity-25" : "opacity-100"}`}>
        {/* Top Banner */}
        <View className="bg-[#3a0f0f] border-b-4 border-red-500 shadow-lg shadow-red-300/40 px-4 py-4">
          <Text className="text-4xl font-bold text-white">Your Meals</Text>
        </View>

        <ScrollView className="p-4">
          {/* Meal List */}
          {Object.keys(meals).map((name, idx) => (
            <TouchableOpacity
              key={idx}
              className="bg-[#fcdcdc] rounded-xl px-4 py-4 mb-4 shadow-md shadow-red-200"
              onPress={() => {
                setMealName(name);
                setCurrentMeal(meals[name]);
                setShowMealModal(true);
              }}
            >
              <Text className="text-xl font-bold text-black mb-1">{name}</Text>

              {Object.keys(meals[name].nut).includes("calories_per_serving") ? (
                <View className="flex-row flex-wrap">
                  <Text className="text-sm text-gray-700 mr-4">
                    🍽 Calories: {Math.round(meals[name].nut["calories_per_serving"].amount * 100) / 100}
                  </Text>
                  <Text className="text-sm text-gray-700 mr-4">
                    🥖 Carb: {Math.round(meals[name].nut["Total Carbohydrate."].amount * 100) / 100}g
                  </Text>
                  <Text className="text-sm text-gray-700 mr-4">
                    🍗 Protein: {Math.round(meals[name].nut["Protein"].amount * 100) / 100}g
                  </Text>
                  <Text className="text-sm text-gray-700">
                    🧈 Fat: {Math.round(meals[name].nut["Total Fat"].amount * 100) / 100}g
                  </Text>
                </View>
              ) : (
                <Text className="text-sm text-red-500 italic">Nutrition Not Available</Text>
              )}
            </TouchableOpacity>
          ))}

          {/* Create Meal Button */}
          <TouchableOpacity
            onPress={() => {
              setCurrentMeal({
                nut: {},
                dishes: {},
              });
              setMealName("Unnamed Meal");
              setShowMealModal(true);
            }}
            className="mt-6 bg-red-500 py-3 rounded-xl shadow-lg shadow-red-300"
          >
            <Text className="text-center text-white font-semibold text-lg">+ Create a Meal</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
};
