// @ts-nocheck
import React, {useContext, useState} from 'react';
import {TouchableOpacity, Text, View, StyleSheet, TextInput} from 'react-native';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {faSquare, faPaperPlane, faCheckCircle, faCamera, faServer} from '@fortawesome/free-solid-svg-icons';
import UserIcon from './UserIcon';
import styles from './styles/ListOfChatsStyles';
// tyylittelyt, scrollview sisälle tehä tää vielä? 
import { themeColors } from './styles/ThemeColorSelector';
import { AppContext } from '../AppContext';

const ListOfChats = ({
  availableRooms,
  availableRoomsNames,
  onSendMessage,
  onCreateNewPost,
  onSetNewProfilePicture,
  closeRoomSelector,
  serverRecentMessage,
  changeServerImageServer,
  onChangeServerImage,
  username,
  unfilteredServerNames,
  isFirstMediaVideo,
  handleSelectCropImage,
  isSetAsProfilePictureButtonPressed,
  onChangeIsSetAsProfilePictureButtonPressed
}) => {
  const [selectedChats, setSelectedChats] = useState([]);
  const [isCreateNewButtonPressed, setIsCreateNewButtonPressed] = useState(false);
  const [isChangeServerPictureButtonPressed, setIsChangeServerPictureButtonPressed] = useState(false);
  const [inputHeight, setInputHeight] = useState(60);
  const [postText, setPostText] = useState('');
  
  const { theme } = useContext(AppContext);
  const chatStyle = [{backgroundColor: themeColors[theme]?.backgroundColor}, styles.chat];
  const postTextStyle = [{color: themeColors[theme]?.textColor},styles.postText];
  const headerStyle = [{color: themeColors[theme]?.headerColor, borderColor: themeColors[theme]?.borderColor} ,styles.header];
  const textSmallMessageStyle = [{color: themeColors[theme]?.borderColor}, styles.textSmallMessage];
  const checkMarkStyle = themeColors[theme]?.borderColor;
  const iconTextContainerStyle = [{borderColor: themeColors[theme]?.borderColor}, styles.iconTextContainer]
  const createNewPostContainerStyle = [{borderColor: themeColors[theme]?.borderColor}, styles.createNewPostContainer]
  const fadedStyle = themeColors[theme]?.fadedColor;

  const handleSelectChat = availableRoom => {
    if (!selectedChats.includes(availableRoom)) {
      setSelectedChats([...selectedChats, availableRoom]);
    } else {
      setSelectedChats(selectedChats.filter(room => room !== availableRoom));
    }
  };

  const sendMessage = () => {
    onSendMessage(selectedChats);
  };

  const updatePostText = (text) => {
    if (text.length <= 150) {
      setPostText(text);
    }
  };

  const createNewPost = () => {
    onCreateNewPost(postText);
  };
 
  const setAsProfilePicture = () => {
    onSetNewProfilePicture();
  };

  const changeIsSetAsProfilePictureButtonPressed = () => {
      const boolean = !isSetAsProfilePictureButtonPressed;
      onChangeIsSetAsProfilePictureButtonPressed(boolean);
      if(boolean) {
        onSelectCropImage(true);
      }
  }

  const onSelectCropImage = (b, serverId) => {
    handleSelectCropImage(b, serverId);
  }

  const setAsServerPicture = () => {
    console.log(Object.keys(changeServerImageServer)[0]);
    onChangeServerImage(Object.keys(changeServerImageServer)[0]);
  };

  const renderActionButton = () => {
    let actionText = "";
    let onPressActions = [];
  
    if(isChangeServerPictureButtonPressed) {
      if(selectedChats.length) {
        actionText = isChangeServerPictureButtonPressed ? "Set and send image!" : "Set as server image!";
        onPressActions.push(setAsServerPicture);
      } else {
        actionText = "Set as server image!";
        onPressActions.push(setAsServerPicture);
      }
    }

    if(isSetAsProfilePictureButtonPressed) {
      if(selectedChats.length) {
        actionText = isSetAsProfilePictureButtonPressed ? "Set and send image!" : "Set as profile picture!";
        onPressActions.push(setAsProfilePicture);
      } else {
        if(isChangeServerPictureButtonPressed && isSetAsProfilePictureButtonPressed) {
          actionText = "Set as profile and server picture!";
          onPressActions.push(setAsProfilePicture);
        } else {
          actionText = "Set as profile picture!";
          onPressActions.push(setAsProfilePicture);
        }
      }
    }

     if (isSetAsProfilePictureButtonPressed || isChangeServerPictureButtonPressed || isSetAsProfilePictureButtonPressed) {
      if (isCreateNewButtonPressed) {
        actionText = selectedChats.length ? "Set, send and create!" : "Set and create!";
        onPressActions.push(createNewPost);
      } 
      if (selectedChats.length) {
        onPressActions.push(sendMessage);
      }
    } else if (isCreateNewButtonPressed) {
      actionText = selectedChats.length ? "Send and create!" : "Create new moment";
      onPressActions.push(createNewPost);
  
      if (selectedChats.length) {
        onPressActions.unshift(sendMessage);
      }
    } else if (selectedChats.length) {
      actionText = "Send message";
      onPressActions.push(sendMessage);
    }

    if (onPressActions.length === 0) return null;
  
    onPressActions.push(closeRoomSelector);
  
    return (
      <TouchableOpacity
        style={[styles.sendbutton, actionText === "Set as profile picture" ? { bottom: 0 } : null]}
        onPress={() => onPressActions.forEach(action => action())}
      >
        <Text style={{color: "black"}}>
          {actionText} <FontAwesomeIcon icon={faPaperPlane} size={16} />
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={chatStyle}>
      <View style={styles.topBar}>
        <Text style={styles.yottaText}>{/* Yotta */}</Text>
      </View>
      <Text style={[headerStyle, {marginBottom: 15}]}>Create!</Text>
      <TouchableOpacity
        style={[
          createNewPostContainerStyle,
          isCreateNewButtonPressed ? {backgroundColor: fadedStyle} : {},
        ]}
        onPress={() => {
          setIsCreateNewButtonPressed(prev => !prev);
        }}>
        <View style={styles.actionIconContainer}>
          <FontAwesomeIcon
            style={styles.squareIcon}
            icon={faSquare}
            size={48}
            color="black"
          />
          <View style={styles.actionIconContainerCenter}>
            <FontAwesomeIcon
              style={styles.cameraIcon}
              icon={faPaperPlane}
              size={18}
              color="white"
            />
          </View>
        </View>
        <Text style={postTextStyle}>Create a new moment</Text>
        <View style={[styles.checkMark]}>
          {isCreateNewButtonPressed ? (
            <FontAwesomeIcon icon={faCheckCircle} size={24} color={checkMarkStyle}/>
          ) : (
            <></>
          )}
        </View>
      </TouchableOpacity>
      {isCreateNewButtonPressed && (
        <View style={[styles.postCaptionTextInputContainer, {height: inputHeight}]}>
          <TextInput style={[styles.postCaptionTextInput, {height: inputHeight - 5}]}
            placeholder='Something to go with the post..?'
            placeholderTextColor="gray"
            value={postText}
            onChangeText={updatePostText} 
            multiline={true}
            onContentSizeChange={(event) => {
              const newHeight = Math.min(Math.max(50, event.nativeEvent.contentSize.height), 120);
              setInputHeight(newHeight);
            }}
          />
        </View>
      )}
      {!isFirstMediaVideo && (
        <TouchableOpacity
          style={[
            createNewPostContainerStyle,
            isSetAsProfilePictureButtonPressed ? {backgroundColor: fadedStyle} : {},
          ]}
          onPress={() => {
            changeIsSetAsProfilePictureButtonPressed();
          }}>
          <View style={styles.actionIconContainer}>
            <FontAwesomeIcon
              style={styles.squareIcon}
              icon={faSquare}
              size={48}
              color="black"
            />
            <View style={styles.actionIconContainerCenter}>
              <FontAwesomeIcon
                style={styles.cameraIcon}
                icon={faCamera}
                size={18}
                color="white"
              />
            </View>
          </View>
          <Text style={postTextStyle}>
            Set as profile picture
          </Text>
          <View style={[styles.checkMark]}>
            {isSetAsProfilePictureButtonPressed ? (
              <FontAwesomeIcon icon={faCheckCircle} size={24} color={checkMarkStyle}/>
            ) : (
              <></>
            )}
          </View>
        </TouchableOpacity>
      )}
      {Object.values(changeServerImageServer).length !== 0 &&
        !isFirstMediaVideo && (
          <>
            {/* Object.values(changeServerImageServer).length !== 0 */}
            <TouchableOpacity
              style={[
                createNewPostContainerStyle,
                isChangeServerPictureButtonPressed ? {backgroundColor: fadedStyle}: {},
              ]}
              onPress={() => {
                setIsChangeServerPictureButtonPressed(prev => !prev);
                onSelectCropImage(false, Object.keys(changeServerImageServer)[0]);
              }}>
              <View style={styles.actionIconContainer}>
                <FontAwesomeIcon
                  style={styles.squareIcon}
                  icon={faSquare}
                  size={48}
                  color="black"
                />
                <View style={styles.actionIconContainerCenter}>
                  <FontAwesomeIcon
                    style={styles.cameraIcon}
                    icon={faServer}
                    size={24}
                    color="white"
                  />
                </View>
              </View>
              <Text style={postTextStyle}>
                Change server image to
              </Text>
              <Text style={postTextStyle}>
                {Object.values(changeServerImageServer)[0]}
              </Text>
              <View style={[styles.checkMark]}>
                {isChangeServerPictureButtonPressed ? (
                  <FontAwesomeIcon icon={faCheckCircle} size={24} color={checkMarkStyle}/>
                ) : (
                  <></>
                )}
              </View>
            </TouchableOpacity>
          </>
        )}
      <Text style={headerStyle}>Send to</Text>
      <View style={styles.serverIconContainer}>
        <View>
          {availableRooms?.map((availableRoom, index) => {
            const recent_message = serverRecentMessage[availableRoom]
              ? serverRecentMessage[availableRoom]
              : 'Nothing new yet...';
            return (
              <TouchableOpacity
                key={index}
                style={[
                  iconTextContainerStyle,
                  {
                    backgroundColor: selectedChats.includes(availableRoom)
                      ? fadedStyle
                      : 'transparent',
                    /*     borderRadius: selectedChats.includes(availableRoom) ? 8 : 0, */
                  },
                ]}
                onPress={() => handleSelectChat(availableRoom)}>
                <UserIcon
                  username={availableRoomsNames[index]}
                  serverId={availableRoom}
                  ordererUsername={username}
                  isDm={unfilteredServerNames.includes(
                    availableRoomsNames[index],
                  )}
                />
                {/*                 <FontAwesomeIcon
                  style={styles.serverIcon}
                  icon={faSquare}
                  size={48}
                  color="black"
                /> */}
                {/*   <Text style={styles.iconText}>
                  {Object.keys(newRoomNames).find(
                    key =>
                      key === availableRoomsNames[index] &&
                      newRoomNames[key] === null,
                  )
                    ? availableRoomsNames[index] &&
                      availableRoomsNames[index].substring(0, 3) +
                        (availableRoomsNames[index].length > 3 ? '...' : '')
                    : availableRoomsNames[index] &&
                      availableRoomsNames[index].substring(0, 3) +
                        (availableRoomsNames[index].length > 3 ? '...' : '')}
                </Text> */}
                <View>
                  <View style={[styles.textSmallNameContainer]}>
                    <Text style={textSmallMessageStyle}>
                    {availableRoomsNames[index].startsWith("DM/") 
                      ? (() => {
                          const parts = availableRoomsNames[index].split("/");
                          const fname = parts[1];
                          const sname = parts[2];
                          return username === fname ? sname : fname;
                        })()
                      : availableRoomsNames[index]
                    }
                    </Text>
                  </View>
                  <View style={[styles.textSmallNameContainer]}>
                    <Text style={textSmallMessageStyle}>
                      {recent_message.length < 30
                        ? recent_message
                        : recent_message.substring(0, 27) + '...'}
                    </Text>
                  </View>
                </View>
                <View style={[styles.checkMark]}>
                  {selectedChats.includes(availableRoom) ? (
                    <FontAwesomeIcon icon={faCheckCircle} size={24} color={checkMarkStyle}/>
                  ) : (
                    <></>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      {selectedChats.length !== 0 ||
      isCreateNewButtonPressed ||
      isChangeServerPictureButtonPressed ||
      isSetAsProfilePictureButtonPressed ? (
        <View style={styles.sendbuttonContainer}>{renderActionButton()}</View>
      ) : (
        <></>
      )}
    </View>
  );
};

export default ListOfChats;
