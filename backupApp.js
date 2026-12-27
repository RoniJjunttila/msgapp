import React, {useEffect, useState} from 'react';
import {
  DeviceEventEmitter,
  NativeModules,
  Button,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import PhotoEditor from './src/PhotoEditor';
import CameraModule from './src/CameraModule';
import Chats from './src/Chats';
import Settings from './src/Settings';
import Home from './src/Home';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {
  faSquare,
  faSearch,
  faQuestion,
  faCog,
  faComment,
  faCamera,
} from '@fortawesome/free-solid-svg-icons';
import io from 'socket.io-client';
let socket = "";

const App = () => {
  //Tehä basic chat kuitenkin ekana

  //nyt tarvis: kaks eri nappia

  //double permission edellee ongelma
  //https://react-native-vision-camera.com/docs/guides/formats

  //Default ois chatit yks vasemmalle kuva jos kuva suoraa aukase se.

  //luurilla testaus->>
  //frontend rakentaminen vaan sit
  //tarvis saaha dymaamisesti reson

  //Suoraan kun aukasee uusimmat viestit ja sen jälkeen vois rullata alaspäin vaan comminity postauksia? Sulava kokemus tms

  //defaulttina desktoppi ois zoomattuna keskelle 9:16 -> toisaalta tekstit/kuva menis hankalaksi käyttää jos ois muualla kun keskellä

  const [image, setImage] = useState('');
  const [hideNavigation, setHideNavigation] = useState(false);
  const [newTitle, SetNewTitle] = useState("");

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      'ScreenshotEvent',
      encodedImage => {
        if (encodedImage) {
          console.log('encodedImage');
          setImage(encodedImage);
        } else {
          console.log('error');
        }
      },
    );

    // Clean up the subscription
    return () => {
      subscription.remove();
    };
  }, []);

  const [messages, setMessages] = useState([]);
  const [userName, setUserName] = useState('');
  const [room, setRoom] = useState('room1');
  
  useEffect(() => {
    socket = io('http://10.0.2.2:3001', {
      query: {room, username: userName},
    });

    socket.emit("joinRoom", room, userName);

    socket.on('messages', receivedMessages => {
      setMessages(receivedMessages);//Tätä käytetään VAIN siihen että se passataan sinne chattiin ja viimesimmän hakemiseen.. 
      console.log(receivedMessages);
    });

    //handleSendName('yyy');
    //  handleAddFriend("asd")
/*     socket.on('users', usersList => {
      setUsers(usersList);   
    }, [room, userName]);  */

    /*     if (room !== "room1") {   
      socket.on("admins", (adminlist) => {
        setAdmins(adminlist);
        setIsAdmin(adminlist[userName]);
        setAdminGroup(
          Object.entries(adminlist).filter(([key, value]) => value === true)
        );
        setUserGroup(
          Object.entries(adminlist).filter(([key, value]) => value === false)
        );
      }); */
    // Emit a test event to the server
    //  socket.emit("test");

    /*     // Listen for the "tester" event from the server
    socket.on("tester", (msg) => {
      console.log("Received from server:", msg);
    }); */

    socket.emit('rooms', userName);

    // handleCreateRoom("test", userName)

    return () => {
      socket.disconnect();
    };
  }, [room, userName]); //Room, userName tässä alunperin 

  const handleSendName = (name) => {
    const previousName = userName;
    setUserName(name); 
    socket.emit('setName', previousName, name);
    socket.on('users', usersList => {
      console.log('usersssss: ' + usersList);
    });
/*     socket.on('availableRooms', (roomList, filteredRoomNames) => {
      setAvailableRooms(roomList);
      setAvailableRoomsNames(filteredRoomNames); 
      console.log('rooms: ' + filteredRoomNames);
      console.log('rooms: ' + roomList);
    }); */
  }; 

  useEffect(() => {
    NativeModules.MediaProjectionModule.startScreenCapture()
      .then(result => {})
      .catch(error => {
        NativeModules.MediaProjectionModule.startScreenCapture()
          .then(result => {})
          .catch(error => {
            console.error(error);
          });
      });
  }, []);

  const clearImage = () => {
    setImage('');
  };

  const takeScreenshot = () => {
    NativeModules.MediaProjectionModule.startScreenCapture()
      .then(result => {
        setImage(result);
        // console.log(result);
      })
      .catch(error => {
        console.error(error);
      });
  };

  const [selectedPage, setSelectedPage] = useState(1)

  const activePageSelector = (int) => {
    setSelectedPage(int)
  }

  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      {selectedPage === 0 && <Home />} 
      {selectedPage === 1 && <Chats socket={socket} OnUsernameChange={handleSendName}/>}
      {selectedPage === 2 && <CameraModule imageUri={image} onRemovePhotos={clearImage}/>}
      {selectedPage === 3 && <Settings />} 
      <View style={styles.headerContainer}>
        <Text style={styles.yottaText}>{!hideNavigation ? "Yotta" : newTitle}</Text>
        <FontAwesomeIcon icon={faSearch} size={16} />
      </View>
      {!hideNavigation ? 
      (
        <View style={styles.BottomContainer}>
        <View style={styles.bump}>
          <TouchableOpacity onPress={() => activePageSelector(0)}>
            <Text style={styles.bumpText}>
              <FontAwesomeIcon icon={faQuestion} color={selectedPage === 0 ? "yellow" : "white"} />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() =>activePageSelector(1)}>
            <Text style={styles.bumpText}>
              <FontAwesomeIcon icon={faComment} color={selectedPage === 1 ? "yellow" : "white"} />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => activePageSelector(2)}>
            <Text style={styles.bumpText}>
              <FontAwesomeIcon icon={faCamera} color={selectedPage === 2 ? "yellow" : "white"} />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => activePageSelector(3)}>
            <Text style={styles.bumpText}>
              <FontAwesomeIcon icon={faCog} color={selectedPage === 3 ? "yellow" : "white"} />
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.bar} />
      </View>
      ) : 
      (<></>)
    }
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    position: "absolute",
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 15,
    width: '100%',
    top: 0,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#808080', // Hexadecimal color value for grey
  },
  BottomContainer: {
    position: 'absolute', // Use absolute positioning
    left: 0, // Align to the left edge of the screen
    right: 0, // Align to the right edge of the screen
    bottom: 0, // Align to the bottom edge of the screen
    alignItems: 'center',
  },
  yottaText: {
    marginBottom: 5,
    marginLeft: 20
  },
  bump: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 250, // Full width or any other value you see fit
    height: 70,
    padding: 23,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: 'black',
    position: 'absolute',
    bottom: 0, // If you want it at the bottom edge of the BottomContainer
  },
  bar: {
    width: '100%', // Full width
    height: 10,
    backgroundColor: 'black',
    position: 'absolute',
    bottom: 0, // Adjust this value to place it above the bump
  },
  bumpText: {
    color: 'white',
  },
});
export default App;