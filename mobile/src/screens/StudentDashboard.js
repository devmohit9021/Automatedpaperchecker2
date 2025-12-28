import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';

export default function StudentDashboard({ navigation, route }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = route.params || {};

  useFocusEffect(
    React.useCallback(() => {
        if (user?.user_id) {
            fetchExams();
        }
    }, [user])
  );

  const fetchExams = async () => {
    setLoading(true);
    try {
      console.log("Fetching exams for student:", user?.user_id);
      // Pass student_id to get updated with scores
      const response = await api.get(`/exams/?student_id=${user?.user_id}`); 
      console.log("Exams fetched:", JSON.stringify(response.data, null, 2));
      setExams(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View className="bg-white p-4 mb-2 rounded shadow">
        <View className="flex-row justify-between mb-2">
            <Text className="text-lg font-bold">{item.exam_title}</Text>
            {item.score !== null && item.score !== undefined ? (
                 <View className="bg-green-100 px-2 py-1 rounded">
                    <Text className="text-green-800 font-bold">Score: {item.score}</Text>
                 </View>
            ) : null}
        </View>
        
        {item.score !== null && item.score !== undefined ? (
            <TouchableOpacity 
                className="bg-blue-600 p-3 rounded"
                onPress={() => navigation.navigate('ExamSubmission', { examId: item.exam_id, user: user })}
            >
                <Text className="text-white text-center font-bold">Score Again</Text>
            </TouchableOpacity>
        ) : item.submission_id ? (
            <TouchableOpacity 
                className="bg-yellow-500 p-3 rounded"
                disabled={true}
            >
                <Text className="text-white text-center font-bold">Processing...</Text>
            </TouchableOpacity>
        ) : (
            <TouchableOpacity 
                className="bg-blue-600 p-3 rounded"
                onPress={() => navigation.navigate('ExamSubmission', { examId: item.exam_id, user: user })}
            >
                <Text className="text-white text-center font-bold">Take Exam</Text>
            </TouchableOpacity>
        )}
    </View>
  );

  const handleLogout = () => {
    navigation.replace('Login');
  };

  return (
    <View className="flex-1 bg-gray-100 p-4">
      {/* Header / Profile Section */}
      <View className="flex-row justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm">
        <View>
            <Text className="text-lg font-bold text-gray-800">{user?.full_name || "Student"}</Text>
            <Text className="text-sm text-gray-500">{user?.email || ""}</Text>
        </View>
        <TouchableOpacity 
            onPress={handleLogout}
            className="bg-red-50 px-4 py-2 rounded-lg border border-red-100"
        >
            <Text className="text-red-600 font-medium">Logout</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-2xl font-bold text-primary mb-4">Student Dashboard</Text>
      
      <Text className="text-xl font-semibold mb-2">Available Exams</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#1E3A8A" />
      ) : (
        <FlatList 
            data={exams}
            keyExtractor={item => item.exam_id.toString()}
            renderItem={renderItem}
            ListEmptyComponent={<Text className="text-gray-500 italic">No exams available.</Text>}
        />
      )}
    </View>
  );
}
