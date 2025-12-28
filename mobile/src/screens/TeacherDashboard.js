import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';

export default function TeacherDashboard({ navigation, route }) {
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
      const response = await api.get(`/exams/?teacher_id=${user.user_id}`);
      setExams(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (examId) => {
    Alert.alert(
      "Delete Exam",
      "Are you sure you want to delete this exam?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/exams/${examId}`);
              fetchExams(); // Refresh list
            } catch (error) {
              Alert.alert("Error", "Failed to delete exam");
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
        className="bg-white p-4 mb-2 rounded shadow flex-row justify-between items-center"
        onPress={() => navigation.navigate('ExamResults', { examId: item.exam_id, examTitle: item.exam_title })}
    >
        <View>
            <Text className="text-lg font-bold">{item.exam_title}</Text>
            <Text className="text-gray-600">Marks: {item.total_marks}</Text>
            <Text className="text-gray-500 text-sm">Created: {new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
        <TouchableOpacity 
            onPress={() => handleDelete(item.exam_id)}
            className="bg-red-100 p-2 rounded"
        >
            <Text className="text-red-600 font-bold text-xs">DELETE</Text>
        </TouchableOpacity>
    </TouchableOpacity>
  );

  const handleLogout = () => {
    navigation.replace('Login');
  };

  return (
    <View className="flex-1 bg-gray-100 p-4">
      {/* Header / Profile Section */}
      <View className="flex-row justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm">
        <View>
            <Text className="text-lg font-bold text-gray-800">{user?.full_name || "Teacher"}</Text>
            <Text className="text-sm text-gray-500">{user?.email || ""}</Text>
        </View>
        <TouchableOpacity 
            onPress={handleLogout}
            className="bg-red-50 px-4 py-2 rounded-lg border border-red-100"
        >
            <Text className="text-red-600 font-medium">Logout</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-2xl font-bold text-primary mb-4">Teacher Dashboard</Text>
      
      <TouchableOpacity 
        className="bg-secondary p-3 rounded mb-4"
        onPress={() => navigation.navigate('CreateExam', { user: user })}
      >
        <Text className="text-white text-center font-bold">+ Create New Exam</Text>
      </TouchableOpacity>
      
      <Text className="text-xl font-semibold mb-2">My Exams</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#1E3A8A" />
      ) : (
        <FlatList 
            data={exams}
            keyExtractor={item => item.exam_id.toString()}
            renderItem={renderItem}
            ListEmptyComponent={<Text className="text-gray-500 italic">No exams found.</Text>}
        />
      )}
    </View>
  );
}
