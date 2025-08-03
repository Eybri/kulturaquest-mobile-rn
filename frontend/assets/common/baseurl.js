import { Platform } from 'react-native';

let baseURL = 'http://192.168.100.5:5000/api/v1';

if (Platform.OS === 'android') {
    baseURL = 'http://192.168.100.5:5000/api/v1';
} 
else if (Platform.OS === 'ios') {
    baseURL = 'http://localhost:5000/api/v1';
}
else {
    baseURL = 'http://192.168.100.5:5000/api/v1';
}

export default baseURL; 