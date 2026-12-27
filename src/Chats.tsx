// @ts-nocheck
import React, {useEffect, useState, useRef, useMemo, useContext} from 'react';
import {
  DeviceEventEmitter,
  NativeModules,
  FlatList,
  View,
  Text,
  Image as rnImage,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Animated as Animate,
  ScrollView,
  TextInput,
} from 'react-native';
import { Buffer } from 'buffer';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import uuid from 'react-native-uuid';
import {
  faSearch,
  faCircle,
  faX,
  faEllipsisV,
} from '@fortawesome/free-solid-svg-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  runOnJS,
  interpolateColor,
} from 'react-native-reanimated';
import MultiPurposeForm from './MultiPurposeForm';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MessageForm from './MessageForm';
import {getSocket} from '../socket';
import MessageList from './MessageList';
import Video from 'react-native-video';
import RNFS from 'react-native-fs';
import FastImage from 'react-native-fast-image';
import {AppContext} from '../AppContext';
import UserIcon from './UserIcon';
import styles from './styles/ChatsStyles';
import {themeColors} from './styles/ThemeColorSelector';
import SinglePost from './SinglePost';
import { address } from '../App';
import ImagePicker from 'react-native-image-crop-picker';
import { ReactNativeZoomableView } from '@openspacelabs/react-native-zoomable-view';

//let socket = ""; //Emulation needs this socket io("http://10.0.2.2:3001");

//eli pitäs saaha message form + list pitäs olla auki yhtä aikaa kun image animaatio. Muuten on vähä tökerö

//->jos ei oo aukastu kertaakaan aukase suoraan on click chät?

const Chats = ({
  socket,
  userName,
  messages,
  servers,
  onMessagesChange,
  OnRoomChange,
  onHideNavigation,
  chatOpen,
  handleOpenChat,
  MultiPurposeFormOpen,
  handleOpenMultiPurposeForm,
  handleCloseMultiPurposeForm,
  handleOpenSubMenu,
  onModuleOpen,
  onOnCamera,
  handleStateImage,
  onCreateNewServer,
  chatActionMenu,
  isChatActionMenuOpenProp,
  serverRecentMessage,
  serverRecentMessageTimestamp,
  MultiPurposeFormOpenContent,
  changeMultiPurposeFormOpenContent,
  inviteUser,
  onAddFriend,
  usersInServer,
  searchForUsername,
  getRandomUserNames,
  searchForUsernameResponse,
  suggestionNames,
  handleChangeUserAccessInServer,
  onKickUser,
  onServerDelete,
  giveFeedbackToUser,
  getFriendlist,
  friendlist,
  getUserIdToken,
  handleCloseMultiPurposeFormAndOpenCamera,
  onInputFocusDisableDrawerSlide,
  onInputHideEnableDrawerSlide,
  currentServerId,
  currentServerName,
  handleUpdateLocalMessageOnEdit,
  handleUpdateLocalMessageOnReply,
  handleUpdateSelfMessageOnPostReply,
  showActionTextContainerInMessageForm,
  changeShowActionTextContainer,
  showChatSearch,
  onQuitPressedFromSearch,
  isSubMenuVisible,
  updateLocalReactions,
  post,
  reactedPosts,
  handleDislikeButtonPressed,
  handleLikeButtonPressed,
  handleUpdateErrorImages,
  handleUpdateSeenPosts,
  errorImages,
  seenPosts,
  showUserDetailMenu,
  changeUserDetailMenuVisibility,
  onMessageReaction,
  changeCurrentlySelectedMessage,
  selectedMessage,
  showSingleMessageActionMenu,
  onChangeSingleMessageActionMenuVisibility,
  showMoreEmojies,
  onAddToExistingMessageReaction,
  onMessageSendFailed,
  handleDeletePost,
  bUpdateRenderOnServerImageChangeOrRefUpdate,
  changeBchatImageOpen,
  onUpdateRenderOnChangeServerImage,
  currentImage,
  handleChangeCurrentImage,
  unreadMessageCounts,
  onChatOpenOrClosePlayAnimation,
  onAfterCloseAnimation,
  toggleOnImageSubMenu,
  isImageSubMenuVisible,
}) => {
  const {theme, setTheme} = useContext(AppContext);
  const [screenshot, setScreenshot] = useState('');
  const translateX = useSharedValue(-250);
  const rotate = useSharedValue(0);
  const translateY = useSharedValue(-25);
  const [showLongPressWindowItemId, setShowLongPressWindowItemId] = useState(null);
  const [messsageAction, setMesssageAction] = useState('');
  const textSmallName = [{color: themeColors[theme]?.textColor}, textSmallName];
  const [showActionTextContainer, setShowActionTextContainer] = useState(false);

  const isAnimationRunning = useRef(false);

  const setAnimationRunning = (boolean) => {
    if(isAnimationRunning.current == boolean) return;
    isAnimationRunning.current = boolean;
  }

  /* 
  tarvitaanko tätä edes??? 
  useEffect(() => {
    if(currentImage === null && isAnimationRunning.current === false) {
      changeCurrentImage('');
    }
  }, [currentImage]);
  */

  const changeStateImage = (b) => {
    if(isAnimationRunning.current != b) return;
    handleStateImage(b);
  }

  const changeCurrentImage = (image) => {
    if(image === '') {
      changeBchatImageOpen(false)
      scaleImageOut()
      handleStateImage(false);
      //toggleOnImageSubMenu();
    } else {
      handleChangeCurrentImage(image);
    }
  };

  const passGetUserIdToken = async () => {
    return await getUserIdToken();
  }

  const handleSendMessage = async message => {
    const { success, token } = await getUserIdToken();
    if (!success) return;
    console.log("message ", message)
    if (currentServerId) {
      message._id =  socket.id + "/" + Date.now(),
      message.media = screenshot;
      // Send message to the server
      onMessagesChange(message);
      socket.emit('sendMessage', currentServerId, userName, message, token);
      const updateMessage = message;
      updateMessage.user = userName;

      const handleSendMessageResponse = (result) => {
        if(!result.success) {
          onMessageSendFailed(message);
        }
      }

      socket.on('sendMessageResponse', handleSendMessageResponse);

      setScreenshot('');
    } else {
      console.log('send failed, unable to find serverid', currentServerId);
    }
  };

  const handleEditMessage = async message => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    socket.off('editMessageResponse', handleResponse); 
    socket.emit('editMessage', userName, message, token, currentServerId, false,);

    const handleResponse = (result) => {
      if (result.success) {
        setShowLongPressWindowItemId(null);
        updateLocalMessageOnEdit(result);
      }
      socket.off('editMessageResponse', handleResponse); 
    }
    socket.on('editMessageResponse', handleResponse);
  };

  const handleReplyMessage = async message => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    socket.off('replyToMessageResponse'); 
  
    socket.emit(
      'replyToMessage',
      userName,
      message,
      token,
      currentServerId,
    );
  
    const handleResponse = result => {
      if (result.success) {
        handleUpdateLocalMessageOnReply(result);
        setShowLongPressWindowItemId(null);
        setMesssageAction({
          "action": "exit", 
          "message": ""
        });
      }
      socket.off('replyToMessageResponse', handleResponse); 
    };
  
    socket.on('replyToMessageResponse', handleResponse);
  };

  const handlePostReplyMessage = async (message) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    socket.off('postReplyResponse'); 

    message._id =  socket.id + "/" + Date.now(),
    message.user = userName;

    socket.emit(
      'postReply',
      userName,
      message,
      token,
      currentServerId,
    );
  
    const handleResponse = result => {
      if (result.success) {
        handleUpdateSelfMessageOnPostReply(result);
        setShowLongPressWindowItemId(null);
        setMesssageAction({
          "action": "exit", 
          "message": ""
        });
      }
      socket.off('postReplyResponse', handleResponse); 
    };
  
    socket.on('postReplyResponse', handleResponse);
  }

  const handleSendImages = async (message, imageUri) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    message._id =  socket.id + "/" + Date.now(),
    message.reactions = [''];
    message.timestamp = new Date(),
    message.text = '';
    message.loading = true;
    message.bReply = false;
    socket.emit('sendMessage', currentServerId, userName, message, token);
    onMessagesChange(message);
  };

  const handleChangeShowActionTextContainer = () => {
    changeShowActionTextContainer();
  };

  const changeActionTextContainerVisibility = (boolean) => {
    setShowActionTextContainer(boolean);
    if(boolean === false) {
      setMesssageAction({
      "action": "exit", 
      "message": ''
    });
    }
  }

  const handleDeleteMessage = async () => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    socket.off("editMessageResponse", updateLocalMessageOnEdit);  
    socket.emit('editMessage',
      userName,
      selectedMessage,
      token,
      currentServerId,
      true,
    );
    socket.on('editMessageResponse', result => {
      console.log(result);
      updateLocalMessageOnEdit(result);
    });
  };

  const topOffset = useSharedValue(50);
  const backgroundColorProgress = useSharedValue(0);
  const isChatOpen = useSharedValue(false);

  const changeServerAnimatedStyle = useAnimatedStyle(() => {
    return {
      top: withTiming(topOffset.value, {
        duration: onChatOpenOrClosePlayAnimation ? 250 : 100,
      }, (finished) => {
        if (finished) {
          if(!onChatOpenOrClosePlayAnimation) {
            if(isChatOpen.value === false) {
              runOnJS(onAfterCloseAnimation)();
              isChatOpen.value = true; 
            }
          }
        }
      }),
    };
  });

  const togglePosition = () => {
    topOffset.value = !onChatOpenOrClosePlayAnimation ? 30 : 0;
  };
    
  const changeServerAnimatedBackgroundColorStyle = useAnimatedStyle(() => {
    if(!themeColors[theme]?.backgroundColor) return;
    const backgroundColor = interpolateColor(
      backgroundColorProgress.value,
      [0, 1],
      [themeColors[theme]?.backgroundColor, 'rgba(0, 0, 0, 1)']
    );

    return {
      backgroundColor,
    };
  });

  const toggleChangeBackgroundColor = (b) => {
    backgroundColorProgress.value = withTiming(
      onChatOpenOrClosePlayAnimation ? 1 : 0,
      {
        duration: onChatOpenOrClosePlayAnimation ? 450 : 1000, 
        easing: Easing.inOut(Easing.ease),
      },
    );
  };

  useEffect(() => {
    if(onChatOpenOrClosePlayAnimation) {
      isChatOpen.value = false;
      toggleChangeBackgroundColor(false);
    } else {
      toggleChangeBackgroundColor(true);
    }
    togglePosition();
  }, [onChatOpenOrClosePlayAnimation])

  const handleRoomChange = async (serverId, serverName) => {
    OnRoomChange(serverId, serverName);
    onModuleOpen();
    handleOpenChat();
    onQuitPressedFromSearch();
    setSearchMessageText('');
    setSearchMessageTextResult('');
    if(currentImage) {
      changeCurrentImage('')
    }
  };

  const kickUser = user => {
    onKickUser(currentServerId, user);
  };

  const deleteServer = () => {
    onServerDelete(currentServerId);
    /* täällä pitäs se servu poistaa lokaalista KAIKKIALTA response jne */
  };

  const onAddFriendInputChange = (text, bIncludeFriends) => {
    searchForUsername(text, bIncludeFriends);
  };

  const onChangeUserAccessInServer = (name, promote) => {
    handleChangeUserAccessInServer(currentServerId, name, promote);
  };

  const [selectedItem, setSelectedItem] = useState('');

  const handleLongPress = (serverId, serverName) => {
    chatActionMenu(serverId, serverName);
    setSelectedItem(serverId);
  };

  const handleCreateRoom = val => {
    //console.log(val);
    // console.log('val');
    onCreateNewServer(val);
    //socket.emit('createRoom', val, userName);
  };

  const handleInviteUser = val => {
    // socket.emit('addUserToRoom', room, val);
    inviteUser(val, currentServerId);
    //socket.emit('addUserToServer', room, userName, val, 1);
  };

  const handleAddFriend = friendName => {
    // console.log(`add friend name: ${friendName}`);
    //   console.log(`add friend name: ${userName}`);
    onAddFriend(friendName);
    /*     setTempFriendName(friendName);
    socket.emit('addNewFriend', friendName, userName); */
  };

  const kickPerson = user => {
    //console.log(user);
    socket.emit('onRemovePeopleFromServer', currentServerId, user, userName);
  };

  const OpenMultiPurposeForm = val => {
    handleOpenMultiPurposeForm();
    changeMultiPurposeFormOpenContent(val);
  };

  const [imageVisibility, setImageVisibility] = useState({
    isVisible: false,
    image: null,
  });

  const handleImageChangeFromItem = ({isVisible, image}) => {
    setImageVisibility({isVisible, image});
    // console.log(`Image visibility: ${isVisible}, Image: ${''}`);
  };

  const HandleOnHideNavigation = () => {
    onHideNavigation();
  };

  const CloseMultiPurposeForm = () => {
    handleCloseMultiPurposeForm();
  };

  const closeMultiPurposeFormAndOpenCamera = () => {
    handleCloseMultiPurposeFormAndOpenCamera(currentServerId, currentServerName);
  };

  const deletePreviousPhoto = async () => {
    const { success, token } = await getUserIdToken();
    if (!success) return;
    
    return new Promise((resolve, reject) => {
      socket.emit('deletePhoto', userName, token);

      const handleDeletePreviousPhotoResponse = result => {
        console.log('deletePhotoResponse ', result);
        if (result.success) {
          resolve(true);
        } else {
          reject(false);
        }
      };

      socket.once('deletePhotoResponse', handleDeletePreviousPhotoResponse);
    });
  };

  const uploadImage = async (type, bytes, contentType) => {
    try {
      const { success, token } = await getUserIdToken();
      if (!success) return;

      let extension, binaryBuffer;
      switch (type) {
        case 'image':
          extension = 'jpg';
          binaryBuffer = bytes.buffer;
          break;
        default:
          console.log('Unsupported file type');
          return;
      }

      const key = `photo-${Date.now()}-${uuid.v4()}.${extension}`;
      
      const bDeleteWasSuccess = await deletePreviousPhoto();
     
      if (!bDeleteWasSuccess) {
        giveFeedbackToUser('Failed to update profile photo', 1);
        return;
      }
      const response = await fetch(`${address}generate-signed-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          contentType,
          userName,
          token,
        }),
      });

      if (!response.ok) {
        console.log('Failed to get signed URL');
        return; 
      }

      const data = await response.json();
      const {url} = data;

      const uploadResponse = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': contentType,
        },
        body: binaryBuffer,
      });

      if (!uploadResponse.ok) {
        console.log('Failed to upload mediaaaaaaaaaaaaaa');
        return;
      }

      console.log('Media uploaded successfully');
      return key;
    } catch (error) {
      console.log('Failed to upload media: ' + error);
    }
  };

  const setNewServerImageFromGallery = async image => {
    const serverId = currentServerId;
    /* needs to close this window after select is done */
    
    const { success, token } = await getUserIdToken();
    if (!success) return;

    console.log("currentServerId ", currentServerId)

    const tempPath = image.uri;

    rnImage.getSize(
      tempPath,
      width => {
        ImagePicker.openCropper({
          path: tempPath,
          width: width,
          height: width,
        })
          .then(async image => {
            const savedPath = image.path;
            const localFilePath = `${RNFS.DocumentDirectoryPath}/tempServerImagePath.jpg`;
            try {
              await RNFS.moveFile(savedPath, localFilePath);
              await AsyncStorage.setItem(`serverImage/${serverId}`, `file://${localFilePath}`,);
              console.log('Image saved successfully:', localFilePath);
              
              let photoAsBytes = '';

              await RNFS.readFile(localFilePath, 'base64').then(base64String => {
                const byteArray = Buffer.from(base64String, 'base64');
                photoAsBytes = byteArray;
              }); 
          
              if (photoAsBytes === null) {
                giveFeedbackToUser('Failed to set profile image', 1);
                return;
              }
          
              let key = await uploadImage('image', photoAsBytes, 'image/jpeg', false);
          
              const message = {
                _id: socket.id + '/' + Date.now(),
                bMediaExists: true,
                user: userName,
                timestamp: new Date(),
                text: '',
                media: key,
              };

              socket.emit('updateServerImage', userName, message, token, serverId, false,);
              handleCloseMultiPurposeForm();
          
              setTimeout(() => {
                onUpdateRenderOnChangeServerImage();
                giveFeedbackToUser('Server image changed successfully', 0);
                console.log('Server image changed successfully');
              }, 5000);
            } catch (error) {
              console.log('Error saving image:', error);
            }
          })
          .catch(error => {
            console.log('Error cropping image:', error);
          });
      },
      error => {
        console.log('Error getting image size:', error);
      },
    );
  };

  const toggleImageVisibility = boolean => {
    // handleToggleImageVisiblity(boolean);
  };

  const handleReplyOrEditMessageInMessageForm = message => {
    // replyOrEditMessageInMessageForm(message);
  };

  const updateLocalMessageOnEdit = result => {
    handleUpdateLocalMessageOnEdit(result);
  };

  const handleMessageAction = (action) => {
    if(action === 'delete') {
      handleDeleteMessage();
    } else {
      setMesssageAction({message: selectedMessage, action});
    }
  };

  const handleRemoveReaction = (message, reaction) => {
    const handleRemoveReactionFromMessageResponse = (result) => {
      if(result.success) {
        updateLocalReactions(result);
        console.log("reaction local remove was success");
        console.log(result);
      }
      socket.off("removeReactionFromMessageResponse", handleRemoveReactionFromMessageResponse); 
    }

    const init = async () => {
      if(!userName) {
        return;
      }
      const { success, token } = await getUserIdToken();
      if (success) {
        socket.off("removeReactionFromMessageResponse", handleRemoveReactionFromMessageResponse); 
        socket.emit("removeReactionFromMessage", userName, message, currentServerId, reaction, token);
        socket.on("removeReactionFromMessageResponse", handleRemoveReactionFromMessageResponse); 
      }
    }
    init();
    /* on remove this calls messageReactionUpdated from server */
  }

  const handleChangeUserDetailMenuVisibility = (show, bOpenReactions, user) => {
    changeUserDetailMenuVisibility(show, bOpenReactions, user)
  }

  const handleChangeCurrentlySelectedMessage = (msg) => {
   changeCurrentlySelectedMessage(msg);
  }

  const handleChangeSingleMessageActionMenuVisibility = (show) => {
    onChangeSingleMessageActionMenuVisibility(show);
  }

  const handleShowMoreEmojies = (message) => {
    showMoreEmojies(message);
  }

  const handleMessageReaction = (reaction) => {
    onMessageReaction(reaction);
  } 

  const handleAddToExistingMessageReaction = (message, reaction) => {
    onAddToExistingMessageReaction(message, reaction);
  }

  const handleInputFocus = () => {
    onInputFocusDisableDrawerSlide();
  };

  const handleInputHide = () => {
    onInputHideEnableDrawerSlide();
  }; 

  const [isSelectedItemVideo, setIsSelectedItemVideo] = useState(false);
  /* tää pitäs tehä tuolla messagelistissä jos meinaa saaha prev */
  const currentOpenImage = async (data) => {
    const image = data.media;
    changeStateImage(true);
    if (image.includes('.mp4')) {
      setIsSelectedItemVideo(true);
      const startLocation = image.indexOf('.com/') + 5;
      const endLocation = image.indexOf('.mp4') + 4;
      const filename = image.substring(startLocation, endLocation);
      const outputPath = `${RNFS.CachesDirectoryPath}/${filename}`;
      const exist = await RNFS.exists(outputPath);
      if (!exist) {
        const download = RNFS.downloadFile({
          fromUrl: image,
          toFile: outputPath,
        });
        download.promise
          .then(() => {
            const tempData = {
              bSelf: data.bSelf,
              yLocation: data.bSelf,
              media: outputPath
            }
            changeCurrentImage(tempData);
            changeBchatImageOpen(true);
            console.log('success');
          })
          .catch(error => {
            console.error('Video download error:', error);
          });
      } else {
        changeBchatImageOpen(true);
      }
    } else {
      setIsSelectedItemVideo(false);
      changeCurrentImage(data);
      changeBchatImageOpen(true);
    }
  };

  useEffect(() => {
    const manageCache = async () => {
      await cacheManagement(300000000);
    };
    manageCache();
  }, []);

  const cacheManagement = async (maxCacheSize, maxAgeInDays = 14) => {
    const files = await RNFS.readDir(RNFS.CachesDirectoryPath);
    let totalSize = 0;
    const fileDetails = [];
    const now = new Date();
    const maxAgeDate = new Date(now.setDate(now.getDate() - maxAgeInDays));

    for (const file of files) {
      const stats = await RNFS.stat(file.path);
      totalSize += stats.size;
      fileDetails.push({path: file.path, size: stats.size, ctime: stats.ctime});
    }

    // Remove files older than the max age
    for (const file of fileDetails) {
      if (new Date(file.ctime) < maxAgeDate) {
        await RNFS.unlink(file.path);
        totalSize -= file.size;
      }
    }

    // If still over max cache size, remove oldest files until under limit
    if (totalSize > maxCacheSize) {
      fileDetails.sort((a, b) => a.ctime - b.ctime); // Sort by creation time
      while (totalSize > maxCacheSize && fileDetails.length) {
        const fileToRemove = fileDetails.shift();
        await RNFS.unlink(fileToRemove.path);
        totalSize -= fileToRemove.size;
      }
    }
  };

  const onLikeButtonPress = (postId, bDoubleTapped) => {
    handleLikeButtonPressed(postId, bDoubleTapped);
  };

  const onDislikeButtonPressed = (postId) => {
    handleDislikeButtonPressed(postId);
  };

  const [minimizedUserPost, setMinimizedUserPost] = useState({});
  
  const onUpdateMinimizedUserPost = (user) => {
    setMinimizedUserPost((prev) => {
      const update = typeof prev === "object" ? {...prev} : {};
      update[user] = false;
      return update; 
    })
  }

  const onUpdateErrorImages = (item) => {
    handleUpdateErrorImages(item);
  }

  const onReplyButtonPressed = async (post, serverId, serverName) => {
    setMesssageAction({
      "action": "postReply", 
      "message": post
    });
    await handleRoomChange(serverId, serverName);
  };

  const onUpdateSeenPosts = (id, username, bReset, bInsert) => {
    const isMinimized = Object.keys(minimizedUserPost).includes(username);
    if(isMinimized) {
      setMinimizedUserPost((prev) => {
        const update = typeof prev === "object" ? {...prev} : {};
        console.log(update)
        delete update[username];
        console.log(update)
        return update; 
      });
    } else {
      return;
    }
    //tässä sit tsekata jos on mimimoitu niin sillon vaan isofoi käyttäjä = jatkaa siitä mihin jäi 
    //settaa se falseen jos on........
    handleUpdateSeenPosts(id, username, bReset, bInsert)
  }

  const onDeletePost = (item, username) => {
    handleDeletePost(item, username);
  }

/* 
      useEffect(() => {
    console.log(friendlist)
    console.log("asd", unfilteredServerNames)
    console.log(availableRoomsNames)
   // console.log(unfilteredServerNames.includes(availableRoomsNames[index]))
  },[unfilteredServerNames]); 
 */

  const memoizedRooms = useMemo(() => {

    const serverIds = servers.length === 0 ? [] : servers?.map((server) => Object.values(server)[0]);
    const serverNames = servers.length === 0 ? [] : servers?.map((server) => Object.keys(server)[0]);

    if (!Array.isArray(serverIds) || !Array.isArray(serverNames)) {
      console.log('no servers found');
      return [];
    }

    if(serverIds?.length === 0 || serverNames?.length === 0) {
      return [];
    }
    

/*   legacy tarkitus onko sama määrä molempia  
     if (availableRooms?.length !== availableRoomsNames?.length) {
      if (availableRooms?.length < availableRoomsNames?.length) {
        availableRoomsNames = availableRoomsNames.slice(0, availableRooms.length);
      } else {
        availableRooms = availableRooms.slice(0, availableRoomsNames.length);
      }
    }  */

    const timestamps = {};
    Object.keys(serverRecentMessageTimestamp).forEach(key => {
      const currentTime = new Date();
      const timestamp = new Date(serverRecentMessageTimestamp[key]);
      const differenceInMs = currentTime - timestamp;
      const differenceInHours = Math.floor(differenceInMs / (60 * 60 * 1000));
      const day = timestamp.getDate();
      const month = timestamp.getMonth() + 1;
      const year = timestamp.getFullYear();
      if (
        day === new Date().getDate() &&
        month === new Date().getMonth() + 1 &&
        year === new Date().getFullYear()
      ) {
        timestamps[key] = `${String(timestamp.getHours()).padStart(
          2,
          '0',
        )}:${String(timestamp.getMinutes()).padStart(2, '0')}`;
      } else if (
        day === new Date().getDate() - 1 &&
        month === new Date().getMonth() + 1 &&
        year === new Date().getFullYear()
      ) {
        timestamps[key] = 'yesterday';
      } else if (
        day === new Date().getDate() - 2 &&
        month === new Date().getMonth() + 1 &&
        year === new Date().getFullYear()
      ) {
        timestamps[key] = 'eve of yesterday';
      } else if (differenceInHours <= 1500) {
        timestamps[key] = `${timestamp.getUTCDate()}.${
          timestamp.getUTCMonth() + 1
        }.${timestamp.getUTCFullYear()}`;
      } else {
        timestamps[key] = 'A long long time ago..';
      }
    });
    
    const rooms = servers.map((server, index) => {
      const serverId = Object.values(server)[0];
      const serverName = Object.keys(server)[0];
      const lastMessageText = serverRecentMessage[serverId]
        ? serverRecentMessage[serverId].length > 20
          ? serverRecentMessage[serverId].substring(0, 20) + '...'
          : serverRecentMessage[serverId] || 'Nothing new... yet'
        : 'Nothing new... yet';

      let fullRoomName;

      if(serverName.startsWith("DM")) {
        const parts = serverName.split('/');
        const fname = parts[1];
        const sname = parts[2];
        
        if(userName) {
          fullRoomName = userName === fname ? sname : fname;
        } else {
          fullRoomName = serverName; //if didnt find username
        }
      } else {
        fullRoomName = serverName;
      }

      const postMadeByUserIndex = post.findIndex((user) => Object.keys(user)[0] == fullRoomName)

      let filteredPost = postMadeByUserIndex !== -1 ? Object.values(Object.values(post)[postMadeByUserIndex])[0] : [];

      return {
        key: serverId,
        fullRoomName,
        lastMessageText,
        timestamp: timestamps[serverId],
        rawTimestamp: new Date(serverRecentMessageTimestamp[serverId]), 
        unreadMessageCount: unreadMessageCounts.current[serverId] || 0,
        isDm: !servers.map((server) => Object.keys(server)[0]).includes(fullRoomName),
        filteredPost: filteredPost,
      };
    });
  
    if(rooms.length === 0) {
      return []
    } else {
      rooms.sort((a, b) => b.rawTimestamp - a.rawTimestamp);
    }

    return rooms;
  }, [
    messages,
    servers,
    isChatActionMenuOpenProp,
    selectedItem,
    serverRecentMessage,
    post,
    bUpdateRenderOnServerImageChangeOrRefUpdate,
    userName,
    minimizedUserPost,
  ]);

  /*     availableRoomsNames,
    serverRecentMessage,
    serverRecentMessageTimestamp,
    unSeenMessages,
    unfilteredServerNames,
    post, */

const renderItem = ({ item }) => {
  return (
    <View>
      <TouchableOpacity
        style={[
          styles.iconTextContainer,
          selectedItem === item.key && isChatActionMenuOpenProp
            ? { backgroundColor: 'rgba(254,128,132,0.3)' }
            : {},
        ]}
        onPress={() =>
          isChatActionMenuOpenProp
            ? handleLongPress(item.key, item.fullRoomName)
            : handleRoomChange(item.key, item.fullRoomName)
        }
        onLongPress={() => handleLongPress(item.key, item.fullRoomName)}>
        <TouchableOpacity onPress={() => onUpdateSeenPosts('', item.fullRoomName, true, false)}>
          <UserIcon
            username={item.fullRoomName}
            serverId={item.key}
            isDm={item.isDm}
            bUpdateRenderOnServerImageChangeOrRefUpdate={bUpdateRenderOnServerImageChangeOrRefUpdate}
          />
        </TouchableOpacity>
        <View style={{ width: '90%' }}>
          <View style={styles.textSmallNameContainer}>
            <Text style={textSmallName}>{item.fullRoomName}</Text>
            <View>
              <Text style={[styles.timestampContainerBlack]}>
                {item.timestamp}
              </Text>
              {item.unreadMessageCount > 0 && (
                <View style={styles.unseenTextContainer}>
                  <Text style={[styles.unseenText]}>
                   {item.unreadMessageCount}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.textSmallBelowContainer}>
            <Text style={[styles.textSmallBelow, { marginLeft: 10 }]}>
              {item.lastMessageText}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
        {!Object.keys(minimizedUserPost).includes(item.fullRoomName) && (
          <SinglePost
            post={item.filteredPost.length > 0 ? item.filteredPost : []}
            username={userName}
            chatName={item.fullRoomName}
            getUserIdToken={passGetUserIdToken}
            reactedPosts={reactedPosts}
            onLikeButtonPress={onLikeButtonPress}
            onDislikeButtonPressed={onDislikeButtonPressed}
            socket={socket}
            errorImages={errorImages}
            seenPosts={seenPosts}
            onUpdateErrorImages={onUpdateErrorImages}
            onUpdateSeenPosts={onUpdateSeenPosts}
            onDeletePost={onDeletePost}
            onUpdateMinimizedUserPost={onUpdateMinimizedUserPost}
            serverId={item.key}
            serverName={item.fullRoomName}
            onReplyButtonPressed={onReplyButtonPressed}
            bFirstPostType={item.filteredPost[0]?.isTextPost}
          />  
        )}
    </View>
  );
};

  const OpenSubMenu = () => {
    handleOpenSubMenu();
  };

  const handleOpenCamera = () => {
    onOnCamera();
    //console.log('open camera');
  };

  // useEffect(() => {console.log(usersInServer.members)},[usersInServer])

  {
    /* style={{ width: "100%", height: "100%"}} */
  }

  const fade = useSharedValue(1);

  const animatedFadeStyle = useAnimatedStyle(() => ({
    opacity: fade.value, 
  }));

  const scale = useSharedValue(1);
  const duration = 350; 

  useEffect(() => {
    if (currentImage) {
      fade.value = 1;
      scale.value = withTiming(1, {
        duration: duration,
        easing: Easing.inOut(Easing.ease),
      },(isFinished) => {
        if(isFinished) {
          runOnJS(setAnimationRunning)(false);
        }
      });
    } else {
      scale.value = withTiming(0, {
        duration: duration,
        easing: Easing.inOut(Easing.ease),
      },(isFinished) => {
        if(isFinished) {
          runOnJS(setAnimationRunning)(false);
        }
      });
    }
  }, [currentImage]);

  const scaleImageOut = () => {
    if(isAnimationRunning.current) return;
    
    fade.value = withTiming(0, { duration: 300 });

    scale.value = withTiming(
      0.40, 
      {
        duration: duration,
        easing: Easing.inOut(Easing.ease),
      },  
      (isFinished) => {
        if (isFinished) {
          runOnJS(handleChangeCurrentImage)('');
          runOnJS(changeBchatImageOpen)(false);
          runOnJS(setAnimationRunning)(false);
        }
      }
    );
  };

const originX = currentImage ? -80 : -150; 
const originY = currentImage ? currentImage.yLocation - currentImage.yLocation * 0.7 : 150; 

const animatedScaleStyleImage = useAnimatedStyle(() => {
  const scaleVal = scale.value;
  return {
    transform: [
      { translateX: originX * (1 - scaleVal) },
      { translateY: originY * (1 - scaleVal) },
      { scale: scaleVal },
    ],
  };
});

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

  const animatedMoveStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

  const animatedRollStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}, {rotate: `${rotate.value}deg`}],
  }));

  const [searchMessageText, setSearchMessageText] = useState(); 
  const [searchMessageTextResult, setSearchMessageTextResult] = useState(); 
  
  const searchPressed = () => {
/*     const serverIndex = Object.keys(unSeenMessages).findIndex(val => val === currentServerId);

    if(serverIndex === -1) {
      return; 
    } */

    const serverData = messages.find(obj => obj[currentServerId]); 
    const currentServerMessages =  serverData ? serverData[currentServerId] : undefined;

    console.log(currentServerMessages)
    
    if(currentServerMessages === undefined) {
      return; 
    }

    const result = currentServerMessages.filter((message) => 
      message.text.toLowerCase().includes(searchMessageText.toLowerCase())
    );

    setSearchMessageTextResult(result)
    /* pitäs hakea kaikki viestit ja pässätä ne tolle faking messagelistille */
  }

  const quitPressedFromSearch = () => {
    onQuitPressedFromSearch();
    setSearchMessageText('');
    setSearchMessageTextResult('');
  }
  
  useEffect(() => {
    setShowLongPressWindowItemId(null);
  }, [chatOpen])

  return (
    <View style={{width: '100%', height: '100%'}}>
      {chatOpen && (
        <Animated.View style={[styles.chat, changeServerAnimatedBackgroundColorStyle]}> 
          {showChatSearch && (
            <View
            style={styles.searchContainer}>
            <TouchableOpacity onPress={quitPressedFromSearch} style={styles.searchButton}>
              <FontAwesomeIcon icon={faX} size={16} />
            </TouchableOpacity>
            <TextInput
              value={searchMessageText}
              onChangeText={(text) => setSearchMessageText(text)}
              style={styles.searchTextInput}
              placeholder="Search for messages..?"
              placeholderTextColor={"black"}
            />
            <TouchableOpacity onPress={searchPressed} style={styles.searchButton}>
              <FontAwesomeIcon icon={faSearch} size={16} />
            </TouchableOpacity>
            </View>
          )}
          <Animated.View style={[styles.messageList, {marginBottom: showActionTextContainer ? 100 : 50}, changeServerAnimatedStyle]}>
            <MessageList
              messages={messages}
              onHideNavigation={HandleOnHideNavigation}
              currentImage={currentOpenImage}
              isImageVisible={toggleImageVisibility}
              username={userName}
              currentServerId={currentServerId}
              messageActionPressed={handleMessageAction}
              messageReactionPressed={(reaction) => {handleMessageReaction(reaction)}}
              showLongPressWindowItemId={showLongPressWindowItemId}
              handleShowLongPressWindowItemId={newId =>
                setShowLongPressWindowItemId(newId)
              }
              searchMessageTextResult={searchMessageTextResult}
              isSubMenuVisible={isSubMenuVisible}
              onPickedReactionSendReaction={(reaction) => {handleMessageReaction(reaction)}}
              onAddQuickReaction={(message, reaction) => handleAddToExistingMessageReaction(message, reaction)}
              onRemoveReaction={(message, reaction) => handleRemoveReaction(message, reaction)}
              showUserDetailMenu={showUserDetailMenu}
              changeUserDetailMenuVisibility={handleChangeUserDetailMenuVisibility}
              updateCurrentlySelectedMessage={handleChangeCurrentlySelectedMessage}
              selectedMessage={selectedMessage}
              showSingleMessageActionMenu={showSingleMessageActionMenu}
              handleChangeSingleMessageActionMenuVisibility={handleChangeSingleMessageActionMenuVisibility}
              showMoreEmojies={handleShowMoreEmojies}
              unreadMessageCounts={unreadMessageCounts}
              post={post}
              currentServerName={currentServerName}
              isAnimationRunning={isAnimationRunning.current}
              setAnimationRunning={setAnimationRunning}
            />
          </Animated.View>
          <Animated.View style={[{
            paddingHorizontal: 10,
            height: "100%",
            width: '100%',
            alignItems: 'center',
            position: "absolute",
            zIndex: -1, 
          }, changeServerAnimatedStyle]}> 
            <MessageForm
              id={socket.id}
              onSendMessage={message => handleSendMessage(message, screenshot)}
              screenshot={screenshot}
              openCamera={handleOpenCamera}
              onInputFocus={handleInputFocus}
              onInputHide={handleInputHide}
              messsageAction={messsageAction}
              onEditMessage={handleEditMessage}
              onReplyMessage={handleReplyMessage}
              onPostReplyMessage={handlePostReplyMessage}
              showActionTextContainerInMessageForm={
                showActionTextContainerInMessageForm
              }
              onShowActionTextContainer={handleChangeShowActionTextContainer}
              onSendImages={handleSendImages}
              userName={userName}
              getUserIdToken={passGetUserIdToken}
              showActionTextContainer={showActionTextContainer}
              changeActionTextContainerVisibility={changeActionTextContainerVisibility}
            />
          </Animated.View>
        </Animated.View>
      )}
      <TouchableWithoutFeedback onPress={OpenSubMenu}>
        {chatOpen ? (
          currentImage ? (
            <Animated.View
              style={[styles.fullScreenImageContainer, animatedScaleStyleImage, animatedFadeStyle]}>
              <View style={{
                position: "absolute", 
                zIndex: 5, 
                right: 0,
                flexDirection: "row",
                justifyContent: "space-between",
                width: "100%"
              }}>
                <TouchableOpacity onPress={() => [changeCurrentImage(''), toggleOnImageSubMenu()]} style={{ width: 50, height: 50, justifyContent: "center", alignItems: "center" }}>
                  <FontAwesomeIcon icon={faX} size={16} color='black' />
                </TouchableOpacity>
                {isImageSubMenuVisible && (
                  <Text style={{color: "black", top: 15}}>Media is stored temporarily, unless saved</Text>
                )}
                <TouchableOpacity onPress={() => toggleOnImageSubMenu()} style={{ width: 50, height: 50, justifyContent: "center", alignItems: "center" }}>
                  <FontAwesomeIcon icon={faEllipsisV} size={16} />
                </TouchableOpacity>
              </View>
              <TouchableWithoutFeedback
                onPress={() => {
                  if(isImageSubMenuVisible) {
                    toggleOnImageSubMenu();
                  } else {
                    if(isAnimationRunning.current === false) {
                      changeStateImage(false);
                      changeCurrentImage('');
                    }
                  }
                }}>
                  {!isSelectedItemVideo ? (
                    <ReactNativeZoomableView
                      maxZoom={30}
                      contentWidth={300}
                      contentHeight={150}
                      onSingleTap={() => {
                        if(isImageSubMenuVisible) {
                          toggleOnImageSubMenu();
                        } else {
                          if(isAnimationRunning.current === false) {
                            changeStateImage(false);
                            changeCurrentImage('');
                        }
                      }
                      }}>
                      <FastImage
                        style={styles.fullScreenImage}
                        source={{
                          uri: currentImage.media,
                          priority: FastImage.priority.normal,
                          cache: FastImage.cacheControl.immutable,
                        }}
                        onError={e => changeCurrentImage('')}
                        resizeMode={FastImage.resizeMode.contain}
                      />
                    </ReactNativeZoomableView>
                  ) : (
                    <Video
                      source={{uri: currentImage.media}}
                      style={styles.fullScreenImage}
                      onBuffer={() => console.log('Video is buffering...')}
                      onError={error => console.log('Video error:', error)}
                      controls={false}
                      repeat={true}
                      rate={1}
                      resizeMode="cover"
                    />
                  )}
              </TouchableWithoutFeedback>
            </Animated.View>
          ) : (
            <></>
          )
        ) : MultiPurposeFormOpen ? (
          <MultiPurposeForm
            contentValue={MultiPurposeFormOpenContent}
            backToChatView={CloseMultiPurposeForm}
            closeAndOpenCamera={closeMultiPurposeFormAndOpenCamera}
            addFriendButton={handleAddFriend}
            createNewServer={handleCreateRoom}
            inviteUserButton={handleInviteUser}
            addFriendInputChange={onAddFriendInputChange}
            searchForUsernameData={searchForUsernameResponse}
            changeUserAccessInServer={onChangeUserAccessInServer}
            handleKickUser={kickUser}
            userName={userName}
            handleServerDelete={deleteServer}
            usersInServer={usersInServer}
            getRandomUserNames={getRandomUserNames}
            suggestionNames={suggestionNames}
            getFriendlist={getFriendlist}
            friendlist={friendlist}
            unfilteredServerNames={servers.map((server) => Object.keys(server)[0])}
            currentServerId={currentServerId}
            setNewServerImageFromGallery={setNewServerImageFromGallery}
            currentServerName={currentServerName}
          />
        ) : (
          <View style={styles.serverIconContainer}>
             <FlatList
              data={memoizedRooms}
              renderItem={renderItem}
              keyExtractor={(item) => item.key}
              contentContainerStyle={{ flexGrow: 1 }}
              scrollEnabled={true} 
              ListHeaderComponent={<View style={{height: 5}} />}
              ListFooterComponent={ 
              <View style={{height: 250}}> 
                <Text>id: {socket.id}</Text>
                <Text>username: {userName}</Text>
              </View>}
            />
            {memoizedRooms.length === 0 ? (
              <>
                <View
                  style={[
                    {
                      height: '80%',
                      alignItems: 'center',
                      alignContent: 'center',
                    },
                  ]}>
                  <View style={styles.emptyContainer}>
                    <Animated.View style={animatedMoveStyle}>
                      <Animated.Text style={[{width: 10}, animatedRollStyle]}>
                        #
                      </Animated.Text>
                    </Animated.View>
                    <Text style={{color: themeColors[theme]?.textColor}}>Create new server or add friends?</Text>
                  </View>
                </View>
              </>
            ) : null}
            <View style={styles.AddNewServerContainer}>
              <TouchableOpacity onPress={() => OpenMultiPurposeForm(3)}>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: 'black',
                    borderRadius: 42,
                  }}>
                  <FontAwesomeIcon
                    icon={faCircle}
                    size={64}
                    color="rgba(258,128,132,1)"
                  />
                </View>
                <Text style={styles.addServer}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </TouchableWithoutFeedback>
    </View>
  );
};

export default Chats;
