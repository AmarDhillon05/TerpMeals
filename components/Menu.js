import { Text, View, ScrollView, TextInput, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useState, useEffect, useRef } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DBAPI_URI } from '@env';
import FoodModal from './modals/FoodModal';
import { getMenu, getNutrition, getTags } from 'utils/cache_and_data';

export default ({ navigation }) => {

  const [data, setData] = useState({});
  const [selectedHall, setSelectedHall] = useState("Y");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedItem, setSelectedItem] = useState({});
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [nut, setNut] = useState({});

  const [sortBy, setSortBy] = useState("None");
  const [tagFilter, setTagFilter] = useState(["All"]);

  const [tagOptions, setTags] = useState(["All"]);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const [scrollY, setScrollY] = useState(0)

  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    async function load() {
      setData(await getMenu());
      setNut(await getNutrition());

      const tags = await getTags();
      tags.push("All");
      setTags(tags);
    }
    load();
  }, []);

  // Toggle tag selection
  const toggleTag = (tag) => {
    if (tag === "All") {
      setTagFilter(["All"]);
    } else {
      setTagFilter((prev) => {
        const newTags = prev.includes("All") ? [] : [...prev];
        if (newTags.includes(tag)) {
          return newTags.filter(t => t !== tag);
        } else {
          return [...newTags, tag];
        }
      });
    }
  };

  // Filter items by search term
  const filteredItems = [];
  if (data[selectedHall]) {
    Object.keys(data[selectedHall]).forEach(meal => {
      if (meal !== "name" && meal !== "link") {
        Object.keys(data[selectedHall][meal]).forEach(dish => {
          Object.keys(data[selectedHall][meal][dish]).forEach(item => {
            if (item.toLowerCase().includes(searchTerm.toLowerCase())) {
              filteredItems.push({
                meal,
                dish,
                item,
                tags: data[selectedHall][meal][dish][item]
              });
            }
          });
        });
      }
    });
  }

  // Sorting
  const sortItems = (items) => {
    const sorted = [...items];

    if (sortBy === "Calories") {
      sorted.sort((a, b) => {
        const aCal = nut[a.item]?.calories || 0;
        const bCal = nut[b.item]?.calories || 0;
        return aCal - bCal;
      });
    } else if (sortBy === "Protein/Calorie Ratio") {
      sorted.sort((a, b) => {
        const aNut = nut[a.item] || {};
        const bNut = nut[b.item] || {};
        const aRatio = aNut.protein && aNut.calories ? aNut.protein / aNut.calories : 0;
        const bRatio = bNut.protein && bNut.calories ? bNut.protein / bNut.calories : 0;
        return bRatio - aRatio;
      });
    }

    return sorted;
  };

  // Filter by tags
  const filterByTag = (items) => {
    if (tagFilter.includes("All")|| tagFilter.length == 0) { return items };
    return items.filter(({ tags }) =>
      tags.some(tag => tagFilter.some(f => tag[0].toLowerCase().includes(f.toLowerCase())))
    );
  };

  const sortedItems = sortItems(filteredItems);
  const filteredSortedItems = filterByTag(sortedItems);


  const handleScroll = (event) => {
      setScrollY(event.nativeEvent.contentOffset.y)
    };

  return (
    <ScrollView className={`bg-white min-h-screen ${showFoodModal ? "max-h-screen overflow-hidden" : "overflow-scroll"}`} onScroll={handleScroll}>

      <FoodModal
        visible={showFoodModal}
        data={selectedItem}
        onClose={() => setShowFoodModal(false)}
        mode='add'
        marginTop={scrollY}
      />

      <ScrollView className={`${showFoodModal ? "opacity-25 " : "opacity-100"}`}>

        {/* Banner */}
        <View className="px-6 py-6 border-b-2 border-red-500 bg-[#fcdcdc] shadow-md shadow-red-300/50">
          <Text className="text-4xl font-extrabold text-black tracking-tight mb-3 border-l-4 border-red-500 pl-3">
            Today's Menu
          </Text>

          <TextInput
            placeholder="Search menu items..."
            placeholderTextColor="#666"
            className="text-lg border border-neutral-300 rounded-md bg-neutral-50 text-black p-3 focus:border-red-500 focus:ring-red-500"
            onChangeText={setSearchTerm}
            onFocus={() => setShowSearchResults(true)}
            onBlur={() => setShowSearchResults(false)}
            value={searchTerm}
          />
        </View>

        {/* Dining Hall Selector */}
        <View className="flex-row justify-center my-4">
          {[
            { label: 'Yahentamitsi', value: 'Y' },
            { label: 'North', value: 'North' },
            { label: 'South', value: 'South' },
          ].map((hall, id) => (
            <TouchableOpacity
              key={id}
              className={`px-4 py-2 mx-2 rounded-full border ${
                selectedHall === hall.value
                  ? "bg-red-500 border-red-500"
                  : "bg-white border-neutral-300"
              } shadow-sm`}
              onPress={() => setSelectedHall(hall.value)}
            >
              <Text className={`font-semibold ${
                selectedHall === hall.value ? "text-white" : "text-black"
              }`}>
                {hall.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sort Dropdown */}
        <View className="mx-4 mb-2">
          <TouchableOpacity
            className="px-4 py-2 border border-neutral-300 rounded bg-white"
            onPress={() => setShowSortDropdown(!showSortDropdown)}
          >
            <Text className="text-black font-semibold">Sort By: {sortBy}</Text>
          </TouchableOpacity>
          {showSortDropdown && (
            <View className="mt-2 bg-white border border-neutral-300 rounded">
              {["None", "Calories", "Protein/Calorie Ratio"].map((label, idx) => (
                <TouchableOpacity
                  key={idx}
                  className="p-2 border-b border-neutral-200"
                  onPress={() => {
                    setSortBy(label);
                    setShowSortDropdown(false);
                  }}
                >
                  <Text className="text-black">{label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Tag Filter Dropdown */}
        <View className="mx-4 mb-4">
          <TouchableOpacity
            className="px-4 py-2 border border-neutral-300 rounded bg-white"
            onPress={() => setShowTagDropdown(!showTagDropdown)}
          >
            <Text className="text-black font-semibold">
              Filter Tags ({tagFilter.includes("All") ? "All" : tagFilter.join(", ")})
            </Text>
          </TouchableOpacity>
          {showTagDropdown && (
            <View className="mt-2 bg-white border border-neutral-300 rounded max-h-48">
              <ScrollView>
                {tagOptions.map((tag, idx) => (
                  <TouchableOpacity
                    key={idx}
                    className="px-4 py-2 border-b border-neutral-200"
                    onPress={() => toggleTag(tag)}
                  >
                    <Text className={`text-black ${tagFilter.includes(tag) ? "font-bold" : ""}`}>
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Search Results */}
        {showSearchResults && searchTerm && (
          <View className="mx-4 mb-4 bg-white border border-neutral-300 rounded-lg shadow-md max-h-64">
            <ScrollView>
              {filteredSortedItems.length > 0 ? (
                filteredSortedItems.map(({ item, tags }, idx) => (
                  <TouchableOpacity
                    key={idx}
                    className="p-4 border-b border-neutral-200 active:bg-neutral-100"
                    onPress={() => {
                      setSelectedItem({ name: item, data: nut[item] }); // Show tags
                      setShowFoodModal(true);
                    }}
                    style={{ width: screenWidth > 640 ? "48%" : "100%" }}
                  >
                    <Text className="text-lg font-semibold text-black">{item.replace("&amp;", "&")}</Text>

                    {sortBy === "Calories" && nut[item]?.calories && (
                      <Text className="text-sm text-neutral-600">🧮 {nut[item].calories} cal</Text>
                    )}

                    {sortBy === "Protein/Calorie Ratio" && nut[item]?.protein && nut[item]?.calories && (
                      <Text className="text-sm text-neutral-600">
                     {(nut[item].protein / nut[item].calories).toFixed(2)} protein/cal
                      </Text>
                    )}

                    <View className="flex-row flex-wrap mt-2">
                      {tags.map((tag, idz) => (
                        <Image
                          key={idz}
                          source={tag[1]}
                          className="w-6 h-6 mx-1 rounded-sm shadow-sm"
                        />
                      ))}
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <Text className="p-4 text-neutral-500">No items found</Text>
              )}
            </ScrollView>
          </View>
        )}

        {/* Regular Menu Display */}
        {!showSearchResults && data[selectedHall] && (
          <View className="px-4 mt-2">
            <Text className="text-2xl font-bold text-black mb-2">
              {data[selectedHall].name}
            </Text>

            {Object.keys(data[selectedHall]).map((meal, i) => {
              if (meal !== "name" && meal !== "link") {
                const mealItems = [];

                Object.keys(data[selectedHall][meal]).forEach(dish => {
                  Object.keys(data[selectedHall][meal][dish]).forEach(item => {
                    mealItems.push({
                      dish,
                      item,
                      tags: data[selectedHall][meal][dish][item]
                    });
                  });
                });

                const sortedMealItems = filterByTag(sortItems(mealItems));

                return (
                  <View key={i} className="mb-6">
                    <Text className="text-xl font-semibold text-black mb-2 border-l-4 border-red-500 pl-2">
                      {meal}
                    </Text>
                    <View className="flex-row flex-wrap justify-between">
                      {sortedMealItems.map(({ item, dish, tags }, idx) => (
                        <TouchableOpacity
                          key={idx}
                          style={{ width: screenWidth > 640 ? "48%" : "100%" }}
                          className="p-3 border border-neutral-200 rounded-lg mb-4 bg-white shadow-sm active:bg-neutral-100"
                          

                          onPress={() => {
                              setSelectedItem({ name: item, data: nut[item] });
                              console.log(`ScrollY: ${scrollY}`)
                              setShowFoodModal(true);

                          
                            }}
                            >
                          <Text className="text-base font-medium text-black">{item.replace("&amp;", "&")}</Text>

                          {sortBy === "Calories" && nut[item]?.calories && (
                            <Text className="text-sm text-neutral-600">🧮 {nut[item].calories} cal</Text>
                          )}

                          {sortBy === "Protein/Calorie Ratio" && nut[item]?.protein && nut[item]?.calories && (
                            <Text className="text-sm text-neutral-600">
                              💪 {(nut[item].protein / nut[item].calories).toFixed(2)} protein/cal
                            </Text>
                          )}

                          <Text className="text-sm italic text-neutral-500 mt-1">{dish}</Text>
                          <View className="flex-row flex-wrap mt-2">
                            {tags.map((tag, idz) => (
                              <Image
                                key={idz}
                                source={tag[1]}
                                className="w-6 h-6 mx-1 rounded shadow-sm"
                              />
                            ))}
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              }
            })}
          </View>
        )}
      </ScrollView>
    </ScrollView>
  );
};
