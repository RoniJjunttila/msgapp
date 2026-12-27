// @ts-nocheck
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules } from 'react-native';

try {
  const { CreateNotificationModule } = NativeModules;
  module.exports = async taskData => {
    console.log('does this run still');
  };
} catch (e) {
  console.log(e);
}
