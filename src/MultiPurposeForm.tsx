// @ts-nocheck
import {
  faTimesCircle,
  height,
  width,
} from '@fortawesome/free-solid-svg-icons/faTimesCircle';
import {faUndo} from '@fortawesome/free-solid-svg-icons/faUndo';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import React, {useEffect, useMemo, useState, useContext} from 'react';
import FastImage from 'react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Image,
  Alert,
} from 'react-native';
import {FlatList} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import UserIcon from './UserIcon';
import styles from './styles/MultipurposeWindowStyles';
import { AppContext } from '../AppContext';
import { themeColors } from './styles/ThemeColorSelector';


const MultiPurposeForm = ({
  contentValue,
  addFriendButton,
  inviteUserButton,
  backToChatView,
  createNewServer,
  addFriendInputChange,
  searchForUsernameData,
  changeUserAccessInServer,
  handleKickUser,
  userName,
  handleServerDelete,
  usersInServer,
  getRandomUserNames,
  suggestionNames,
  getFriendlist,
  friendlist,
  unfilteredServerNames,
  closeAndOpenCamera,
  currentServerId,
  setNewServerImageFromGallery,
  currentServerName
}) => {
  const [newServerName, setNewServerName] = useState('');
  const [newFriendName, setNewFriendName] = useState('');
  const [userToInvite, setUserToInvite] = useState('');
  const [addFriendSelector, setAddFriendSelector] = useState(false);
  const [serverManamentSelector, setServerManamentSelector] = useState(false);
  const [members, setMembers] = useState([1, 2, 3, 4]);
  const [moderators, setModerators] = useState([1, 2, 3, 4, 6, 7, 7, 8]);
  const [changePermissions, setChangePermissions] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [currentServerImage, setCurrentServerImage] = useState("");
  const [currentServerColor, setCurrentServerColor] = useState("");
  const [showGalleryOrCameraOption, setShowCameraOrGalleryOption] = useState(false);
  const isModerator = moderators.includes(userName);
  const { theme } = useContext(AppContext);
  
  const iconColorStyle = themeColors[theme]?.textColor; 
  const containerStyle = [{backgroundColor: themeColors[theme]?.backgroundColor}, styles.container]; 
  const separatorStyle = [{backgroundColor: themeColors[theme]?.borderColor}, styles.separator];
  const titleStyle = [{color: themeColors[theme]?.textColor}, styles.title];
  const suggestionHeaderStyle = [{color: themeColors[theme]?.headerColor}, styles.suggestionHeader];
  const singleSuggestionTextStyle = [{color: themeColors[theme]?.textColor}, styles.singleSuggestionText];
  const itemContainerStyle = [{backgroundColor: themeColors[theme]?.backgroundColor, borderColor: themeColors[theme]?.borderColor}, styles.itemContainer];

  let content;

  useEffect(() => {
    const getServerImageOrColor = async () => {
      if (contentValue === 1) {
        if(currentServerImage !== false && !currentServerImage) {
            const storedProfilePicture = await AsyncStorage.getItem(`serverImage/${currentServerId}`);
            if (storedProfilePicture) {
                setCurrentServerImage(storedProfilePicture);
            } else {
                const storedProfileColor = await AsyncStorage.getItem(`serverColor/${currentServerId}`);
                console.log(currentServerId) 
                setCurrentServerColor(storedProfileColor);
            }
            
        }
      }
    }
    
    getServerImageOrColor();

    if (contentValue === 2) {
      getFriendlist();
    }
    if (contentValue === 3) {
      getRandomUserNames();
    }
  }, []);

  /*    useEffect(() => {
    console.log("suggestionNames", suggestionNames)
  }, [suggestionNames]) 
   */
  /*    useEffect(() => {
    console.log("friendlist111", friendlist)
  }, [friendlist])  */

  const handleCreateNewServer = () => {
    console.log('testst');
    if (newServerName.trim() !== '') {
      console.log(123123);
      createNewServer(newServerName);
      backToChatView();
    }
  };

  const translateX = useSharedValue(-250);
  const rotate = useSharedValue(0);
  const translateY = useSharedValue(-25);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(400, {duration: 10000, easing: Easing.inOut(Easing.sin)}),
      -1,
      false,
    );

    translateY.value = withRepeat(
      withTiming(40, {duration: 3500, easing: Easing.linear}),
      -1,
      true,
    );

    rotate.value = withRepeat(
      withTiming(1440, {duration: 10000, easing: Easing.inOut(Easing.sin)}),
      -1,
      false,
    );
  }, [translateX, rotate, translateY]);

  const animatedTextStyle = useAnimatedStyle(() => ({
    transform: [
      {translateX: translateX.value},
      {translateY: translateY.value},
      {rotate: `${rotate.value}deg`},
    ],
  }));

  const animatedMoveStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

  const animatedRollStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}, {rotate: `${rotate.value}deg`}],
  }));

  const handleAddNewFriend = name => {
    console.log(name);
    if (name.trim() !== '') {
      addFriendButton(name);
      backToChatView();
    }
  };

  const handleUserToInvite = (item) => {
    if (item.trim() !== '') {
      inviteUserButton(item);
      //    backToChatView();
    }
  };

  const deleteServer = () => {
    const mods = Object.values(usersInServer?.moderators?.map(user => Object.values(user)[0]))
    const isMod = mods.includes(userName);
    Alert.alert('', 'Are you sure you want to delete server', [
      {
        text: 'OK',
        onPress: () => {
          
          if (isMod) {
            handleServerDelete();
            backToChatView();
            console.log('delete server'); 
          }
        },
      },
      {text: 'Cancel'},
    ]);
  };

  const changeServerImage = () => {
    setShowCameraOrGalleryOption(false)
    closeAndOpenCamera();
  };

  const changeFriendSelector = val => {
    if (val === 0) {
      setAddFriendSelector(false);
    } else {
      setAddFriendSelector(true);
    }
  };

  const contentSelector = val => {
    if (val === 0) {
      setServerManamentSelector(false);
    } else {
      setServerManamentSelector(true);
    }
  };

  const handleAddFriendInputChange = text => {
    setNewFriendName(text);
    if (text.trim() !== '' && text.length > 3) {
      const bIncludeFriends = true;
      addFriendInputChange(text, bIncludeFriends);
    }
  };

  const handleInviteInputChange = text => {
    setUserToInvite(text);
    if (text.trim() !== '' && text.length > 3) {
      const bIncludeFriends = false;
      addFriendInputChange(text, bIncludeFriends);
    }
  };

  const [filteredData, setFilteredData] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (contentValue === 3 || contentValue === 2) {
      setFilteredData(
        Object.values(searchForUsernameData).filter(name => name !== userName),
      );
    }
  }, [searchForUsernameData]);

  const handleInputChange = text => {
    setInput(text);
    if (text) {
      const filtered = members.filter(name =>
        name.toLowerCase().includes(text.toLowerCase()),
      );
      setFilteredData(filtered);
    } else {
      setFilteredData([]);
    }
  };

  const changePermits = (promote, username) => {
    const value = username ? username : input;
    changeUserAccessInServer(value, promote);
    if (promote) {
      setModerators(currentModerators => {
        const updateModerators = [...currentModerators];
        updateModerators.push(input);
        return updateModerators;
      });
      const index = members.indexOf(input);
      if (index !== -1) {
        const updatedMembers = [...members];
        updatedMembers.splice(index, 1);
        setMembers(updatedMembers);
      }
    }
    if (!promote) {
      const index = moderators.indexOf(value);
      if (index !== -1) {
        const updateModerators = [...moderators];
        updateModerators.splice(index, 1);
        setModerators(updateModerators);
        const updatedMembers = [...members];
        updatedMembers.push(username);
        setMembers(updatedMembers);
      }
    }
  };

  const kickUser = user => {
    if (isModerator) {
      handleKickUser(user);
      const existsInMembers = members.findIndex(user);
      if (existsInMembers !== 1) {
        setMembers(currentMembers => {
          const updatedMembers = [...currentMembers];
          updatedMembers.splice(existsInMembers, 1);
          return updatedMembers;
        });
      }

      const existsInModerators = moderators.findIndex(user);
      if (existsInModerators !== -1) {
        setModerators(currentModerators => {
          const updatedModerators = [...currentModerators];
          updatedModerators.splice(existsInModerators, 1);
          return updatedModerators;
        });
      }
    }
  };

  const handleSelect = (name, selector) => {
    if (selector === 1) {
      setNewFriendName(name);
    }
    if (selector === 2) {
      setUserToInvite(name);
    } else {
      setInput(name);
    }
    setFilteredData([]);
  };

  const [showKickButton, setShowKickButton] = useState(false);
  const [selectedUserIndex, setSelectedUserIndex] = useState(false);

  const changeKickButtonVisibility = index => {
    if (isModerator) {
      setShowKickButton(true);
      setSelectedUserIndex(index);
    }
  };

  const handleGetImageFromGallery = () => {
    setShowCameraOrGalleryOption(false);
    const options = {
      mediaType: 'photo',
      selectionLimit: 1,
    };

    launchImageLibrary(options, async response => {
      try {
        if (response.didCancel) {
          console.log('User cancelled gallery selection');
        } else if (response.errorCode) {
          console.error('Gallery error: ', response.errorMessage);
          Alert.alert('Error', response.errorMessage);
        } else {
          const selectedImage = response.assets;
            if (selectedImage[0].fileName.endsWith('.png') || selectedImage[0].fileName.endsWith('.jpeg') || selectedImage[0].fileName.endsWith('.jpg')) {
              setNewServerImageFromGallery(selectedImage[0]);
            } else {
              console.log('Unsupported media type: ', selectedImage.type);
            }
        }
      } catch (error) {
        console.error('Error processing images: ', error);
      }
    });
  };

  useEffect(() => {
    if (usersInServer) {
      setModerators(
        Object.values(
          usersInServer?.moderators?.map(user => Object.values(user)[0]),
        ),
      );
      setMembers(
        Object.values(
          usersInServer?.members?.map(user => Object.values(user)[0]),
        ),
      );
    }
    //    console.log(Object.values(currentUsers?.members.map(user => Object.values(user)[0])))
  }, [usersInServer]);

  //const [filteredFriends, setFilteredFriends] = useState([]);

/*   useEffect(() => {
    console.log(usersInServer)
    console.log("friendlist ", friendlist)
    if(!usersInServer) return; 
    const userIds = Object.values(usersInServer)
    .flat()
    .map(user => Object.keys(user)[0])
    const filter = Object.keys(friendlist).filter(friend => !userIds.includes(friend))
    const format = filter.reduce((acc, user) => {
      acc[user] = friendlist[user];
      return acc;
    }, {});
    setFilteredFriends({ ...format }); // Creates a new object reference
  }, [usersInServer]) */

  const friendSuggestions = useMemo(() => {
    if (!usersInServer || !friendlist) return <></>; 
  
    const userIds = Object.values(usersInServer)
      .flat()
      .map(user => {
        const keys = Object.keys(user);
        return keys.length > 0 ? keys[0] : null;  // Avoid potential undefined
      })
      .filter(Boolean); // Remove null values
  
    const filteredFriends = Object.keys(friendlist)
      .filter(friend => !userIds.includes(friend))
      .reduce((acc, user) => {
        acc[user] = friendlist[user];
        return acc;
      }, {});
  
    if (Object.values(filteredFriends).length === 0 || userToInvite.length >= 3) {
      return <></>;
    }
  
    return (
      <>
        <Text style={suggestionHeaderStyle}>Suggestions</Text>
        <FlatList
          data={Object.values(filteredFriends)}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ index, item }) => (
            <View
              style={[
                itemContainerStyle,
                index === 0
                  ? { borderTopEndRadius: 16, borderTopStartRadius: 16 }
                  : {},
                index === Object.values(filteredFriends).length - 1
                  ? { borderBottomEndRadius: 16, borderBottomStartRadius: 16 }
                  : {},
              ]}
            >
              <UserIcon
                username={item}
                isDm={unfilteredServerNames.includes(item)}
              />
              <Text style={singleSuggestionTextStyle}>{item}</Text>
              <TouchableOpacity
                onPress={() => handleUserToInvite(item)}
                style={styles.addFriendContainer}
              >
                <View style={styles.addFriendButton}>
                  <Text style={styles.buttonText}>Invite</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
          style={styles.suggestionsContainer}
          ListFooterComponent={<View style={{ height: 300 }} />}
        />
      </>
    );
  }, [usersInServer, friendlist, userToInvite, userName, unfilteredServerNames]);
  
  

  const [showModerateButtons, setShowModerateButtons] = useState([]);

  const renderModeratorsList = useMemo(() => {
    const {
      members = [
        {'user/id/1': 'Peasant1'},
        {'user/id/2': 'Peasant2'},
        {'user/id/1': 'Peasant1'},
        {'user/id/2': 'Peasant2'},
        {'user/id/1': 'Peasant1'},
        {'user/id/2': 'Peasant2'},
        {'user/id/1': 'Peasant1'},
        {'user/id/2': 'Peasant2'},
        {'user/id/1': 'Peasant1'},
        {'user/id/2': 'Peasant2'},
      ],
    } = usersInServer || {};

    const renderMemberItem = ({item, index}) => {
      const [userId, username] = Object.entries(item)[0];
      return (
        <>
          <TouchableOpacity
            onLongPress={() =>
              setShowModerateButtons(prev => {
                const update = [...prev];
                update.push(index);
                return update;
              })
            }
            style={styles.memberItemContainer}>
            {showModerateButtons.includes(index) && (
              <View style={[styles.moderateButtonContainer, {backgroundColor: "rgba(255,132,128,1)", borderRadius: 8, width: 100, borderColor: "transparent", elevation: 5}]}>
                <TouchableOpacity
                  style={styles.moderateButton}
                  onPress={() => changePermits(true, username)}>
                  <View style={styles.moderateButton}>
                    <Text style={styles.moderateButtonText}>Promote</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
            {!showModerateButtons.includes(index) && (
              <View style={styles.userTextContainer}>
                <UserIcon 
                  username={Object.values(item)[0]}
                  isDm={unfilteredServerNames.includes(username)}
                />
                <Text style={styles.userText}>{username}</Text>
              </View>
            )}
            {showModerateButtons.includes(index) && (
              <TouchableOpacity style={[styles.moderateButtonContainer,  {backgroundColor: "rgba(255,132,128,1)", borderRadius: 8, borderColor: "transparent", elevation: 5, color: "black"}]}>
                <View
                  style={styles.moderateButton}
                  onPress={() => kickUser(username)}>
                  <View style={styles.moderateButton}>
                    <Text style={styles.moderateButtonText}>kick</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            {showModerateButtons.includes(index) && (
              <TouchableOpacity
                style={[styles.moderateButtonContainer, {backgroundColor: "transparent", borderRadius: 8, borderColor: "transparent", elevation: 0, color: "black"}]}
                onPress={() =>
                  setShowModerateButtons(prev => {
                    const update = [...prev];
                    console.log(update)
                    console.log(index)
                    const indexToDelete = update.findIndex((item) => item === index);
                    if (indexToDelete !== -1) {
                      update.splice(indexToDelete, 1); 
                    }
                    return update;
                  })
                }>
                <View style={styles.moderateButton}>
                  <Text style={[styles.moderateButtonText, {color: "black"}]}>Cancel</Text>
                </View>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
          <View style={styles.divider} />
        </>
      );
    };

    const combinedData = members.length > 0 ? [{title: 'Commoners', data: members}] : [];

    return (
      <>
        {members.length > 0 ? (
          <>
            <Text style={titleStyle}>Moderate users</Text>
            <View style={[styles.divider, {width: '50%'}]} />
            <View style={{width: '100%', height: '60%'}}>
              <FlatList
                data={combinedData}
                keyExtractor={item => item.title}
                renderItem={({item}) => (
                  <>
                    <Text style={styles.headerText}>
                      {item.title} - {item.data.length}
                    </Text>
                    <FlatList
                      data={item.data}
                      keyExtractor={(item, index) => `item-${index}`}
                      renderItem={renderMemberItem}
                      style={styles.usersInServerStyle}
                    />
                  </>
                )}
                style={styles.usersInServerStyle}
              />
            </View>
            <View style={[styles.divider, {width: '50%'}]} />
            <TouchableOpacity
              style={[styles.managementButton, {backgroundColor: "rgba(255,132,128,1)", elevation: 5}]}
              onPress={() => deleteServer()}>
              <Text style={styles.deleteButtonText}>Delete server</Text>
            </TouchableOpacity>
            <View style={styles.spacer} />
          </>
        ) : (
          <>
            <View
              style={[
                styles.messageTextContainer,
                {
                  height: '80%',
                  alignItems: 'center',
                  alignContent: 'center',
                },
              ]}>
              <View>
                <View style={styles.emptyContainer}>
                  <Animated.View style={[styles.move, animatedMoveStyle]}>
                    <Animated.Text style={[{width: 10}, animatedRollStyle]}>
                      #
                    </Animated.Text>
                  </Animated.View>
                  <Text style={{color: "black", textAlign: "center"}}> Nobody hereee, anyone hereee?</Text>
                </View>
                <TouchableOpacity
                  style={[styles.managementButton, {backgroundColor: "rgba(255,132,128,1)", elevation: 5}]}
                  onPress={() => deleteServer()}>
                  <Text style={styles.deleteButtonText}>Delete server</Text>
                </TouchableOpacity>
                <View style={{height: 70}} />
              </View>
            </View>
          </>
        )}
      </>
    );
  }, [usersInServer, showModerateButtons]);

  switch (contentValue) {
    case 1:
      content = (
        <View style={[containerStyle]}>
       {/*
         {Array.from({ length: 150 }).map((_, index) => {
            const itemsPerRow = 10; 
            const row = Math.floor(index / itemsPerRow);
            const col = index % itemsPerRow;
            const offset = row * 70;

            return (
              <>
              <Text
                key={index}
                style={{
                  color: "rgba(0,0,0,0.1)",
                  position: "absolute",
                  zIndex: 0,
                  top: 10 + row * 50,
                  left: -200 + col * 60 + offset,
                  transform: [{ rotate: "45deg" }],
                }}
              >
                {currentServerName}
              </Text>
              </>
            );
          })}
       */}   
          <View style={{width: '95%', flex: 1, height: "100%"}}>
            <View style={{width: '100%', flex: 1, justifyContent: 'center', alignItems: 'center'}}>
              <View style={{width: '100%',  height: 560, borderRadius: 10, backgroundColor: "rgba(232,115,119,1)", top: 40}}>
              <View style={{width: '95%', flex: 1, alignSelf: "center", justifyContent: "center"}}>
                <View
                  style={{
                    backgroundColor: 'rgba(232,115,119,1)',
                    height: 100,
                    borderRadius: 10,
                    elevation: 5,
                    bottom: 10,
                  }}>
                  <Text
                    style={{
                      fontSize: 24,
                      top: 10,
                      fontWeight: 'bold',
                      textAlign: 'center',
                      color: 'black',
                    }}>
                    Tap to change server image
                  </Text>
                </View>

                <View
                  style={{
                    height: 410,
                    top: 10,
                    alignItems: 'center',
                    backgroundColor: 'rgba(232,115,119,1)',
                    borderRadius: 8,
                    elevation: 5,
                  }}>
                  <TouchableOpacity onPress={() => setShowCameraOrGalleryOption(true)}
                    style={
                      currentServerImage
                        ? {
                            top: 20,
                            height: 200 * 1.6,
                            width: 200 * 1.6,
                            borderRadius: 12,
                          }
                        : {
                            backgroundColor: currentServerColor,
                            top: 20,
                            height: 200 * 1.6,
                            width: 200 * 1.6,
                            borderRadius: 12,
                            borderWidth: 1,
                            borderColor: 'transparent',
                            bottom: 50,
                          }
                    }>
                    {currentServerImage && (
                      <FastImage
                        source={{
                          uri: currentServerImage,
                          priority: FastImage.priority.high,
                        }}
                        style={{
                          width: '100%',
                          height: '100%',
                          resizeMode: 'cover',
                          borderWidth: 1,
                          borderRadius: 12,
                          borderColor: 'black',
                        }}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    )}
                  </TouchableOpacity>
                  {showGalleryOrCameraOption && (
                  <View
                    style={[
                      styles.postsShortContainer,
                      {
                        height: 200 * 1.61,
                        width: 200 * 1.61,
                        elevation: 0,
                        backgroundColor: 'rgba(254,128,132,0.7)',
                        position: 'absolute',
                        zIndex: 10,
                        marginTop: 20,
                        borderRadius: 10
                      },
                    ]}>
                    <View style={{flex: 1}}>
                      <View style={{flexDirection: 'row', flex: 4}}>
                        <TouchableOpacity
                          onPress={changeServerImage}
                          style={[
                            {
                              borderRightWidth: 1,
                              flex: 1,
                              borderColor: 'black',
                              justifyContent: 'center',
                              alignItems: 'center',
                              margin: 2,
                            },
                          ]}>
                          <Text>Camera</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={handleGetImageFromGallery}
                          style={{
                            flex: 1,
                            borderColor: 'black',
                            justifyContent: 'center',
                            alignItems: 'center',
                            margin: 2,
                          }}>
                          <Text>Gallery</Text>
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        onPress={() => setShowCameraOrGalleryOption(false)}
                        style={[
                          {
                            flex: 1,
                            borderColor: 'black',
                            justifyContent: 'center',
                            alignItems: 'center',
                            margin: 2,
                            flex: 1,
                            borderTopWidth: 1,
                          },
                        ]}>
                        <Text>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  )}
                </View>
            </View>
            </View>
            </View>
          </View>
          <View style={styles.spacer} />
        </View>
      );
      break;
    case 2:
      content = (
        <KeyboardAvoidingView style={containerStyle}>
          <Text style={titleStyle}>Invite to server</Text>
          <View style={separatorStyle} />
          <View
            style={[
              styles.currentUsernameContainer,
              {width: '100%', alignItems: 'center'},
            ]}>
            <View style={{width: '100%', alignItems: 'center'}}>
              <TextInput
                value={userToInvite}
                onChangeText={text => handleInviteInputChange(text)}
                style={styles.input}
                placeholder="Enter username"
                placeholderTextColor="gray"
              />
            </View>

            <>
              {friendSuggestions}
            </>

            {filteredData.length > 0 && userToInvite.length > 3 && (
              <FlatList
                data={filteredData}
                keyExtractor={(_,index) => index}
                renderItem={({item}) => (
                  <View style={itemContainerStyle}>
                    {/*                   <FontAwesomeIcon
                    icon={faSquare}
                    size={48}
                    color="black"
                  /> */}
                    <UserIcon
                      username={item}
                      isDm={unfilteredServerNames.includes(item)}
                    />
                    <Text style={singleSuggestionTextStyle}>{item}</Text>
                    <TouchableOpacity
                      style={styles.addFriendContainer}
                      onPress={() => handleAddNewFriend(item)}>
                      <View style={styles.addFriendButton}>
                        <Text style={styles.addFriendButton}>Add</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
                style={styles.suggestionsContainer}
                ListFooterComponent={
                  <>
                    <View style={{height: 300}} />
                  </>
                }
              />
            )}
          </View>
          {/*   <TouchableOpacity
            style={[
              styles.button,
              isFocused ? {bottom: '55%'} : {bottom: '18%'},
            ]}
            onPress={handleUserToInvite}>
            <Text style={styles.buttonText}>Invite</Text>
          </TouchableOpacity> */}
        </KeyboardAvoidingView>
      );
      break;
    case 3:
      content = (
        <View style={containerStyle}>
          <View style={styles.TextContainer}>
            <TouchableOpacity onPress={() => changeFriendSelector(0)}>
              <Text
                style={[
                  titleStyle,
                  addFriendSelector ? {color: 'grey'} : {},
                ]}>
                Create server
              </Text>
              {addFriendSelector ? (
                ''
              ) : (
                <View
                  style={[
                    separatorStyle,
                    addFriendSelector ? {} : {width: '65%'},
                  ]}
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => changeFriendSelector(1)}>
              <Text
                style={[
                  titleStyle,
                  addFriendSelector ? {} : {color: 'grey'},
                ]}>
                Add friend
              </Text>
              {addFriendSelector ? (
                <View
                  style={[
                    separatorStyle,
                    addFriendSelector ? {width: '50%'} : {},
                  ]}
                />
              ) : (
                ''
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.currentUsernameContainer}>
            <Text style={styles.currentUsernameText}></Text>
            {!addFriendSelector ? (
              <View style={{width: '100%', alignItems: 'center'}}>
                <TextInput
                  value={newServerName}
                  onChangeText={text => setNewServerName(text)}
                  style={styles.input}
                  placeholder="Enter server name"
                  placeholderTextColor="gray"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
              </View>
            ) : (
              <View style={{width: '100%', alignItems: 'center'}}>
                <TextInput
                  value={newFriendName}
                  onChangeText={text => handleAddFriendInputChange(text)}
                  style={[styles.input, {width: '80%', textAlign: 'center'}]}
                  placeholder="Enter friend name"
                  placeholderTextColor="gray"
                />
                {/*this is add friend */}
                {Object.values(suggestionNames).length > 0 &&
                  newFriendName.length < 3 && (
                    <>
                      <Text style={suggestionHeaderStyle}>Suggestions</Text>
                      <FlatList
                        data={Object.values(suggestionNames)}
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={({index, item}) => (
                          <View
                            style={[
                              itemContainerStyle,
                              index === 0
                                ? {
                                    borderTopEndRadius: 16,
                                    borderTopStartRadius: 16,
                                  }
                                : {},
                              index ===
                              Object.values(suggestionNames).length - 1
                                ? {
                                    borderBottomEndRadius: 16,
                                    borderBottomStartRadius: 16,
                                  }
                                : {},
                            ]}>
                            <UserIcon
                              username={item}
                              isDm={unfilteredServerNames.includes(item)}
                            />
                            {/*                            <FontAwesomeIcon
                              icon={faSquare}
                              size={48}
                              color="black"
                            />  */}
                            <Text style={singleSuggestionTextStyle}>
                              {item}
                            </Text>
                            <TouchableOpacity
                              style={styles.addFriendContainer}
                              onPress={() => handleAddNewFriend(item)}>
                              <View style={styles.addFriendButton}>
                                <Text style={styles.addFriendButton}>Add</Text> 
                              </View>
                            </TouchableOpacity>
                          </View>
                        )} 
                        style={styles.suggestionsContainer}
                        ListFooterComponent={
                          <>
                            <View style={{height: 300}} />
                          </>
                        }
                      />
                    </>
                  )}

                {filteredData.length > 0 && newFriendName.length > 3 && (
                  <FlatList
                    data={filteredData}
                    keyExtractor={item => item}
                    renderItem={({item}) => (
                      <View style={itemContainerStyle}>
                        {/*                         <FontAwesomeIcon
                          icon={faSquare}
                          size={48}
                          color="black"
                        /> */}
                        <UserIcon
                          username={item}
                          isDm={unfilteredServerNames.includes(item)}
                        />
                        <Text style={singleSuggestionTextStyle}>{item}</Text>
                        <TouchableOpacity
                          style={styles.addFriendContainer}
                          onPress={() => handleAddNewFriend(item)}>
                          <View style={styles.addFriendButton}>
                            <Text style={styles.addFriendButton}>Add</Text>
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}
                    style={styles.suggestionsContainer}
                  />
                )}
              </View>
            )}
          </View>
          {!addFriendSelector ? (
            <TouchableOpacity
              style={[
                styles.createNewServerButton,
                isFocused ? {bottom: '55%'} : {bottom: '18%'},
                {width: 250, height: 50, borderRadius: 32},
              ]}
              onPress={handleCreateNewServer}>
              <View style={styles.createNewServerTextContainer}>
                <Text style={[styles.createNewServerText]}>
                  Create new server
                </Text>
              </View>
            </TouchableOpacity>
          ) : null}
        </View>
      );
      break;
    case 4:
      content = (
        <View style={containerStyle}>
          {changePermissions ? (
            <>
              <View style={styles.serverManagementSelectorContainer}>
                <TouchableOpacity onPress={() => contentSelector(0)}>
                  <Text
                    style={[
                      titleStyle,
                      serverManamentSelector ? {color: 'grey'} : {},
                    ]}>
                    Members
                  </Text>
                  {!serverManamentSelector && (
                    <View style={[separatorStyle, {width: '40%'}]} />
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => contentSelector(1)}>
                  <Text
                    style={[
                      titleStyle,
                      !serverManamentSelector ? {color: 'grey'} : {},
                    ]}>
                    Moderators
                  </Text>
                  {serverManamentSelector && (
                    <View style={[separatorStyle, {width: '50%'}]} />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.scrollableContainer}>
                <View style={styles.searchForUsers}>
                  {serverManamentSelector && (
                    <View>
                      <TouchableOpacity style={styles.searchContainer}>
                        <TextInput
                          style={styles.userSearchInput}
                          placeholder="Search for users"
                          value={input}
                          onChangeText={handleInputChange}
                        />
                        <View
                          onPress={() => changePermits(true, null)}
                          style={styles.searchButton}>
                          <Text>Add</Text>
                        </View>
                      </TouchableOpacity>
                      {filteredData.length > 0 && input.length > 2 && (
                        <FlatList
                          data={filteredData}
                          keyExtractor={item => item}
                          renderItem={({item}) => (
                            <TouchableOpacity
                              onPress={() => handleSelect(item, 0)}>
                              <Text style={styles.suggestion}>{item}</Text>
                            </TouchableOpacity>
                          )}
                          style={styles.suggestionsContainer}
                        />
                      )}
                    </View>
                  )}
                </View>
                <View style={styles.userContainer}>
                  {serverManamentSelector
                    ? moderators.map((admin, index) => (
                        <TouchableOpacity
                          onPress={() =>
                            index !== selectedUserIndex &&
                            selectedUserIndex !== null &&
                            (setSelectedUserIndex(null),
                            setShowKickButton(false))
                          }
                          onLongPress={() => changeKickButtonVisibility(index)}
                          key={index}
                          style={styles.singleItemContainer}>
                          <Text style={styles.singleItemText}>{admin}</Text>
                          {isModerator &&
                            (showKickButton && selectedUserIndex === index ? (
                              <TouchableOpacity
                                onPress={() => kickUser(admin)}
                                style={styles.KickButton}>
                                <FontAwesomeIcon
                                  icon={faTimesCircle}
                                  size={16}
                                  color="black"
                                />
                              </TouchableOpacity>
                            ) : (
                              <TouchableOpacity
                                onPress={() => changePermits(false, admin)}
                                style={styles.KickButton}>
                                <FontAwesomeIcon
                                  icon={faUndo}
                                  size={16}
                                  color="black"
                                />
                              </TouchableOpacity>
                            ))}
                        </TouchableOpacity>
                      ))
                    : members.map((user, index) => (
                        <TouchableOpacity
                          onPress={() =>
                            index !== selectedUserIndex &&
                            selectedUserIndex !== null &&
                            (setSelectedUserIndex(null),
                            setShowKickButton(false))
                          }
                          onLongPress={() => changeKickButtonVisibility(index)}
                          key={index}
                          style={styles.singleItemContainer}>
                          <Text style={styles.singleItemText}>{user}</Text>
                          {showKickButton && selectedUserIndex === index ? (
                            <TouchableOpacity
                              onPress={() => kickUser(user)}
                              style={styles.KickButton}>
                              <FontAwesomeIcon
                                icon={faTimesCircle}
                                size={16}
                                color="black"
                              />
                            </TouchableOpacity>
                          ) : (
                            <View></View>
                          )}
                        </TouchableOpacity>
                      ))}
                </View>
              </View>
            </>
          ) : (
            <>{renderModeratorsList}</>
          )}
        </View>
      );
      break;
    default:
      content = ''; //<Text>Oops something went wrong...</Text> Ei voi olla double renderin takia
  }
  /* 120 tai 400 */
  return <View>{content}</View>;
};

export default MultiPurposeForm;
