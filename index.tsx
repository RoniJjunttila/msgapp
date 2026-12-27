// @ts-nocheck
// In your main entry file (e.g., index.js)
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { AppProvider } from './AppContext';
import SomeTaskName from './SomeTaskName'; // Import your background task function
import { socket } from './App'; // Import a function to initialize the socket
import { NavigationContainer } from '@react-navigation/native';
import UpdateFirebasetokenBackgroundTask from './UpdateFirebasetokenBackgroundTask';

//stack navi pitäs rakentaa tänne koska app.js toimii jo itesessään kotina... 

function Main() {
  return (
       <AppProvider>
         <App />
       </AppProvider>
  );
}

AppRegistry.registerComponent(appName, () => Main);
//AppRegistry.registerHeadlessTask('BackgroundTask', () => UpdateFirebasetokenBackgroundTask);
/* 
function Main() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Chats">
        <Stack.Screen name="Chats" component={App} title="Yotta"/>
        <Stack.Screen name="Feed" component={Home} title="Yotta"/>
        <Stack.Screen name="Camera" component={CameraModule} title="Yotta"/>
        <Stack.Screen name="Settings" component={Settings} title="Yotta"/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

AppRegistry.registerComponent(appName, () => Main);
 */
/* // Define your background task
const backgroundTask = async () => {
  console.log("Background task started");

  // Continuously listen to socket events
  socket.on("RecentNotificationMessages", (recentMessages) => { if(true) {

  }//user name is username
    console.log("Background task received recent messages:", recentMessages);  
  });
};

// Start your background task
backgroundTask();


// Register your background tasks
AppRegistry.registerHeadlessTask('YourBackgroundTaskName', () => backgroundTask); */
AppRegistry.registerHeadlessTask('SomeTaskName', () => SomeTaskName);
