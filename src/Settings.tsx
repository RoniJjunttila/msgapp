// @ts-nocheck
import React, {useEffect, useState, useContext, useRef } from 'react';
import { AppContext } from '../AppContext';
import {
  Switch,
  Text,
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  NativeModules,
  Dimensions,
  PermissionsAndroid,
  Image,
  Alert,
  Keyboard
} from 'react-native';
import Video from 'react-native-video';
import styles from './styles/SettingsStyles';
import {FlatList, ScrollView} from 'react-native-gesture-handler';
import { socket } from '../App';
import UserIcon from './UserIcon';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCircleCheck, faHeart, faHeartBroken, faPen, faX } from '@fortawesome/free-solid-svg-icons';
import { themeColors } from './styles/ThemeColorSelector';
import FastImage from 'react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from 'react-native-image-crop-picker';
import { Buffer } from 'buffer';
import RNFS from 'react-native-fs';
import { launchImageLibrary } from 'react-native-image-picker';
import uuid from 'react-native-uuid';
import { address } from '../App';

const Settings = ({
  onUsernameChange,
  currentUsername,
  hasBackgroundTaskPermission,
  onScreenshotStateChange,
  onDeleteUser,
  onSignOut,
  getUserIdToken,
  onPostDelete,
  isPostDeleted,
  handleOpenCamera,
  titles,
  bUpdateRenderOnServerImageChangeOrRefUpdate,
  userCreationTime
}) => {
  const { theme, setTheme } = useContext(AppContext);
  const [isScreenRecordingEnabled, setIsScreenRecordingEnabled] =
    useState(false);
  const [showGalleryOrCameraOption, setShowCameraOrGalleryOption] = useState(false);

  const [profilePicture, setProfilePicture] = useState('');
  const [profileColor, setProfileColor] = useState('rgba(258,128,132,1)');

  const [userName, setUserName] = useState(currentUsername);
  const [access, setAccess] = useState(''); 
  const video1Ref = useRef(null);
  const isPlaying = false;
  const textColorStyle = [{color: themeColors[theme]?.textColor}];
  const headerStyle = [{color: themeColors[theme]?.headerColor}, styles.header];
  const sepatorStyle = [{backgroundColor: themeColors[theme]?.borderColor}, styles.separator];
  const postCreatedByYouStyle = [{color: themeColors[theme]?.textColor}, styles.postCreatedByYou];
  const faXcolor = themeColors[theme]?.textColor;
  /* [{textAlign: 'center', color: themeColors[theme]?.textColor}] */
/* header textColor*/


/* 
  handleSucessAfterPostDelete = handleSucessAfterPostDelete

  const handleSucessAfterPostDelete = (postid) => {
    console.log(postid)
  }
 */
  useEffect(() => {
    setIsScreenRecordingEnabled(hasBackgroundTaskPermission);
  }, [hasBackgroundTaskPermission]);

  const requestPostNotification = async () => {
    try {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
    } catch (err) {
      console.warn(err);
    }
  };

  const handleScreenshotStateChange = () => {
    onScreenshotStateChange();
  };

  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        const storedProfilePicture = await AsyncStorage.getItem(`profilePicture/${userName}`);
        if (storedProfilePicture !== null) {
          setProfilePicture(storedProfilePicture);
        } else {
            const storedProfileColor = await AsyncStorage.getItem(`profileColor/${userName}`);
            if (storedProfileColor) {
              setProfileColor(storedProfileColor);
            } else {
              const r = Math.floor(Math.random() * 256);
              const g = Math.floor(Math.random() * 256);
              const b = Math.floor(Math.random() * 256);
              setProfileColor(`rgb${r},${g},${b}`);
            }
        }
      } catch (error) {
          console.error("Failed to load profile picture from storage", error);
      }
    }
    fetchProfilePicture(userName);
  }, [bUpdateRenderOnServerImageChangeOrRefUpdate]);

  const handleToggleScreenRecording = () => {
    setIsScreenRecordingEnabled(previousState => !previousState);
    handleScreenshotStateChange();
    if (isScreenRecordingEnabled) {
      NativeModules.MediaProjectionModule.stopScreenCapture()
        .then(result => {
          setIsScreenRecordingEnabled(false);
        })
        .catch(error => {
          /*           console.error(error);
          NativeModules.MediaProjectionModule.stopScreenCapture()
            .then(result => {
              setIsScreenRecordingEnabled(false);
            })
            .catch(error => {
              console.error(error);
            }); */
        });
    } else {
      NativeModules.MediaProjectionModule.startScreenCapture()
        .then(result => {
          setIsScreenRecordingEnabled(true);
        })
        .catch(error => {
          /* jos fyysinen laita niin toista kertaa ei tarvi. Emuloidessa ei vaan jostain syyst' toimi yhdell' */
          NativeModules.MediaProjectionModule.startScreenCapture()
            .then(result => {
              setIsScreenRecordingEnabled(true);
            })
            .catch(error => {
              console.error(error);
            });
        });
    }
  };

  const handleNameChange = name => {
    if(name.trim() === '') {
      return; 
    }
    Alert.alert('', 'Are you sure you want change username?', [
      {text: 'OK', onPress: () => onUsernameChange(name)},
      {text: 'cancel'},
    ]);
  };

  const [showAllTitles, setShowAllTitles] = useState(false);
  const [onFocusShowValue, setOnFocusShowValue] = useState(false);
  const [usernameChangeFieldText, setUsernameChangeFieldText] = useState("Enter new username");
  const [showDescriptionTextInput, setShowDescriptionTextInput] = useState(false);
  const [textInputHasFocus, setTextInputHasFocus] = useState(false);
  const [descriptionText, setDescriptionText] = useState('');
  const [currentTitle, setCurrentTitle] = useState(0);
  
  useEffect(() => {
    Keyboard.addListener('keyboardDidShow', () => {
      setTextInputHasFocus(true);
    });

    Keyboard.addListener('keyboardDidHide', () => {
      setTextInputHasFocus(false);
    });

    setShowCameraOrGalleryOption(false);
  }, []);

  const editTitle = () => {

    const handleTitleChangeResponse = async (result) => {
      console.log("result is ", result)
      if(!result.success) {
        return;
      }
      setCurrentTitle(result.title);
      AsyncStorage.setItem("titleText", JSON.stringify(result.title));
      return() => {
        socket.off("changeUserTitleResponse");
      }
    }

    const init = async () => {
      const { success, token } = await getUserIdToken();
      if (success) {
        socket.off("changeUserTitleResponse");
        socket.on("changeUserTitleResponse", handleTitleChangeResponse);
        socket.emit("changeUserDescriptionOrTitle", currentUsername, token, currentTitle, true);
        setShowAllTitles(false);
      }
    }
    init();
  };



  const editDescription = () => {

    const handleDescriptionChangeResponse = async (result) => {
      if(!result.success) {
        return;
      }
      AsyncStorage.setItem("descriptionText", result.description);
      setDescriptionText(result.description);
      setShowDescriptionTextInput(false);
      return() => {
        socket.off("changeUserDescriptionResponse");
      }
    }

    const init = async () => {
      if(!userName) {
        return;
      }
      const { success, token } = await getUserIdToken();
      if (success) {
        socket.off("changeUserDescriptionResponse");
        socket.on("changeUserDescriptionResponse", handleDescriptionChangeResponse);
        socket.emit("changeUserDescriptionOrTitle", currentUsername, token, descriptionText, false);
      }
    }
    init();
  };

  useEffect(() => {
    const fetchDescriptionText = async () => {
      const detail = await AsyncStorage.getItem(`userDetails/${userName}`);
      const details = JSON.parse(detail);
      if(details === null) return;
      if(details.title) {
        setCurrentTitle(details.title);
      }
      if(details.descriptionText) {
        setDescriptionText(details.descriptionText);
      }
    };
    fetchDescriptionText();
  }, []);
  
  const deleteUser = name => {
    Alert.alert(
      '',
      'Are you sure you want to delete user?',
      [
        { text: 'OK', onPress: () =>  onDeleteUser(name) },
        { text: 'cancel', }
      ]
    );
  };

  const signOut = () => {
    Alert.alert(
      '',
      'Are you sure you want to sign out?',
      [
        { text: 'OK', onPress: () => onSignOut() },
        { text: 'cancel', }
      ]
    );
  };

  const setCustomAccess = (value) => {
    setAccess(value); 
  };

  useEffect(() => {
    const init = async () => {
      const { success, token } = await getUserIdToken();
      if (success) {
        socket.off("getPostMadeByUserResponse");
        socket.emit("getPostMadeByUser", currentUsername, token);
        socket.on('getPostMadeByUserResponse', handlePostsMadeByUserResponse);
      }
    }
    init();
  }, []);

  const [isEditUsernameVisible, setIsEditUsernameVisible] = useState(false);
  const [postCreatedByUser, setPostCreatedByUser] = useState([]);

  const [IsFeaturesOpen, setIsFeaturesOpen] = useState(false);

  const handlePostsMadeByUserResponse = async (result) => {
    if(result.success) {
      setPostCreatedByUser(result.message);
    } 
    return() => {
      socket.off("getPostMadeByUserResponse");
    }
  }

  const handlePostDelete = (post) => {
    const postId = post._id;
    Alert.alert(
      '',
      `Are you sure you want to delete post"?`, 
      [
        { text: 'OK', onPress: () => onPostDelete(postId) }, 
        { text: 'Cancel', onPress: () => console.log('Cancel pressed'), style: 'cancel' } 
      ]
    );
  }

  useEffect(() => {
    if(!isPostDeleted) {
      return;
    }

    if(postCreatedByUser.includes(isPostDeleted)) {
      setPostCreatedByUser((prev) => {
        const update = [...prev];
        const index = postCreatedByUser.findIndex(isPostDeleted) 
        update.splice(index, 1);
        return update;
      })
    }
  },[isPostDeleted])

  const returnSucessAfterPostDelete = ( postId ) => {
    setPostCreatedByUser((prev) => {
      const update = [...prev];
      if(update.includes(postId)) {
        const index = update.findIndex(postId);
        update.splice(index, 1); 
      }
      return update;
    });
  };


  const openCamera = () => {
    setShowCameraOrGalleryOption(false);
    handleOpenCamera();
  };

  const openGallery = () => {
    setShowCameraOrGalleryOption(false);
    handleGetImageFromGallery();
  };

  const fetchCanChangeUsername = (boolean) => {
    setIsEditUsernameVisible(boolean)
    socket.emit("getDateWhenUserCanChangeUsername", userName);
    socket.off("getDateWhenUserCanChangeUsernameResponse");
    socket.on("getDateWhenUserCanChangeUsernameResponse", (result) => {
      if(result.success) {
        if(result.message < 0) {
          setUsernameChangeFieldText("Enter new username");
        } else {
          setUsernameChangeFieldText("You can change username in " + result.message + " days!");
        }
      }
    });
  }

  const uploadImage = async (bytes, contentType) => {
    try {
      const {success, token} = await getUserIdToken();
      if (!success) return;

      const key = `${Date.now()}-${uuid.v4()}.jpg`;

      const response = await fetch(`${address}generate-signed-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          contentType,
          userName,
          userToken: token,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get signed URL');
      }

      const data = await response.json();
      const {url} = data;

      const uploadResponse = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': contentType,
        },
        body: bytes,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload media');
      }

      console.log('Media uploaded successfully');

      return key;
    } catch (error) {
      console.log('Failed to upload media: ' + error);
    }
  };

  const handleChangeProfilePictureResponse = (result) => {
    if(result.success) {
      setProfilePicture(result.url);
    }
    socket.off("changeProfilePictureResponse", handleChangeProfilePictureResponse);
  }

  const handleSetNewProfilePicture = async () => {
    const {success, token} = await getUserIdToken();
    if (!success) return;
    let key;

    const localFilePath = `${RNFS.DocumentDirectoryPath}/profilePhoto.jpg`;
    await AsyncStorage.setItem(`profilePicture/${userName}`, localFilePath);

    let photoAsBytes = '';

    await RNFS.readFile(localFilePath, 'base64').then(base64String => {
      const byteArray = Buffer.from(base64String, 'base64');
      photoAsBytes = byteArray;
    });

    if (photoAsBytes === null) {
      console.log('Failed to set profile image');
      return;
    }

    key = await uploadImage(photoAsBytes, 'image/jpeg');

    const message = {
      _id: socket.id + '/' + Date.now(),
      bMediaExists: true,
      user: userName,
      timestamp: new Date(),
      text: '',
      media: key,
    };

    /*
      tää ois peritaateessa se ainut mitä tarvii
       const message = {
        media: key,
      }; */

    socket.off("changeProfilePictureResponse", handleChangeProfilePictureResponse);
    socket.on("changeProfilePictureResponse", handleChangeProfilePictureResponse);
    socket.emit('changeProfilePicture', userName, message, token);
    await AsyncStorage.setItem(`profilePicture/${userName}`, localFilePath);
    console.log("Profile picture changed!");
  };

  const handleCropPicture = async (imageUri) => {
    Image.getSize(
      imageUri,
      width => {
        ImagePicker.openCropper({
          path: imageUri,
          width: width,
          height: width,
        })
          .then(async image => {
            const savedPath = image.path;
            const localFilePath = `${RNFS.DocumentDirectoryPath}/profilePhoto.jpg`
            console.log('localpath is ', localFilePath);
            try {
              const fileExists = await RNFS.exists(localFilePath);

              if (fileExists) {
                await RNFS.unlink(localFilePath);
              }
              await RNFS.moveFile(savedPath, localFilePath);
              console.log('Image saved successfully:', localFilePath);
              await handleSetNewProfilePicture();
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

  const handleGetImageFromGallery = () => {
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
          console.log('Error', response.errorMessage);
        } else {
          const image = response.assets[0]; 
          if (image.type === 'image/png' || image.type === 'image/jpeg') {
            try {
              await handleCropPicture(image.uri); 
            } catch (error) {
              console.error('Error uploading image:', error);
            }
          } else {
            console.log('Unsupported media type:', image.type);
          }
        }
      } catch (error) {
        console.error('Error processing images: ', error);
      }
    });
  };

  return IsFeaturesOpen ? (
    <View style={{width: '100%', height: '100%'}}>
      <FlatList
        data={postCreatedByUser}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({item, index}) => (
          <View key={index} style={styles.imageFullContainer}>
            <View
              key={item.id}
              style={[
                styles.postContainerButton,
                item.isTextPost
                  ? {height: 450}
                  : {height: Dimensions.get('screen').height / 1.3},
              ]}>
              <View activeOpacity={1} style={styles.imageContainer}>
                {item._id !== undefined ? (
                  item.isTextPost ? (
                    <View style={{width: 300, height: 250, top: 50, left: 10}}>
                      <Text style={{color: 'white'}}>{item.text}</Text>
                    </View>
                  ) : item.isVideo ? (
                    <Video
                      paused={isPlaying}
                      ref={video1Ref}
                      source={{uri: `${item.media}`}}
                      style={[
                        styles.video,
                        {borderRadius: 10, overflow: 'hidden'},
                      ]}
                      resizeMode="cover"
                      repeat={true}
                      playInBackground={true}
                      disableFocus={true}
                      onError={error => console.log('error occurred ', error)}
                    />
                  ) : (
                    <Image
                      source={{uri: item.media}}
                      style={styles.image}
                      resizeMode="cover"
                      onError={error => console.log('error occured ', error)}
                    />
                  )
                ) : (
                  <></>
                )}
                <View style={styles.onImageUsernameContainer}>
                  <Text style={[styles.buttonText, {right: 4, paddingLeft: 4}]}>
                    Posted @
                  </Text>
                </View>
                <View style={styles.dateContainer}>
                  <View style={styles.dateTextContainer}>
                    <Text style={styles.buttonText}>
                      {new Date(item.timestamp).toLocaleString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.reactionContainerInImageRight}>
                  <TouchableOpacity
                    onPressIn={() => handlePostDelete(item)}
                    style={[styles.reactionButtonOnImage]}>
                    <Text style={styles.buttonText}>
                      <FontAwesomeIcon icon={faX} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              {!item.isTextPost && (
                <View style={styles.reactionContainer}>
                  <Text style={{color: 'white'}}>{item.text}</Text>
                </View>
              )}
            </View>
          </View>
        )}
        ListHeaderComponent={
          <View
            style={{
              height: 70,
              flexDirection: 'row',
              justifyContent: 'center',
            }}>
            <TouchableOpacity
              style={{
                textAlign: 'center',
                alignSelf: 'center',
                position: 'absolute',
                left: 15,
                padding: 20,
              }}
              onPress={() => setIsFeaturesOpen(false)}>
              <FontAwesomeIcon icon={faX} size={18} color={faXcolor} />
            </TouchableOpacity>
            <Text style={postCreatedByYouStyle}>Post(s) created by YOU</Text>
          </View>
        }
        ListFooterComponent={<View style={{height: 150}} />}
      />
    </View>
  ) : showAllTitles ? (
    <View style={{width: '100%', height: '100%'}}>
      <FlatList
        data={titles}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({item, index}) => (
          <View key={index} style={styles.imageFullContainer}>
            <TouchableOpacity
              key={item.id}
              style={[styles.titleContainerButton, {height: 30}]}
              onPress={() => setCurrentTitle(index)}>
              <View
                style={{
                  width: '100%',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <Text style={{color: 'black', textAlign: 'left', left: 15}}>
                  {item}
                </Text>
                {index === currentTitle && (
                  <FontAwesomeIcon
                    style={{right: 15, bottom: 5}}
                    icon={faCircleCheck}
                    size={24}
                    color={'black'}
                  />
                )}
              </View>
            </TouchableOpacity>
          </View>
        )}
        ListHeaderComponent={
          <View
            style={{
              height: 70,
              flexDirection: 'row',
              justifyContent: 'center',
            }}>
            <TouchableOpacity
              style={{
                textAlign: 'center',
                alignSelf: 'center',
                position: 'absolute',
                left: 15,
                padding: 20,
              }}
              onPress={() => editTitle()}>
              <FontAwesomeIcon icon={faX} size={18} color={faXcolor} />
            </TouchableOpacity>
            <Text style={postCreatedByYouStyle}>Choose title</Text>
          </View>
        }
        ListFooterComponent={<View style={{height: 150}} />}
      />
    </View>
  ) : (
    <ScrollView
      contentContainerStyle={{flexGrow: 1}}
      style={styles.scrollviewContainer}
      showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/*         <Text style={styles.header}>{currentUsername}</Text>
        <View style={styles.separator} /> */}
        <View style={styles.setting}>
          <View style={[styles.usernameContainer, {backgroundColor: "rgba(254,128,132,1)"}]}>
            {!isEditUsernameVisible && ( 
              <>
                <View style={{width: '100%', height: 30, top: 40, flexDirection: 'row', justifyContent: "center"}}>
                  <Text style={styles.usernameText}>{currentUsername}
                  </Text>
                  {!isEditUsernameVisible && (
                    <View style={{top: 0, left: 0, alignSelf: "flex-end"}}>
                      <TouchableOpacity
                        style={[styles.profileButton, {width: 50, height: 50}]}
                        onPress={() => fetchCanChangeUsername(prev => !prev) }>
                        <FontAwesomeIcon icon={faPen} size={16} color="black" />
                      </TouchableOpacity>
                    </View>
                  )}
                <View style={{borderBottomWidth: 0.7, position: "absolute", top: 30, width: 270, justifyContent: "center", borderColor: "black"}}/>
                </View>
                <View style={{flexDirection: 'row'}}></View>
                <View
                  style={{
                    width: 45,
                    height: 45,
                    top: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                 
                </View>
              </>
            )}

            <View style={{flexDirection: 'column', width: 'auto'}}>
              {isEditUsernameVisible ? (
                <View style={{flexDirection: 'column', left: 0}}>
                  <View style={{left: '10%', width: '80%', right: '10%'}}>
                    <TextInput
                      style={[styles.input, {backgroundColor: "rgba(254,128,132,1)", borderRadius: 10, elevation: 2}]}
                      onChangeText={setUserName}
                      value={onFocusShowValue ? userName : ''}
                      onFocus={() => setOnFocusShowValue(true)}
                      onBlur={() => setOnFocusShowValue(false)}
                      placeholder={usernameChangeFieldText}
                    />
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: '80%',
                      alignSelf: 'center',
                    }}>
                    <TouchableOpacity
                      style={[
                        styles.smallButton,
                        {
                          width: 125,
                          borderWidth: 0.6,
                          backgroundColor: 'rgba(254,128,132,1)',
                          elevation: 5
                        },
                      ]}
                      title="Change Name"
                      onPress={() => [
                        handleNameChange(userName),
                        setIsEditUsernameVisible(false),
                         setOnFocusShowValue(false)
                      ]}>
                      <Text>Change Name</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.smallButton,
                        {
                          width: 125,
                          backgroundColor: 'rgba(254,128,132,1)',
                        },
                      ]}
                      title="Cancel"
                      onPress={() => [setIsEditUsernameVisible(false),  setOnFocusShowValue(false)]}>
                      <Text>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    flexDirection: 'row',
                    alignSelf: 'center',
                    bottom: 20,
                  }}>
{/*                   <Text style={[styles.username]}>
                    Moments active: {postCreatedByUser.length} or something
                  </Text> */}
                  <Text style={[styles.username]}>
                    User created on {""}
                     {new Date(userCreationTime).getUTCDate()}.
                     {new Date(userCreationTime).getUTCMonth() + 1}.
                     {new Date(userCreationTime).getFullYear()}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.postContainer}>
          <Text style={[{color: 'black'}, styles.header]}>User profile</Text>
          {showGalleryOrCameraOption ? (
           <View               style={[
                styles.postsShortContainer,
                {
                  height: 200 * 1.61,
                  width: 200 * 1.61,
                  elevation: 0,
                  backgroundColor: "rgba(254,128,132,0.7)",
                  position: "absolute",
                  zIndex: 10,
                  marginTop: 48
                },
              ]}>
            <View style={{ flex: 1}}>
                <View style={{ flexDirection: 'row', flex: 4}}>
                  <TouchableOpacity onPress={openCamera} style={[styles.buttonBox, {borderRightWidth: 1,}]}>
                    <Text>Camera</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={openGallery} style={styles.buttonBox}>
                    <Text>Gallery</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => setShowCameraOrGalleryOption(false)} style={[styles.buttonBox, { flex: 1, borderTopWidth: 1 }]}>
                  <Text>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <></>
          )}
          <TouchableOpacity onPress={() => setShowCameraOrGalleryOption(true)}>
            <View
              style={[
                styles.postsShortContainer,
                {
                  height: 200 * 1.6,
                  width: 200 * 1.6,
                  backgroundColor: profileColor,
                },
              ]}>
              {profilePicture && (
                <FastImage
                  source={{
                    uri: profilePicture.startsWith("https://yotta") ? profilePicture : `file://${profilePicture}`,
                    priority: FastImage.priority.normal,
                    cache: FastImage.cacheControl.immutable,
                  }}
                  style={{ width: '100%', height: '100%', borderRadius: 14 }}
                  resizeMode={FastImage.resizeMode.cover}
                  onLoad={() =>  console.log('Loaded image:', profilePicture)}
                  onError={(e) => {
                    console.log('Image Load Error:', e.nativeEvent.error, profilePicture);
                  }}
                />
              )}
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.postContainer}>
          <TouchableOpacity onPress={() => setShowAllTitles(true)}>
            <Text style={[{color: 'black'}, styles.header]}>
              {titles[currentTitle]} &nbsp;{' '}
              <FontAwesomeIcon icon={faPen} size={16} color="black" />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowDescriptionTextInput(true)}
            style={styles.postsShortContainer}>
            {!showDescriptionTextInput ? (
              <View style={styles.textInputWrapper}>
                <Text style={{textAlign: 'left', padding: 10, fontWeight: '500', color: "black"}}>{descriptionText}</Text>
              </View>
            ) : (
              <View style={styles.textInputWrapper}>
                <TextInput
                  style={[styles.textInput, {color: "black"}]}
                  multiline
                  maxLength={220}
                  value={descriptionText}
                  onChangeText={val => {
                    if (val.length <= 220) {
                      setDescriptionText(val);
                    }
                  }}
                  textAlignVertical="top"
                  textAlign="left"
                />
                {!textInputHasFocus && (
                  <TouchableOpacity
                    onPress={editDescription}
                    style={styles.descriptionSaveButton}>
                    <Text style={styles.buttonText}>Save!</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </TouchableOpacity>
        </View>

      {/*   <View style={styles.postContainer}>
          <Text style={[{color: 'black'}, styles.header]}>Posts</Text>
          <TouchableOpacity
            onPress={() => setIsFeaturesOpen(true)}
            style={styles.postsShortContainer}>
            {postCreatedByUser.map((item, index) =>
              !false
                ? index < 2 && (
                    <View key={index} style={[styles.smallImageContainer]}>
                      {item.isTextPost ? (
                        <>
                          <Text>{item.text}</Text>
                        </>
                      ) : (
                        <Image
                          source={{uri: item.media}}
                          style={styles.image}
                          resizeMode="cover"
                        />
                      )}
                    </View>
                  )
                : null,
            )}
          </TouchableOpacity>
        </View> */}

        {/*         <FlatList
        data={postCreatedByUser}
        
        /> */}
        {/*         <View style={styles.postContainer}>
          <Text style={styles.header}>Themes</Text>
          <TouchableOpacity
            onPress={() => setIsFeaturesOpen(true)}
            style={styles.postsShortContainer}>
            {postCreatedByUser.map((item, index) =>
              !false
                ? index < 2 && (
                    <View key={index} style={[styles.smallImageContainer]}>
                      <Image
                        source={{uri: item.media}}
                        style={styles.image}
                        resizeMode="cover"
                      />
                    </View>
                  )
                : null,
            )}
          </TouchableOpacity>
        </View> */}

        {false && (
          <>
            <Text style={headerStyle}>Permission Settings</Text>
            <View style={styles.defaultContainer}>
              <Text style={textColorStyle}>Screen Caputuring:</Text>
              <Switch
                style={styles.slider}
                trackColor={{false: 'red', true: 'green'}}
                thumbColor={isScreenRecordingEnabled ? 'white' : 'white'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={handleToggleScreenRecording}
                value={isScreenRecordingEnabled}
              />
            </View>
            <View style={sepatorStyle} />
          </>
        )}

        <Text style={headerStyle}>Sign out</Text>
        <View style={styles.defaultContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: 'rgba(254,128,132,1)',
                elevation: 5,
                borderWidth: 0.8,
              },
            ]}
            title="Sign out"
            onPress={() => signOut()}>
            <Text style={{color: 'black'}}>Sign out</Text>
          </TouchableOpacity>
        </View>
        <View style={sepatorStyle} />
        <Text style={headerStyle}>Delete user</Text>
        <View style={styles.defaultContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: 'rgba(255,50,50,1)',
                borderWidth: 0.6,
                elevation: 5,
              },
            ]}
            title="Delete user"
            onPress={() => deleteUser(userName)}>
            <Text style={{color: 'black'}}>Delete user</Text>
          </TouchableOpacity>
        </View>
        <View style={sepatorStyle} />
        <View style={styles.defaultContainer}>
          <Text style={textColorStyle}>Used weather data WeatherAPI.com</Text>
        </View>
        <View style={{height: 150}}></View>
      </View>
    </ScrollView>
  );
};

export default Settings;