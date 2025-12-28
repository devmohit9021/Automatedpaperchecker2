import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, Alert, TouchableOpacity, Modal } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import api from '../services/api';

export default function ExamResults({ route, navigation }) {
  const { examId, examTitle } = route.params;
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Editing state
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [newScore, setNewScore] = useState('');

  useEffect(() => {
    fetchResults();
  }, []);

  useEffect(() => {
    if (search) {
        const lowerSearch = search.toLowerCase();
        const filtered = results.filter(r => 
            r.student_name.toLowerCase().includes(lowerSearch) || 
            r.email.toLowerCase().includes(lowerSearch)
        );
        setFilteredResults(filtered);
    } else {
        setFilteredResults(results);
    }
  }, [search, results]);

  const fetchResults = async () => {
    try {
      const response = await api.get(`/exams/${examId}/results`);
      setResults(response.data);
      setFilteredResults(response.data);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to fetch results.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditScore = (item) => {
    setSelectedStudent(item);
    setNewScore(String(item.score));
    setEditModalVisible(true);
  };

  const saveNewScore = async () => {
    if (!selectedStudent || !newScore) return;
    
    try {
        await api.put(`/submissions/${selectedStudent.submission_id}/score`, { score: parseFloat(newScore) });
        setEditModalVisible(false);
        fetchResults(); // Refresh list
        Alert.alert("Success", "Score updated.");
    } catch (error) {
        console.error(error);
        Alert.alert("Error", "Failed to update score.");
    }
  };

  const generatePDF = async () => {
    if (filteredResults.length === 0) {
        Alert.alert("Error", "No data to export");
        return;
    }

    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: Helvetica, Arial, sans-serif; padding: 20px; }
            h1 { color: #1E3A8A; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>Results: ${examTitle}</h1>
          <table>
            <tr>
              <th>Student Name</th>
              <th>Email</th>
              <th>Score</th>
            </tr>
            ${filteredResults.map(r => `
              <tr>
                <td>${r.student_name}</td>
                <td>${r.email}</td>
                <td>${r.score}</td>
              </tr>
            `).join('')}
          </table>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri);
    } catch (error) {
      Alert.alert('Error', 'Could not generate PDF');
    }
  };

  const renderItem = ({ item }) => (
    <View className="bg-white p-4 mb-2 rounded shadow flex-row justify-between items-center">
      <View>
        <Text className="text-lg font-bold text-gray-800">{item.student_name}</Text>
        <Text className="text-gray-500 text-sm">{item.email}</Text>
      </View>
      <TouchableOpacity onPress={() => handleEditScore(item)}>
        <Text className="text-xl font-bold text-blue-600">{item.score}</Text>
        <Text className="text-xs text-center text-gray-400">Edit</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-100 p-4">
      <Text className="text-2xl font-bold text-primary mb-4">Results: {examTitle}</Text>
      
      {/* Search Bar */}
      <TextInput 
        className="bg-white p-3 rounded-lg mb-4 shadow-sm"
        placeholder="Search student name..."
        value={search}
        onChangeText={setSearch}
      />

      {loading ? (
        <View className="flex-1 justify-center items-center">
             <Text>Loading...</Text>
        </View>
      ) : (
        <FlatList 
            data={filteredResults}
            keyExtractor={(item, index) => index.toString()}
            renderItem={renderItem}
            ListEmptyComponent={
                <View className="items-center mt-10">
                    <Text className="text-gray-500">No submissions found.</Text>
                </View>
            }
            ListFooterComponent={
                <TouchableOpacity 
                    onPress={generatePDF}
                    className="mt-6 bg-green-600 p-4 rounded-xl items-center shadow-lg mb-6"
                >
                    <Text className="text-white font-bold text-lg">📄 Download PDF Report</Text>
                </TouchableOpacity>
            }
        />
      )}

      {/* Edit Score Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
            <View className="bg-white p-6 rounded-xl w-3/4">
                <Text className="text-xl font-bold mb-4">Edit Score</Text>
                <Text className="mb-2">Student: {selectedStudent?.student_name}</Text>
                
                <TextInput 
                    className="border border-gray-300 p-3 rounded mb-4 text-xl"
                    value={newScore}
                    onChangeText={setNewScore}
                    keyboardType="numeric"
                />

                <View className="flex-row justify-end space-x-4">
                    <TouchableOpacity onPress={() => setEditModalVisible(false)} className="px-4 py-2">
                        <Text className="text-gray-600 font-bold">Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={saveNewScore} className="bg-blue-600 px-4 py-2 rounded">
                        <Text className="text-white font-bold">Save</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>
    </View>
  );
}
