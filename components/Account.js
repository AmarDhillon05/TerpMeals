import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { DBAPI_URI } from '@env';


export default () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  // Auth data states
  const [userData, setUserData] = useState(null);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupPasswordConfirm, setSignupPasswordConf] = useState("");

  // Error states
  const [loginError, setLoginError] = useState("");
  const [signupError, setSignupError] = useState("");

  useEffect(() => {
    const checkUser = async () => {
      const stored = await AsyncStorage.getItem("userData");
      if (stored && stored != "{}") {
        setUserData(JSON.parse(stored).user);
      }
    };
    checkUser();
  }, []);

  const logout = async () => {
    await AsyncStorage.setItem("userData", "{}");
    setUserData(null);
    navigation.navigate('TabNavigator', { screen: 'Account' }); //reload
  };

  const handleLogin = async () => {
    setLoginError("");
    const form = {
      username: loginUsername,
      password: loginPassword,
    };

    try {
      if (form.username && form.password) {
        const { data } = await axios.post(DBAPI_URI + "/users/sign-in", form);

        if (data.error) {
          setLoginError(data.error);
        } else {
          await AsyncStorage.setItem("userData", JSON.stringify(data));
          setUserData(data);
          navigation.navigate("TabNavigator", { screen: "Menu" });
        }
      } else {
        setLoginError("Please fill out all fields!");
      }
    } catch (e) {
      console.error(e.message);
      setLoginError("An error occurred. Please try again.");
    }
  };

  const handleSignup = async () => {
    setSignupError("");
    const form = {
      username: signupName,
      email: signupEmail,
      password: signupPassword,
      passwordConfirm: signupPasswordConfirm,
    };

    try {
      if (form.username && form.password && form.passwordConfirm && form.email) {
        if (form.password !== form.passwordConfirm) {
          setSignupError("Passwords don't match");
        } else {
          const body = {
            username: form.username,
            password: form.password,
            email: form.email,
          };
          const { data } = await axios.post(DBAPI_URI + "/users/create", body);

          if (data.error) {
            setSignupError(data.error);
          } else {
            await AsyncStorage.setItem("userData", JSON.stringify(data));
            setUserData(data);
            navigation.navigate("TabNavigator", { screen: "Menu" });
          }
        }
      } else {
        setSignupError("Please fill out all fields!");
      }
    } catch (e) {
      console.log(e);
      setSignupError("An error occurred. Please try again.");
    }
  };

  // ───── Return: Logged-in View ─────
  if (userData) {
    return (
      <View className="flex-1 justify-center items-center bg-white p-6">
        <Text className="text-3xl font-bold mb-4">Your Account</Text>
        <Text className="text-base text-gray-600 mb-6">Username: {userData.username}</Text>


        <TouchableOpacity
          className="bg-red-500 rounded-md py-3 px-6 shadow-md shadow-red-300 active:bg-red-600"
          onPress={logout}
        >
          <Text className="text-white font-semibold text-lg">Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ───── Return: Auth Form ─────
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-white"
    >
      <View className="flex-1 flex-row flex-wrap">
        {/* Sign Up */}
        <View className={`bg-[#fcdcdc] p-6 ${isWide ? "w-1/2" : "w-full"}`}>
          <Text className="text-4xl font-extrabold text-black mb-6 border-l-4 border-red-500 pl-4">
            Create Account
          </Text>

          <TextInput
            placeholder="Username"
            placeholderTextColor="#666"
            value={signupName}
            onChangeText={setSignupName}
            className="mb-3 border border-neutral-300 bg-white rounded-md p-3 text-black"
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#666"
            value={signupEmail}
            onChangeText={setSignupEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            className="mb-3 border border-neutral-300 bg-white rounded-md p-3 text-black"
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#666"
            value={signupPassword}
            onChangeText={setSignupPassword}
            secureTextEntry
            className="mb-3 border border-neutral-300 bg-white rounded-md p-3 text-black"
          />

          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor="#666"
            value={signupPasswordConfirm}
            onChangeText={setSignupPasswordConf}
            secureTextEntry
            className="mb-6 border border-neutral-300 bg-white rounded-md p-3 text-black"
          />

          <TouchableOpacity
            className="bg-red-500 rounded-md py-3 shadow-md shadow-red-300 active:bg-red-600"
            onPress={handleSignup}
          >
            <Text className="text-center text-white font-semibold text-lg">Sign Up</Text>
          </TouchableOpacity>

          {signupError ? <Text className="text-red-500 mt-3">{signupError}</Text> : null}
        </View>

        {/* Login */}
        <View className={`bg-[#fcdcdc] p-6 ${isWide ? "w-1/2" : "w-full"}`}>
          <Text className="text-4xl font-extrabold text-black mb-6 border-l-4 border-red-500 pl-4">
            Login
          </Text>

          <TextInput
            placeholder="Username"
            placeholderTextColor="#666"
            value={loginUsername}
            onChangeText={setLoginUsername}
            autoCapitalize="none"
            className="mb-3 border border-neutral-300 bg-white rounded-md p-3 text-black"
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#666"
            value={loginPassword}
            onChangeText={setLoginPassword}
            secureTextEntry
            className="mb-6 border border-neutral-300 bg-white rounded-md p-3 text-black"
          />

          <TouchableOpacity
            className="bg-red-500 rounded-md py-3 shadow-md shadow-red-300 active:bg-red-600"
            onPress={handleLogin}
          >
            <Text className="text-center text-white font-semibold text-lg">Login</Text>
          </TouchableOpacity>

          {loginError ? <Text className="text-red-500 mt-3">{loginError}</Text> : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};
