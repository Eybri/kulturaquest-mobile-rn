import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './Context/AuthContext';
import MainNavigator from './Navigator/MainNavigator';
import Toast from 'react-native-toast-message';

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <MainNavigator />
         <Toast />
      </NavigationContainer>
    </AuthProvider>
  );
}