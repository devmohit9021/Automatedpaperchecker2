import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../services/api';

export default function ExamSubmission({ navigation, route }) {
  const { examId, user } = route.params; // Expect user to be passed
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    console.log("Picking image...");
    try {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'We need access to your gallery.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsMultipleSelection: true,
          quality: 0.5, // Reduced quality for faster upload/OCR
        });

        console.log("Image picker result:", result.canceled ? "canceled" : "selected");
        if (!result.canceled) {
          setImages([...images, ...result.assets]);
        }
    } catch (error) {
        console.error("Gallery Error:", error);
        Alert.alert("Error", "Could not open gallery: " + error.message);
    }
  };

  const takePhoto = async () => {
    console.log("Taking photo...");
    try {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission Required", "Camera access is needed to take photos.");
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.5, // Reduced quality
        });

        console.log("Camera result:", result.canceled ? "canceled" : "captured");
        if (!result.canceled) {
            setImages([...images, result.assets[0]]);
        }
    } catch (error) {
        console.error("Camera Error:", error);
        Alert.alert("Error", "Could not open camera: " + error.message);
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const handleSubmit = async () => {
    if (images.length === 0) {
        Alert.alert("Error", "Please select at least one image.");
        return;
    }

    if (!user || !user.user_id) {
        Alert.alert("Error", "User session missing.");
        return;
    }

    setUploading(true);
    const formData = new FormData();
    
    // Append each file. Note: Backend expects 'files' list or multiple 'files' keys
    images.forEach((img, index) => {
        formData.append('files', {
            uri: img.uri,
            name: `submission_${index}.jpg`,
            type: 'image/jpeg'
        });
    });
    
    try {
        const studentId = user.user_id;
        console.log(`Submitting exam ${examId} for student ${studentId} with ${images.length} images...`);

        // Let Axios handle Content-Type boundary automatically
        const res = await api.post(`/submissions/${examId}?student_id=${studentId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data', 
            },
            transformRequest: (data, headers) => {
                // React Native FormData fix
                return data; 
            }
        });
        
        if (res.data.score === null || res.data.status === 'Processing') {
             Alert.alert('Submitted!', 'Your exam is being graded. Check the dashboard in a few minutes.');
        } else {
             Alert.alert('Success', 'Submitted! AI Score: ' + res.data.score);
        }
        navigation.goBack();
    } catch (e) {
        console.error("Submission error:", e);
        Alert.alert('Submission failed', 'Could not upload answer sheet.');
    } finally {
        setUploading(false);
    }
  };

  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold text-primary mb-2">Submit Answer Sheet</Text>
      <Text className="text-gray-500 mb-6">Take photos or upload pages of your answer sheet.</Text>
      
      {/* Scrollable Image List */}
      <ScrollView horizontal className="mb-4 h-48" showsHorizontalScrollIndicator={false}>
        {images.length === 0 ? (
            <View className="w-full h-40 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl items-center justify-center p-4 mr-4">
                <Text className="text-gray-400 text-center">No images selected</Text>
            </View>
        ) : (
            images.map((img, index) => (
                <View key={index} className="relative mr-4">
                    <Image source={{ uri: img.uri }} className="w-40 h-48 rounded-lg" resizeMode="cover" />
                    <TouchableOpacity 
                        onPress={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center shadow"
                    >
                        <Text className="text-white font-bold text-xs">X</Text>
                    </TouchableOpacity>
                </View>
            ))
        )}
      </ScrollView>

      {/* Buttons */}
      <View className="flex-row justify-between mb-8 space-x-4">
        <TouchableOpacity onPress={takePhoto} className="flex-1 bg-blue-50 border border-blue-200 p-4 rounded-xl items-center">
            <Text className="text-blue-700 font-semibold">📷 Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={pickImage} className="flex-1 bg-blue-50 border border-blue-200 p-4 rounded-xl items-center">
             <Text className="text-blue-700 font-semibold">🖼️ Gallery</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        className={`p-4 rounded-xl shadow-lg ${images.length === 0 ? 'bg-gray-300' : 'bg-blue-600'}`}
        onPress={handleSubmit}
        disabled={images.length === 0 || uploading}
      >
        <Text className="text-white text-center font-bold text-lg">
            {uploading ? <ActivityIndicator color="#fff" /> : `Submit ${images.length > 0 ? `(${images.length} pages)` : ''}`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
