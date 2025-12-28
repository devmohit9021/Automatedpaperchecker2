import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import clsx from 'clsx';
import api from '../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (email && password) {
        setLoading(true);
        try {
            // For MVP: We are just checking if the email exists in our DB
            // In a real app, we would verify the Firebase token here or login via Firebase SDK first
            const response = await api.post('/auth/login', { email: email });
            const user = response.data;
            
            Alert.alert("Success", `Welcome back, ${user.full_name}!`);
            
            // Navigate based on role from DB
            if (user.role === 'Teacher') {
                navigation.replace('TeacherDashboard', { user: user });
            } else {
                navigation.replace('StudentDashboard', { user: user });
            }
        } catch (error) {
            console.error("Login failed:", error);
            const message = error.response?.data?.detail || "Login failed. Check your email.";
            Alert.alert("Login Error", message);
        } finally {
            setLoading(false);
        }
    } else {
        Alert.alert("Error", "Please enter email and password");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 justify-center items-center p-6">
        {/* Card Container */}
        <View className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-8 border border-gray-100">
            {/* Header */}
            <View className="items-center mb-8">
                <Text className="text-3xl font-extrabold text-blue-900 tracking-tight">Welcome Back</Text>
                <Text className="text-gray-500 mt-2 text-base">Sign in to continue</Text>
            </View>

            {/* Inputs */}
            <View className="space-y-4">
                <View>
                    <Text className="text-gray-700 font-medium mb-1.5 ml-1">Email Address</Text>
                    <TextInput 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-gray-800 text-base focus:border-blue-500 focus:bg-white"
                        placeholder="you@school.edu"
                        placeholderTextColor="#9CA3AF"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                </View>

                <View>
                    <Text className="text-gray-700 font-medium mb-1.5 ml-1">Password</Text>
                    <TextInput 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-gray-800 text-base focus:border-blue-500 focus:bg-white"
                        placeholder="••••••••"
                        placeholderTextColor="#9CA3AF"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>
            </View>

            {/* Action Button */}
            <TouchableOpacity 
                className="w-full bg-blue-600 active:bg-blue-700 rounded-xl py-4 mt-8 shadow-md shadow-blue-200"
                onPress={handleLogin}
            >
                <Text className="text-white text-center font-bold text-lg">Sign In</Text>
            </TouchableOpacity>

            {/* Footer */}
            <TouchableOpacity onPress={() => navigation.navigate('Signup')} className="mt-6">
                <Text className="text-gray-600 text-center text-sm">
                    Don't have an account? <Text className="text-blue-600 font-semibold">Sign Up</Text>
                </Text>
            </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
