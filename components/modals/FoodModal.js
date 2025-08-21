import { Text, View, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useState, useEffect, useRef } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function FoodModal({ visible, data, onClose, mode, nutState, mealsState, previousServings, marginTop }) {
  const [servings, setServings] = useState(previousServings || 1);
  const [showErr, setShowErr] = useState(false);


  const handleDelete = async () => {
    try {
      let currentTrackedNut = JSON.parse(await AsyncStorage.getItem("trackedNut"));
      let currentTrackedMeals = JSON.parse(await AsyncStorage.getItem("trackedMeals"));

      if (Object.keys(currentTrackedMeals).includes(data.name)) {
        delete currentTrackedMeals[data.name];
      }

      Object.keys(data.data).forEach(nutrient => {
        let match = data.data[nutrient]?.match(/[0-9.]+/);
        let amt = parseFloat(match?.[0]) * previousServings;
        if (currentTrackedNut[nutrient]) {
          currentTrackedNut[nutrient].amount -= amt;
        }
      });

      await AsyncStorage.setItem("trackedNut", JSON.stringify(currentTrackedNut));
      await AsyncStorage.setItem("trackedMeals", JSON.stringify(currentTrackedMeals));

      nutState?.(currentTrackedNut);
      mealsState?.(currentTrackedMeals);
      onClose();
    } catch (e) {
      console.log("delete error", e);
      setShowErr(true);
    }
  };

  const updateCache = async () => {
    try {
      let currentTrackedNut = JSON.parse(await AsyncStorage.getItem("trackedNut"));
      let currentTrackedMeals = JSON.parse(await AsyncStorage.getItem("trackedMeals"));

      if (!currentTrackedMeals[data.name] || mode === "edit") {
        currentTrackedMeals[data.name] = 0;
      }

      currentTrackedMeals[data.name] += servings;
      if (mode === "edit") {
        currentTrackedMeals[data.name] = servings;
      }

      Object.keys(data.data).forEach(nutrient => {
        let match = data.data[nutrient]?.match(/[0-9.]+/);
        let amt = parseFloat(match?.[0]) * servings;
        let unit = data.data[nutrient]?.replace(match?.[0], '').trim();

        if (!currentTrackedNut[nutrient] || mode === "edit") {
          if (mode === "edit") {
            let prevAmt = parseFloat(data.data[nutrient]?.match(/[0-9.]+/)?.[0]) * previousServings;
            currentTrackedNut[nutrient].amount -= prevAmt;
          }
          currentTrackedNut[nutrient] = { units: unit, amount: amt };
        } else {
          currentTrackedNut[nutrient].amount += amt;
        }
      });

      if (servings === 0) delete currentTrackedMeals[data.name];

      await AsyncStorage.setItem("trackedNut", JSON.stringify(currentTrackedNut));
      await AsyncStorage.setItem("trackedMeals", JSON.stringify(currentTrackedMeals));

      nutState?.(currentTrackedNut);
      mealsState?.(currentTrackedMeals);
      onClose();
    } catch (e) {
      console.log("update error", e);
      setShowErr(true);
    }
  };

  useEffect(() => {
    console.log(marginTop)
  }, [visible])

  if (!visible) return null;

  return (
    <View className="absolute inset-0 z-50 bg-black/50 items-center px-4 pt-10" style = {{marginTop : marginTop}}>
      <View className="bg-white w-full max-w-xl max-h-[85%] rounded-2xl p-5 shadow-xl">
        <ScrollView className="w-full" contentContainerStyle={{ paddingBottom: 24 }}>
          {/* Close Button */}
          <TouchableOpacity className="self-end" onPress={onClose}>
            <Text className="text-red-500 text-3xl font-bold">×</Text>
          </TouchableOpacity>

          {/* Title */}
          <Text className="text-2xl font-extrabold text-center text-black mb-3">
            {data?.name?.replace("&amp;", "&") || 'Unnamed'}
          </Text>

          {/* Summary Info */}
          <View className="flex-row justify-center space-x-6 mb-4">
            <View className="flex-row space-x-1">
              <Text className="font-semibold">Calories:</Text>
              <Text>{parseInt(data.data.calories_per_serving) * servings}</Text>
            </View>
            <View className="flex-row space-x-1">
              <Text className="font-semibold">Serving Size:</Text>
              <Text>{data.data.serving_size}</Text>
            </View>
          </View>

          {/* Nutrition Facts */}
          <View className="bg-neutral-50 border border-neutral-300 rounded-lg px-4 py-3">
            <Text className="text-lg font-bold text-black mb-2">Nutrition Facts</Text>
            {Object.entries(data.data).map(([key, val], idx) => {
              if (["calories_per_serving", "serving_size"].includes(key)) return null;
              const match = val.match(/[0-9.]+/);
              const quantity = match ? parseFloat(match[0]) * servings : null;
              const unit = match ? val.replace(match[0], '').trim() : "";
              if (!quantity) return null;
              return (
                <View key={idx} className="flex-row justify-between mb-1">
                  <Text className="text-base text-black">{key}</Text>
                  <Text className="text-base text-black">{quantity.toFixed(1)} {unit}</Text>
                </View>
              );
            })}
          </View>

          {/* Servings + Actions */}
          <View className="flex-row items-center justify-center mt-6 space-x-3">
            <Text className="text-black">Servings:</Text>
            <TextInput
              className="border-b-2 border-gray-500 w-14 px-2 text-center text-black"
              keyboardType="decimal-pad"
              inputMode="decimal"
              placeholder={`${previousServings}`}
              onFocus={() => setShowErr(false)}
              onChangeText={(e) => {
                const nums = e.match(/[0-9.]+/);
                if (nums?.length) setServings(parseFloat(nums[0]));
              }}
            />

            {(mode === 'edit' || mode === 'add') && (
              <TouchableOpacity
                className="bg-red-500 px-4 py-2 rounded"
                onPress={updateCache}
              >
                <Text className="text-white font-semibold">Track</Text>
              </TouchableOpacity>
            )}

            {mode === 'edit' && (
              <TouchableOpacity
                className="bg-gray-400 px-4 py-2 rounded"
                onPress={handleDelete}
              >
                <Text className="text-white font-semibold">Delete</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Error message */}
          {showErr && <Text className="text-red-500 text-center mt-4">Unable to track error</Text>}
        </ScrollView>
      </View>
    </View>
  );
}
