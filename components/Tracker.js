import { Text, View, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import FoodModal from './modals/FoodModal';
import { getTrackedNut, getTrackedMeals, getNutrition } from 'utils/cache_and_data';

export default ({ navigation }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const [nut, setNut] = useState({});
    const [searchTerm, setSearchTerm] = useState("");
    const [showItemSelection, setShowItemSelection] = useState(false);
    const [selectedItem, setSelectedItem] = useState({});
    const [showFoodModal, setShowFoodModal] = useState(false);

    const [trackedNut, setTrackedNut] = useState({});
    const [trackedMeals, setTrackedMeals] = useState({});

    const [modalMode, setModalMode] = useState('add');
    const [prevServings, setPrevServings] = useState(1);

    const wrapLabel = (label, maxLen = 6) => {
        if (label.length <= maxLen) return label;
        const words = label.split(' ');
        if (words.length > 1) {
            const mid = Math.floor(words.length / 2);
            return words.slice(0, mid).join(' ') + '\n' + words.slice(mid).join(' ');
        } else {
            return label.slice(0, maxLen) + '\n' + label.slice(maxLen);
        }
    };

    function remove_last(str) {
        return str?.substring(0, str.length - 1);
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
            setTrackedNut(await getTrackedNut());
            setTrackedMeals(await getTrackedMeals());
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
        <View className="h-full bg-white">
            <FoodModal
                visible={showFoodModal}
                data={selectedItem}
                onClose={() => setShowFoodModal(false)}
                mode={modalMode}
                nutState={setTrackedNut}
                mealsState={setTrackedMeals}
                previousServings={prevServings}
            />

            <ScrollView className={`bg-white ${showFoodModal ? "opacity-25" : "opacity-100"}`}>
                {/* Top Banner */}
                <View className="bg-[#3a0f0f] border-b-4 border-red-500 shadow-lg shadow-red-300/40 px-4 py-4">
                    <Text className="text-4xl font-bold text-white mb-4">Tracked Meals</Text>
                </View>

                {/* Search Bar */}
                <View className="items-center p-4">
                    <TextInput
                        placeholder="Search for a dish"
                        className="text-xl border-2 border-black w-full p-2"
                        onFocus={() => setShowItemSelection(true)}
                        onChangeText={setSearchTerm}
                        value={searchTerm}
                    />

                    {showItemSelection && (
                        <ScrollView className="border-2 border-gray-300 w-full max-h-64 mt-2">
                            {Object.keys(nut)
                                .filter(meal =>
                                    searchTerm === '' ||
                                    meal.toLowerCase().includes(searchTerm.toLowerCase())
                                )
                                .map((meal, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        className="border-b border-gray-200 p-2"
                                        onPress={() => {
                                            setSelectedItem({ name: meal, data: nut[meal] });
                                            setModalMode("add");
                                            setPrevServings(1);
                                            setShowFoodModal(true);
                                        }}
                                    >
                                        <Text className="text-lg">{meal.replace("&amp;", "&")}</Text>
                                        {nut[meal]?.calories_per_serving ? (
                                            <View className="flex-row">
                                                <Text className="text-sm text-gray-600">Calories: {nut[meal]["calories_per_serving"]}    </Text>
                                                <Text className="text-sm text-gray-600">Carb: {remove_last(nut[meal]["Total Carbohydrate."])}   </Text>
                                                <Text className="text-sm text-gray-600">Protein: {remove_last(nut[meal]["Protein"])}   </Text>
                                                <Text className="text-sm text-gray-600">Fat: {remove_last(nut[meal]["Total Fat"])}   </Text>
                                            </View>
                                        ) : (
                                            <Text className="text-sm text-red-500 italic">Nutrition Not Available</Text>
                                        )}
                                    </TouchableOpacity>
                                ))}
                        </ScrollView>
                    )}
                </View>

                {/* Total Calories */}
                {trackedNut["calories_per_serving"] && (
                    <Text className="text-2xl font-bold text-center text-red-500 my-4">
                        Total Calories: {trackedNut['calories_per_serving'].amount}
                    </Text>
                )}

                {/* Nutrient Table */}
                <View className="px-4">
                    <Text className="text-xl font-semibold mb-2 text-black">Nutrient Breakdown</Text>
                    <View className="border border-black rounded-lg">
                        {Object.keys(trackedNut)
                            .filter(n => !["calories_per_serving", "Carbohydrate", "Fat"].includes(n))
                            .map((nutrient, idx) => {
                                const n = trackedNut[nutrient];
                                if (!n?.amount || n.amount < 0.001) return null;

                                return (
                                    <View key={idx} className="flex-row justify-between px-3 py-2 border-b border-gray-200 bg-white">
                                        <Text className="text-black font-medium">{wrapLabel(nutrient)}</Text>
                                        <Text className="text-black">{Math.round(n.amount * 100) / 100} {n.units}</Text>
                                    </View>
                                );
                            })}
                    </View>
                </View>

                {/* Today's Meals */}
                <Text className="font-bold text-xl px-4 pt-6">Today's Meals:</Text>
                <View className="px-4">
                    {Object.keys(trackedMeals).map(food => {
                        if (!nut[food]) return null;
                        return (
                            <TouchableOpacity
                                key={food}
                                className="border-b border-gray-200 p-2"
                                onPress={() => {
                                    setSelectedItem({ name: food, data: nut[food] });
                                    setModalMode("edit");
                                    setPrevServings(trackedMeals[food]);
                                    setShowFoodModal(true);
                                }}
                            >
                                <View className="flex-row justify-between">
                                    <Text className="text-lg text-black">{food.replace("&amp;", "&")}</Text>
                                    <Text className="italic text-md">Servings: {trackedMeals[food]}</Text>
                                </View>
                                {nut[food]?.calories_per_serving ? (
                                    <View className="flex-row flex-wrap mt-1">
                                        <Text className="text-sm text-gray-600 mr-3">Calories: {nut[food]["calories_per_serving"]}</Text>
                                        <Text className="text-sm text-gray-600 mr-3">Carb: {remove_last(nut[food]["Total Carbohydrate."])}</Text>
                                        <Text className="text-sm text-gray-600 mr-3">Protein: {remove_last(nut[food]["Protein"])}</Text>
                                        <Text className="text-sm text-gray-600">Fat: {remove_last(nut[food]["Total Fat"])}</Text>
                                    </View>
                                ) : (
                                    <Text className="text-sm text-red-500 italic">Nutrition Not Available</Text>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>
        </View>
    );
};
