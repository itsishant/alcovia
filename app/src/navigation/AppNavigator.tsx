import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { FocusScreen } from '../screens/FocusScreen';
import { SyllabusScreen } from '../screens/SyllabusScreen';
import { DevPanelScreen } from '../screens/DevPanelScreen';

export type RootStackParamList = {
  Home: undefined;
  Focus: undefined;
  Syllabus: undefined;
  DevPanel: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Focus" component={FocusScreen} />
        <Stack.Screen name="Syllabus" component={SyllabusScreen} />
        <Stack.Screen name="DevPanel" component={DevPanelScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
