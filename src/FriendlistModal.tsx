// @ts-nocheck
import React, { useEffect, useState, useContext} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
} from 'react-native';
import {
  faCamera,
  faChevronLeft,
  faX
} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {faSquare} from '@fortawesome/free-solid-svg-icons';
import { ScrollView } from 'react-native-gesture-handler';
import { AppContext } from '../AppContext';
import { themeColors } from './styles/ThemeColorSelector';

const FriendlistModal = ({closeStickerModal, availableRooms, availableRoomsNames, selectSendRequestToUser, firstImage, secondImage, handleSendReply, invitesList, removeItemFromInviteList, username, servers}) => {
  const [serverNames, setServerNames] = useState([]); 
  const [names, setNames] = useState([]); 
/*   const [invitesList, setInviteList] = useState({  
    "server/id/1a2b3c4d": ["Alice", new Date("2023-10-01T10:00:00")],
    "server/id/5e6f7g8h": ["Bob", new Date("2023-10-02T14:30:00")],
    "server/id/9i0j1k2l": ["Charlie", new Date("2024-10-13T14:20:49")]
  }); */

  const [invitesListUpdated, setInviteListUpdated] = useState({});
    
  const { theme } = useContext(AppContext);
  const conatinerStyle = [{backgroundColor: themeColors[theme]?.backgroundColor}, styles.container];
  const postTextStyle = [{color: themeColors[theme]?.textColor},styles.postText];
  const headerStyle = [{color: themeColors[theme]?.headerColor, borderColor: themeColors[theme]?.borderColor} ,styles.header];
  const textSmallMessageStyle = [{color: themeColors[theme]?.borderColor}, styles.textSmallMessage];
  const checkMarkStyle = themeColors[theme]?.borderColor;
  const iconTextContainerStyle = [{borderColor: themeColors[theme]?.borderColor}, styles.iconTextContainer]
  const createNewPostContainerStyle = [{borderColor: themeColors[theme]?.borderColor}, styles.createNewPostContainer]
  const fadedStyle = themeColors[theme]?.fadedColor;


  const dismisInvite = (id) => {
    removeItemFromInviteList(id);
    setInviteListUpdated(prev => {
      const updatedList = { ...prev };
      delete updatedList[id];
      return updatedList; 
  });
  }

  /* tää voi olla turha sittenkin */
   useEffect(() => {
    const timenow = new Date();
    setInviteListUpdated(() => {
      const updatedInvites = { ...invitesList };
     //console.log(updatedInvites)
      Object.keys(updatedInvites).forEach((item) => {
        const inviteDate = updatedInvites[item][1];
        const timeDifference = timenow - inviteDate;
        if (timeDifference > 300000) { // 5 minutes 
          delete updatedInvites[item]; 
        }
      });
      return updatedInvites; 
    });
  }, []); 

  useEffect(() => {
    const servernames = [];
    const names = [];
    servers?.forEach(element => {
      const key = Object.keys(element)[0];
      if(key.startsWith("DM")) {
        servernames.push(Object.values(element)[0])
        names.push(availableRoomsNames[availableRooms.indexOf(Object.values(element)[0])]);
      }
    });
    setServerNames(servernames);
    setNames(names);
    setInviteListUpdated(() => {return invitesList});
  }, [servers])

  const handleSelect = (serverName) => {
    closeStickerModal();
    selectSendRequestToUser(serverName);
  }

  const selectSendReplyUser = (serverName) => {
    console.log(serverName);
    closeStickerModal();
    setInviteListUpdated(() => {
      const updatedInvites = { ...invitesList };
      delete updatedInvites[serverName]; 
      return updatedInvites; 
    });
    removeItemFromInviteList(serverName);
    setTimeout(() => {
      handleSendReply(serverName);
    }, 50)
  }

  const title = (
    secondImage ? 
    <Text style={styles.header}>Choose friend for group photo</Text>
      : 
    <Text style={styles.header}>Friend wants you for group photo</Text>
  );

  const self_button = (
    secondImage ? 
    <TouchableOpacity
      style={styles.selfContainer}
      onPress={() => { handleSelect(null) }}>
        <View style={styles.actionIconContainer}>
          <FontAwesomeIcon
            style={styles.squareIcon}
            icon={faSquare}
            size={48}
            color="black"
          />
          <FontAwesomeIcon
            style={styles.squareIcon}
            icon={faCamera}
            size={18}
            color="white"
          />
          </View>
      <Text style={[styles.self, {left: 65, color: "black"}]}>self</Text>
    </TouchableOpacity> 
    :
    Object.keys(invitesList).length === 0 ?
    <View style={styles.selfContainer}>
      <Text style={[styles.self, {textAlign: "center"}]}>Nothing here yet...</Text>
    </View>
    : null
  );

  const list = (
    <ScrollView style={styles.scrollview} showsVerticalScrollIndicator={false}>
      <View style={styles.list}>
        {serverNames.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.singleFriendContainer}
            onPress={() => {
              handleSelect(serverNames[index]);
            }}>
            <>
              <FontAwesomeIcon
                style={styles.singleFriendIcon}
                icon={faSquare}
                size={48}
                color="black"
              />
              <Text style={styles.singleFriend}>
                {names[index].startsWith("DM/") 
                  ? (() => {
                      const parts = names[index].split("/");
                      const fname = parts[1];
                      const sname = parts[2];
                      const name = username === fname ? sname : fname;
                      return name?.length < 10 ? name : name?.slice(0, 25);
                    })()
                  : names[index]?.length < 10
                  ? names[index]
                  : names[index]?.slice(0, 25)
                }
              </Text>
            </>
          </TouchableOpacity>
        ))}
        <View style={{height: 250}} />
      </View>
    </ScrollView>
  );

  const recievedList = (
    <ScrollView style={styles.scrollview} showsVerticalScrollIndicator={false}>
      <View style={styles.list}>
        {Object.keys(invitesListUpdated).map((item, index) => (
          <View key={item}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
                justifyContent: 'space-between',
                marginTop: 5,
                marginBottom: 5,
                height: 50,
                borderBottomWidth: 1,
              }}>
                
              <TouchableOpacity onPress={() => selectSendReplyUser(item)} style={{ flexDirection: 'row', alignItems: 'flex-start', height: "100%", flex: 1}}>
                <FontAwesomeIcon
                  style={{
                    position: "absolute",
                    bottom: 4,
                    left: 0
                  }}
                  icon={faSquare}
                  size={48}
                  color="black"
                />
                <Text style={[styles.singleFriend, {paddingLeft: 5,}]}>
                  {invitesListUpdated[item][0].length < 10
                    ? invitesListUpdated[item][0]
                    : `${invitesListUpdated[item][0]?.slice(0, 25)}...`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => dismisInvite(item)}
                style={{
                  width: 70,
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '100%',
                }}>
                <FontAwesomeIcon icon={faX} size={18} color="black" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <View style={{height: 250}} />
      </View>
    </ScrollView>
  );

  return (
    <>
      <View
        style={{
          zIndex: 1,
          position: 'absolute',
          flex: 1,
          width: '100%',
          height: '100%',
          display: 'flex',
        }}></View>
      <View
        style={{
          backgroundColor: 'rgba(258, 128, 132,1)',
          width: '100.2%',
          height: 50,
          borderWidth: 0.7,
          borderBottomColor: 'black',
        }}>
{/*         <TouchableOpacity
          style={styles.closeButtonContainer}
          onPress={() => console.log('asdasdasd')}>
          <View style={styles.closeButtonIcon}>
            <FontAwesomeIcon icon={faChevronLeft} size={16} color="black" />
          </View>
        </TouchableOpacity> */}
      </View>
      <View style={conatinerStyle}>
        <View style={styles.spacer}></View>
        {title}
        {self_button}
        {secondImage ? list : recievedList}
      </View>
    </>
  );
};

/*  backgroundColor: 'rgba(20,20,20,0.7)',
    backgroundColor: "rgba(258, 128, 132,1)",
    backgroundColor: 'rgba(233,253,128,1)',
*/

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: "100%",
    width: "100%",
    position: 'absolute',
    zIndex: 7,
    top: 50,
/*     backgroundColor: 'rgba(20,20,20,0.7)',
    backgroundColor: "rgba(258, 128, 132,1)", */
  },
  header: {
    position: "absolute",
    top: 45,
    alignSelf: "center",
    borderBottomWidth: 0.7,
    color: 'black', 
    fontSize: 18,
    fontWeight: 'bold',
  }, 
  actionIconContainer: {
    position: 'absolute',
    top: 5,
    left: 10,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareIcon: {
    position: 'absolute',
  },
  closeButtonContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 100,
    width: "15%",
    backgroundColor: "yellow",
    height: 100,
  },
  closeButtonIcon: {
    justifyContent: "center",
    
    left: 10,
    width: "20%",
    height: "100%",
  },
  spacer: {
    height: "10%",
  },
  serverIcon: {
    marginLeft: 5,
  },
  scrollview: {
    width: "100%",
    top: 0,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  singleFriendContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%', 
    marginTop: 5,
    marginBottom: 5,
    height: 50, 
    borderBottomWidth: 1,
  },
  singleFriend: {
    width: '90%',
    height: '100%',
    top: 10,
    left: 45,
    color: "black"
  },
  singleFriendIcon: {
    position: "absolute",
    bottom: 4,
    left: 10
  },
  selfContainer: {
    alignItems: 'center', 
    justifyContent: 'center', 
    width: '100%',
    height: 60,
    borderBottomWidth: 1,
  },
  self: {
    width: '100%',
    height: '100%',
    textAlignVertical: 'center', 
    textAlign: "left"
  },
});

export default FriendlistModal;
