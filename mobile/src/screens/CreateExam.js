import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity,  } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import api from '../services/api';

export default function CreateExam({ navigation, route }) {
  const [title, setTitle] = useState('');
  const [marks, setMarks] = useState('');
  const [file, setFile] = useState(null);
  const { user } = route.params || {};

  const pickDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({});
    if (!result.canceled) {
      setFile(result.assets[0]);
    }
  };

  const handleCreate = async () => {
    if (!user || !user.user_id) {
        alert("Error: User session missing.");
        return;
    }

    try {
        const formData = new FormData();
        formData.append('file', {
            uri: file.uri,
            name: file.name,
            type: file.mimeType || 'application/pdf'
        });
        
        // Step 1: Create Exam
        const examRes = await api.post('/exams/', {
            exam_title: title,
            total_marks: parseInt(marks),
            teacher_id: user.user_id,
            question_bank_url: "pending"
        });
        
        const examId = examRes.data.exam_id;

        // Step 2: Upload File
        await api.post(`/exams/${examId}/upload_question_bank`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });

        alert('Exam Created!');
        navigation.goBack();
    } catch (e) {
        console.error(e);
        alert('Failed to create exam');
    }
  };

  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold text-primary mb-6">Create Exam</Text>
      
      <TextInput 
        className="border border-gray-300 rounded p-2 mb-4"
        placeholder="Exam Title"
        value={title}
        onChangeText={setTitle}
      />
      
      <TextInput 
        className="border border-gray-300 rounded p-2 mb-4"
        placeholder="Total Marks"
        value={marks}
        onChangeText={setMarks}
        keyboardType="numeric"
      />

      <TouchableOpacity onPress={pickDocument} className="bg-gray-200 p-4 rounded mb-4 items-center">
        <Text className="text-primary">{file ? file.name : "Select Question Bank (PDF/TXT)"}</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        className="bg-primary p-3 rounded"
        onPress={handleCreate}
      >
        <Text className="text-white text-center font-bold">Create & Upload</Text>
      </TouchableOpacity>
    </View>
  );
}
