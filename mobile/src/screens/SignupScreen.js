import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../services/api';

export default function SignupScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Student');

    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        console.log("Signup button pressed");
        if (name && email && password) {
            setLoading(true);
            console.log("Sending signup request...", { name, email, role });
            try {
                // Mock firebase_uid for now until Firebase is integrated
                const mockUid = "uid_" + Math.random().toString(36).substr(2, 9);
                
                const response = await api.post('/auth/signup', {
                    firebase_uid: mockUid,
                    full_name: name,
                    email: email,
                    role: role
                });
                console.log("Signup success:", response.data);
                
                Alert.alert("Success", "Account created!");
                navigation.navigate("Login");
            } catch (error) {
                console.error("Signup failed:", error);
                let message = "Signup failed";
                if (error.response?.data?.detail) {
                    message = typeof error.response.data.detail === 'string' 
                        ? error.response.data.detail 
                        : JSON.stringify(error.response.data.detail);
                } else if (error.message) {
                    message = error.message;
                }
                Alert.alert("Signup Error", message);
            } finally {
                setLoading(false);
            }
        } else {
            console.log("Validation failed: Missing fields");
            Alert.alert("Error", "Please fill all fields");
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} className="p-6">
                <View className="items-center">
                    <View className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-8 border border-gray-100">
                        {/* Header */}
                        <View className="items-center mb-6">
                            <Text className="text-3xl font-extrabold text-blue-900 tracking-tight">Create Account</Text>
                            <Text className="text-gray-500 mt-2 text-base">Join the paper checker platform</Text>
                        </View>

                        {/* Forms */}
                        <View className="space-y-4">
                            <View>
                                <Text className="text-gray-700 font-medium mb-1.5 ml-1">Full Name</Text>
                                <TextInput
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-gray-800 text-base focus:border-blue-500 focus:bg-white"
                                    placeholder="John Doe"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>

                            <View>
                                <Text className="text-gray-700 font-medium mb-1.5 ml-1">Email Address</Text>
                                <TextInput
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-gray-800 text-base focus:border-blue-500 focus:bg-white"
                                    placeholder="you@school.edu"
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
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>

                            <View>
                                <Text className="text-gray-700 font-medium mb-1.5 ml-1">I am a...</Text>
                                <View className="border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
                                    <Picker
                                        selectedValue={role}
                                        onValueChange={(itemValue) => setRole(itemValue)}
                                        style={{ height: 50, width: '100%' }}
                                    >
                                        <Picker.Item label="Student" value="Student" style={{fontSize: 16}} />
                                        <Picker.Item label="Teacher" value="Teacher" style={{fontSize: 16}} />
                                    </Picker>
                                </View>
                            </View>
                        </View>

                        {/* Action Button */}
                        <TouchableOpacity
                            className="w-full bg-blue-600 active:bg-blue-700 rounded-xl py-4 mt-8 shadow-md shadow-blue-200"
                            onPress={handleSignup}
                        >
                            <Text className="text-white text-center font-bold text-lg">
                                {loading ? <ActivityIndicator color="#fff" /> : "Sign Up"}
                            </Text>
                        </TouchableOpacity>

                        {/* Footer */}
                        <TouchableOpacity onPress={() => navigation.navigate('Login')} className="mt-6">
                            <Text className="text-gray-600 text-center text-sm">
                                Already have an account? <Text className="text-blue-600 font-semibold">Sign In</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
