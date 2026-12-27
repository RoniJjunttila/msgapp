User
import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, NativeModules, Button, View, Text, Image, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import io from 'socket.io-client';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import { faSquare, faSearch, faQuestion, faCog, faComment, faChevronLeft, faCircle } from '@fortawesome/free-solid-svg-icons';
import MultiPurposeForm from './MultiPurposeForm';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MessageForm from './MessageForm';
let socket = ""; //Emulation needs this socket io("http://10.0.2.2:3001");
const { width } = Dimensions.get('window');

//Tarvis seuraavana saaha chätistä viestit ja sitten open room -> pitäs tehä chät näkymä kokonaan HUUT Miten paljon työtä

//Kaatuu suoraan kun liityyy puhelimella
//käyttäjän tekeminen ei toimi käynnössä ehkä replikoituu kyllä. Kato miten serverillä menee onko edes user permit kohtaa tms. Tutki vielä asiaa

//jostain syystö tekee kaksi käyttäjää??? frontend ongelma vahvasti

const Chats = () => {
  const [availableRooms, setAvailableRooms] = useState(["asd", "asd", "asd"]);
  const [messages, setMessages] = useState([]);
  const [screenshot, setScreenshot] = useState('');
  const [availableRoomsNames, setAvailableRoomsNames] = useState([]);
  const [userName, setUserName] = useState('');
  const [room, setRoom] = useState('room1');
  const [tempFriendName, setTempFriendName] = useState();
  const [tempvalueroomname, setTemproomname] = useState('');
  const [users, setUsers] = useState([]);
  const [newRoomNames, setNewRoomNames] = useState({});
  const [oneRecentMessages, setOneRecentMessages] = useState('');
  const [MultiPurposeFormOpen, setMultiPurposeFormOpen] = useState(false);
  const [MultiPurposeFormOpenContent, setMultiPurposeFormContent] = useState("");
  const [currentRoomName, setCurrentRoomName] = useState("room1");
  const [homeOpen, setHomeOpen] = useState(true);

  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    socket = io('http://10.0.2.2:3001', {
      query: {room, username: userName},
    });

    socket.emit("joinRoom", room, userName);

    socket.on('messages', receivedMessages => {
      setMessages(receivedMessages);
      console.log(receivedMessages);
    });

    //handleSendName('yyy');
    //  handleAddFriend("asd")
    socket.on('users', usersList => {
      setUsers(usersList);   
    }, [userName]); 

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
  }, [room, userName]);

  useEffect(() => {
    socket.emit("getRooms", userName);
  },[]);
 
  const handleSendName = (name) => {
    console.log("this went to here")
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
    const fetchRoomNames = async () => {
      try {
        const storedRoomNamesString = await AsyncStorage.getItem('roomNames');
        const storedRoomNames = storedRoomNamesString ? JSON.parse(storedRoomNamesString) : {};
        return storedRoomNames;
      } catch (error) {
        console.error('Failed to fetch room names from AsyncStorage', error);
        return {};
      }
    };
  
    const storeRoomNames = async (roomNames) => {
      try {
        const roomNamesString = JSON.stringify(roomNames);
        await AsyncStorage.setItem('roomNames', roomNamesString);
      } catch (error) {
        console.error('Failed to store room names in AsyncStorage', error);
      }
    };
  
    socket.emit('rooms', userName);
  
    const handleAvailableRooms = async (roomList, filteredRoomNames) => {
      setAvailableRooms(roomList);
      setAvailableRoomsNames(filteredRoomNames);
      console.log('room list' + roomList);
      if (filteredRoomNames) {
        const hasStoredNames = await fetchRoomNames(); 
        const newRoomNames = filteredRoomNames.reduce((acc, item, index) => {
          if (filteredRoomNames[index].startsWith("DM") && !hasStoredNames.hasOwnProperty(item)) {
            let start = filteredRoomNames[index].indexOf("DM") + 2;
            let end = filteredRoomNames[index].indexOf("/");
            let username = filteredRoomNames[index].substring(start, end);
            acc[item] = username !== userName ? username : tempFriendName;
          } else {
            acc[item] = hasStoredNames.hasOwnProperty(item) ? hasStoredNames[item] : null;  
          }
          return acc;
        }, {});
  
        await storeRoomNames(newRoomNames);
        setNewRoomNames(newRoomNames); // Update state with the new room names
      //  console.log(newRoomNames)
      }
    };
  
    socket.on('availableRooms', handleAvailableRooms);
  
    return () => {
      socket.off('availableRooms', handleAvailableRooms);
    };
  }, [userName, socket, tempFriendName]);

  const handleSendMessage = (message) => {
    message.img = screenshot;
    // Send message to the server
    console.log('room value' + room);
    socket.emit('sendMessage', {text: message, userName, room});

    // Set screenshot to empty after the message is sent
    setScreenshot('');
  };

  const handleRoomChange = (newRoom, roomName) => { 
    setRoom(newRoom);
    setChatOpen(true);
    setCurrentRoomName(roomName);
    setHomeOpen(true);
    setTemproomname('');
  };

  const handleGotoHome = () => {
    setHomeOpen(false);
  };
 
  const handleCreateRoom = (val) => {
    console.log(val)
    console.log("val")
    socket.emit('createRoom', val, userName);
    setTempFriendName(''); //Updates server list because useffect[tempfriendname]
  };

  const handleInviteUser = val => {
    socket.emit('addUserToRoom', room, val);
  };
 
  const handleAddFriend = friendName => {
    setTempFriendName(friendName);
    socket.emit('addNewFriend', friendName, userName);
  };

  useEffect(() => {
    const fetchRecentMessages = () => {
      socket.emit('recentMessages', userName);
      socket.on('recentMessagesResponse', oneRecentMessages => {
        // Handle the recentMessages data here
        const formattedMessages = oneRecentMessages.map(message => {
          if (message.message === '') {
            message.message = 'Image';
          }
          const messageTimestamp = new Date(message.timestamp);
          const currentTimestamp = new Date();

          const timeDifference = currentTimestamp - messageTimestamp;
          const minutesDifference = Math.floor(timeDifference / (1000 * 60));
          const hoursDifference = Math.floor(minutesDifference / 60);

          if (hoursDifference < 24) {
            if (hoursDifference === 0) {
              message.formattedTimestamp = `${minutesDifference} minutes ago`;
            } else {
              // Within the last 24 hours, display hours and minutes
              message.formattedTimestamp = `${hoursDifference} hours ago`;
            }
          } else if (hoursDifference >= 24 && hoursDifference < 48) {
            // Yesterday, display "yesterday"
            message.formattedTimestamp = 'Yesterday';
          } else {
            // Older than yesterday, display the date
            message.formattedTimestamp = `${messageTimestamp.getDate()}-${
              messageTimestamp.getMonth() + 1
            }-${messageTimestamp.getFullYear()}`;
          }
          return message;
        });

        setOneRecentMessages(formattedMessages);
      });
    };

    // Initial fetch
    fetchRecentMessages();

    // Set up interval to fetch recent messages every minute
    const intervalId = setInterval(fetchRecentMessages, 60 * 1000);

    // Clear interval on component unmount
    return () => clearInterval(intervalId);
  }, [userName, messages]); //recent messages

  const handleCaptureScreenshot = () => {
    setScreenshot(''); //ss tänne
  };

  const handleUpdateScreenshot = newScreenshot => {
    setScreenshot(newScreenshot);
  };

  const kickPerson = user => {
    //console.log(user);
    socket.emit('onRemovePeopleFromServer', room, user, userName);
  };

  
  const OpenMultiPurposeForm = (val) => {
    setMultiPurposeFormOpen(true);
    setMultiPurposeFormContent(val);
  };


  const handleSendPhotoEditorMessage = newScreenshot => {
    //tää ois niin ku editorista eli aina täältä luurilla?
    setScreenshot(newScreenshot);
    if (newScreenshot) {
      const messageObject = {
        id: socket.id,
        message: '',
        userName: userName,
        timestamp: new Date(),
        img: newScreenshot,
      };
      socket.emit('sendMessage', {text: messageObject, userName, room});
      setScreenshot('');
    }
  };

  handleBackButton = () => {
    setMultiPurposeFormOpen(prev => !prev)
    setChatOpen(false);
  }

  return (
    <>
      {chatOpen ? (
        <View style={styles.chat}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackButton}>
            <FontAwesomeIcon icon={faChevronLeft} />
          </TouchableOpacity>
          <MessageForm 
           id={socket.id}
           onSendMessage={(message) => handleSendMessage(message, screenshot)}
           screenshot={screenshot} 
       /*     onScreenshotButtonClick={handleMessageBarScreenshot} Tää ois sit se pieni pyöreä nappi, voi olla tosi kätevä pika reply tms*/
          />
        </View>
      ) : MultiPurposeFormOpen ? (
        <MultiPurposeForm contentValue={MultiPurposeFormOpenContent} backButton={handleBackButton} createButton={handleCreateRoom}/>
      ) : (
        <View style={styles.serverIconContainer}>
          {availableRooms.map((availableRoom, index) => {
            return (
              <TouchableOpacity key={index} style={styles.iconTextContainer} onPress={() => handleRoomChange(availableRoom,availableRoomsNames[index])}>
                <FontAwesomeIcon
                  style={styles.serverIcon}
                  icon={faSquare}
                  size={48}
                  color="black"
                />
                <Text style={styles.iconText}>{Object.keys(newRoomNames).find(
                  key => key === availableRoomsNames[index] && newRoomNames[key] === null
                )
                ? availableRoomsNames[index] 
                : newRoomNames[availableRoomsNames[index]]}</Text>
                <View>
                  <Text style={styles.textSmall}>Dead quiet / nickname?</Text>
                  <Text style={[styles.textSmall, {marginLeft: 10}]}>Nothing new == time sinne loppuun?</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          <Button title='test' onPress={() => handleSendName("test")}></Button>
          <Text>id: {socket.id}</Text>
          <Text>username: {userName}</Text>
          <View style={styles.AddNewServerContainer}>
            <TouchableOpacity onPress={() => OpenMultiPurposeForm(3)}>
              <FontAwesomeIcon icon={faCircle} size={64} color='cyan' />
              <Text style={styles.addServer}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
    serverIconContainer: {
    display: "flex",
    width: "100%",
    flex: 1,
    top: 55
  },
  serverIcon: {
    marginLeft: 5
  },  
  chat: {
    flex: 1,
    backgroundColor: "rgba(40,40,40,1)",
    width: "100%"
  },  
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  iconTextContainer: {
    flexDirection: 'row', // Align children inline
    alignItems: 'center', // Center children vertically
    borderBottomWidth: 0.5,
    borderColor: '#808080', // Hexadecimal color value for grey
  },
  iconText: {
    position: 'absolute',
    color: 'white',
    fontSize: 12, // Adjust as needed
    fontWeight: 'bold',
    top: '47%',
    left: '6%',

    transform: [{ translateX: -6 }, { translateY: -6 }], // Adjust the translation values as needed to center the text
  },
  textLarge: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  textSmall: {
    fontSize: 14,
    color: 'grey',
    alignSelf: 'center',
  },
  newServerText: {
    flexDirection: 'row',
    justifyContent: 'space-between',

    alignItems: "center",
    position: 'absolute',
    bottom: 0, // If you want it at the bottom edge of the BottomContainer
  },
  newServerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 15,
    width: '100%',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#808080', // Hexadecimal color value for grey
  },   
  AddNewServerContainer: {
    position: 'absolute', // Use absolute positioning
    left: 0, // Align to the left edge of the screen
    right: 0, // Align to the right edge of the screen
    bottom: 140, // Align to the bottom edge of the screen
    alignItems: 'center', 
  },
  addServer: {
    position: 'absolute',
    fontSize: 32,
    color: "black",
    fontWeight: 'bold',
    top: '15%',
    left: '6%',
  },
  backButton: {
    left: 0,
    top: 8,
    padding: 10, // Add padding to increase the touchable area
    alignItems: "flex-start",
    width: '10%', // Ensures the header takes full width
    backgroundColor: "black"
},
});
export default Chats;
