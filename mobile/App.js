import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import "./global.css";

import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import TeacherDashboard from './src/screens/TeacherDashboard';
import StudentDashboard from './src/screens/StudentDashboard';
import CreateExam from './src/screens/CreateExam';
import ExamSubmission from './src/screens/ExamSubmission';
import ExamResults from './src/screens/ExamResults';
import StudentResultScreen from './src/screens/StudentResultScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
          <Stack.Screen name="TeacherDashboard" component={TeacherDashboard} options={{ title: 'Teacher Dashboard', headerLeft: null }} />
          <Stack.Screen name="StudentDashboard" component={StudentDashboard} options={{ title: 'Student Dashboard', headerLeft: null }} />
          <Stack.Screen name="CreateExam" component={CreateExam} options={{ title: 'Create New Exam' }} />
          <Stack.Screen name="ExamSubmission" component={ExamSubmission} options={{ title: 'Submit Exam' }} />
          <Stack.Screen name="ExamResults" component={ExamResults} options={{ title: 'Student Marks' }} />
          <Stack.Screen name="StudentResultScreen" component={StudentResultScreen} options={{ title: 'Performance Review' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
