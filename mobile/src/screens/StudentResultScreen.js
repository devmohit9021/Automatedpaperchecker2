import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import api from '../services/api';

export default function StudentResultScreen({ route, navigation }) {
  const { submissionId, examTitle } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, []);

  const fetchResult = async () => {
    try {
      const response = await api.get(`/submissions/${submissionId}`);
      setData(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load result");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
      return (
          <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#1E3A8A" />
          </View>
      );
  }

  return (
    <ScrollView className="flex-1 bg-gray-100 p-4">
      <Text className="text-2xl font-bold text-primary mb-2">{examTitle}</Text>
      
      {/* Overall Score Card */}
      <View className="bg-white p-6 rounded-xl shadow-md mb-6 items-center">
        <Text className="text-gray-500 text-lg uppercase font-bold tracking-widest">Your Score</Text>
        <Text className="text-5xl font-extrabold text-blue-600 my-2">{data.score}</Text>
        <Text className="text-center text-gray-600 mt-2 italic">"{data.feedback}"</Text>
      </View>

      <Text className="text-xl font-bold mb-4">Detailed Feedback</Text>

      {/* Question breakdown */}
      {data.details && data.details.map((item, index) => (
          <View key={index} className="bg-white p-4 mb-4 rounded-lg shadow-sm border-l-4 border-blue-500">
              <Text className="font-bold text-lg mb-1">Question {item.question_id}</Text>
              <View className="flex-row justify-between mb-2">
                 <Text className="text-gray-600">Score:</Text>
                 <Text className="font-bold">{item.score.toFixed(2)}</Text>
              </View>
              <View className="bg-blue-50 p-3 rounded">
                <Text className="text-blue-800 font-medium">💡 Feedback:</Text>
                <Text className="text-gray-700 mt-1">{item.feedback}</Text>
              </View>
          </View>
      ))}

      <TouchableOpacity 
        onPress={() => navigation.goBack()}
        className="bg-gray-300 p-4 rounded-xl items-center mt-4 mb-8"
      >
        <Text className="font-bold text-gray-700">Back to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
