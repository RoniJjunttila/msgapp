// @ts-nocheck
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';

const UpdateFirebasetokenBackgroundTask = async () => {
    try {
        console.log('Headless Task Running...');

        const newToken = await messaging().getToken();
        await AsyncStorage.setItem('userToken', JSON.stringify(newToken));

        console.log('Updated AsyncStorage:', newToken);
    } catch (error) {
        console.error('Error in Headless Task:', error);
    }
};

export default UpdateFirebasetokenBackgroundTask;
