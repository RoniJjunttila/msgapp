// @ts-nocheck
import React, {useEffect, useState, useMemo, useContext, useRef} from 'react';
import {
  View,
  Text,
  Image,
  TouchableWithoutFeedback,
  Linking,
  FlatList,
  Dimensions,
  Alert,
  Button
} from 'react-native';
import Video from 'react-native-video';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import styles from './styles/MessageListStyles';
import {AppContext} from '../AppContext';
import {
  faCircleNotch,
  faInfo,
  faInfoCircle,
  faPlus,
  faSmile,
} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {themeColors} from './styles/ThemeColorSelector';
import {ScrollView, TouchableOpacity} from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';

/* bottom spacer, on se nurkan poistaja */

const MessageListItem = ({
  message,
  nextMessage,
  previousMessage,
  currentImageData,
  toggleImageVisibility,
  username,
  index,
  messageContainer,
  messageTextContainer,
  messageText,
  messageInfo,
  imageUsername,
  bottomSpacer,
  replayedMessages,
  handleChangeShowLongPressWindowItemId,
  handleMessageReactionPressed,
  showLongPressWindowItemId,
  onJumpToRepliedMessage,
  isSubMenuVisible,
  onShowMoreEmojiesPressed,
  recentEmojies,
  onRemoveReaction,
  onAddQuickReaction,
  onChangeShowQuickReaction,
  unSeenMessageCount,
  getItemPosition,
  itemRefs,
  post,
  currentServerName
}) => {
  //poista toggleimageVisi
  const {theme} = useContext(AppContext);
  const [isImageVisible, setImageVisibility] = useState(false); //pitäs poistaa?
  const timestamp = new Date(message.timestamp);

  const hour = timestamp.getHours().toString().padStart(2, '0');
  const minute = timestamp.getMinutes().toString().padStart(2, '0');
  const day = timestamp.getDate();
  const month = timestamp.getMonth() + 1;
  const year = timestamp.getFullYear();
  const time = `${hour}:${minute}`;
  const formattedDate = `${day}.${month}.${year} ${hour}:${minute}`;
  const [errorImages, setErrorImages] = useState([]);
  const [loadedImages, setLoadedImages] = useState([]);
  const filterReply = replayedMessages.filter(
    msg => msg['id'] === message?.replyMessageId,
  );
  const replyMessage = filterReply.length !== 0 ? filterReply[0]['text'] : null;
  const replyUsername =
    filterReply.length !== 0 ? filterReply[0]['username'] : null;
  const repliedTextStyle = [
    {color: themeColors[theme]?.textColor},
    styles.repliedText,
  ];

  const handleImageError = index => {
    setErrorImages(prevErrors => [...prevErrors, index]);
  };

  const rotate = useSharedValue(0);

  //console.log(message.user !== username) tällä vois estää oman reaktion omaan viestiin

  //console.log(mess)

  useEffect(() => {
    rotate.value = withRepeat(
      withTiming(360, {
        duration: 1000,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, []);

  const animatedRollStyle = useAnimatedStyle(() => ({
    transform: [{rotate: `${rotate.value}deg`}],
  }));

  const messageBorderColor = useMemo(() => {
    const messageUsername = message.user.includes('(')
      ? message.user.split(' ')[0]
      : message.user;
    return username === messageUsername
      ? 'rgba(258,128,132,1)'
      : 'rgba(233,253,128,1)';
  }, [username, message.user]);

  const messagePosition = useMemo(() => {
    const messageUsername = message.user.includes('(')
      ? message.user.split(' ')[0]
      : message.user;
    return username === messageUsername
      ? {paddingLeft: 0, marginLeft: '10%'}
      : {paddingRight: 0, marginRight: '0%'};
  }, [username, message.user]);

  const messageTextBoxBorderColor = useMemo(() => {
    const messageUsername = message.user.includes('(')
      ? message.user.split(' ')[0]
      : message.user;
    return username === messageUsername
      ? {
          borderColor: 'rgba(258,128,132,1)',
        }
      : {
          borderColor: 'rgba(233,253,128,1)',
        };
  }, [username, message.user]);

  const videoPositionCorrector = useMemo(() => {
    const messageUsername = message.user.includes('(')
      ? message.user.split(' ')[0]
      : message.user;
    return username === messageUsername
      ? {
          left: '5%',
        }
      : {
          right: '5%',
        };
  }, [username, message.user]);

  const groupSameUserMessages = useMemo(() => {

    if (!nextMessage || nextMessage.timestamp === null) {
      return false;
    }

    if (message.user !== nextMessage.user) {
      return false;
    }

    if(message.bReply) {
      return false;
    }

    const newestMessageDate = new Date(message.timestamp);
    const nextMessageDate = new Date(nextMessage.timestamp);

    const isSameMinute =
      newestMessageDate.getUTCFullYear() === nextMessageDate.getUTCFullYear() &&
      newestMessageDate.getUTCMonth() === nextMessageDate.getUTCMonth() &&
      newestMessageDate.getUTCDate() === nextMessageDate.getUTCDate() &&
      newestMessageDate.getUTCHours() === nextMessageDate.getUTCHours() &&
      newestMessageDate.getUTCMinutes() === nextMessageDate.getUTCMinutes();

    if (isSameMinute && (previousMessage?.bReply)) {
      return true;
    }

    return false;
  }, [message, nextMessage]);

  const groupSameUserMessagesLastMessage = useMemo(() => {
    if (!previousMessage || previousMessage.timestamp === null) {
      return false;
    }
   
    if (message.user !== nextMessage?.user && !nextMessage?.bReply && message.user !== previousMessage.user) {
      return false;
    }

    if(message.bReply) {
      return false;
    }

    const newestMessageDate = new Date(message.timestamp);
    const previousMessageDate = new Date(previousMessage.timestamp);

    const isSameMinute =
      newestMessageDate.getUTCFullYear() ===
        previousMessageDate.getUTCFullYear() &&
      newestMessageDate.getUTCMonth() === previousMessageDate.getUTCMonth() &&
      newestMessageDate.getUTCDate() === previousMessageDate.getUTCDate() &&
      newestMessageDate.getUTCHours() === previousMessageDate.getUTCHours() &&
      newestMessageDate.getUTCMinutes() === previousMessageDate.getUTCMinutes();
    return isSameMinute;
  }, [message, previousMessage]);

  //const actionsContainerStyle = [styles.actionsContainer, !groupSameUserMessages ? { paddingBottom: 25 } : { height: 60, paddingTop: 35}];
  const iconColor = themeColors[theme]?.textColor;

  const onLongPressMessage = () => {
    handleChangeShowLongPressWindowItemId(index);
    onChangeShowQuickReaction(true, message);
    //setShowQuickReaction(false);
  };



/*   const onMessageOnActionPressed = (message, action) => {
    if (action === 'exit') {
      handleChangeShowLongPressWindowItemId(null);
    }
    if (action === 'reactions') {
      setShowQuickReaction(true);
    }
    if (action === 'info') {
      setShowQuickReaction(false);
    }
    handleMessageActionPressed(message, action);
  }; */

/*   const onMessageReactionPressed = (message, reaction) => {
    handleMessageReactionPressed(message, reaction);
  }; */

  const jumpToRepliedMessage = () => {
    onJumpToRepliedMessage(filterReply);
  };

  const openUrl = async url => {
    try {
      const supported = await Linking.canOpenURL(url);
      console.log(`URL: ${url}, Supported: ${supported}`);
      if (supported) {
        await Linking.openURL(url);
      } else {
        console.log(`Cannot open URL: ${url}`);
      }
    } catch (error) {
      console.log('Error', `An error occurred: ${error.message}`);
    }
  };

  const pressTimeout = useRef(null);
  const pressStartTime = useRef(null);

  const handlePressImage = () => {
   // console.log("asdasdasd  ", showLongPressWindowItemId !== index);
    if (!errorImages.includes(index)) { // && showLongPressWindowItemId !== index
      currentImageData(message);
      setImageVisibility(!isImageVisible);
      toggleImageVisibility(isImageVisible);
    }
  };

  const onPressInImage = () => {
    pressStartTime.current = Date.now(); 
    pressTimeout.current = setTimeout(() => {
      console.log("Long Press Detected");
    }, 500); 
  };
  
  const onPressOutImage = (messageId) => {
    clearTimeout(pressTimeout.current); 
    const pressDuration = Date.now() - pressStartTime.current;
    
    if (pressDuration < 100) {
      handlePressImage();
    }
  };

  const showMoreEmojiesPressed = messsage => {
    onShowMoreEmojiesPressed(messsage);
  };

  const handleRemoveReaction = (reaction) => {
    onRemoveReaction(message, reaction);
  };

  const handleAddQuickReaction = (reaction) => {
    onAddQuickReaction(message, reaction);
  };

  const userIndex = post.findIndex(user => Object.keys(user)[0] === currentServerName);
  let userPosts = post[userIndex] && Object.values(post[userIndex])[0];
  let fallbackIndex = post.findIndex(user => Object.keys(user)[0] === username);
  let fallbackPosts = fallbackIndex !== -1 && post[fallbackIndex] && Object.values(post[fallbackIndex])[0];
  const postWithMessage = userPosts ? userPosts.find(p => p._id === message.post) : fallbackPosts ? fallbackPosts.find(p => p._id === message.post) : null 

  return (
    <View
      ref={ref => {
        if (ref) itemRefs.current[message._id] = ref;
      }}
      onLayout={() => {
        const ref = itemRefs.current[message._id];
        //  console.log("Ref for item", message._id, ref);

        if (ref) {
          ref.measure((x, y, width, height, pageX, pageY) => {
            //     console.log(`Item ${message._id} position: X=${pageX}, Y=${pageY}`);
          });
        }
      }}>
      {unSeenMessageCount === index + 1 && unSeenMessageCount > 1 && (
        <View
          style={[
            {width: '100%', justifyContent: 'center'},
            groupSameUserMessagesLastMessage
              ? {marginBottom: 8}
              : {margin: 10, padding: 15},
          ]}>
          <Text style={{color: 'black', textAlign: 'center'}}>
            #### Unread message ####
          </Text>
        </View>
      )}
      {message?.bReply &&
      typeof message?.post === 'string' &&
      postWithMessage ? (
        postWithMessage?.isTextPost ? (
          <>
            <View style={{flexDirection: 'row'}}>
              <View
                style={{
                  backgroundColor: 'black',
                  height: 200,
                  width: Dimensions.get('window').width,
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  marginBottom: 5,
                  alignItems: 'center', 
                }}>
                <View style={{width: "98%"}}>
                  <View
                    style={[
                      {
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        padding: 5,
                        borderWidth: 0.7,
                        borderRadius: 5,
                        borderBottomRightRadius: 0,
                        width: '92%',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderColor: themeColors[theme]?.backgroundColor,
                      },
                    ]}>
                    <Text
                      style={{
                        left: 4,
                        paddingRight: 4,
                        fontSize: 16,
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                      {postWithMessage?.user?.[0]?.username ??
                        postWithMessage?.username}
                    </Text>
                    <Text
                      style={{
                        paddingRight: 4,
                        fontSize: 16,
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                      Posted @
                    </Text>
                  </View>
                  <View
                    style={{
                      top: 104,
                      transform: [{rotateZ: '90deg'}],
                      alignSelf: 'flex-end',
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      position: 'relative',
                      borderWidth: 0.7,
                      width: 55,
                      height: 35,
                      borderTopRightRadius: 5,
                      borderBottomRightRadius: 5,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    <View
                      style={{
                        borderColor: themeColors[theme]?.backgroundColor,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        position: 'relative',
                        borderWidth: 0.7,
                        width: 150,
                        height: 35,
                        borderTopRightRadius: 5,
                        borderBottomRightRadius: 5,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                      <Text
                        style={{
                          color: 'white',
                          fontSize: 16,
                          color: 'white',
                          fontWeight: 'bold',
                        }}>
                        {new Date(postWithMessage.timestamp).getUTCHours() < 10 ? "0" + new Date(postWithMessage.timestamp).getUTCHours() : new Date(postWithMessage.timestamp).getUTCHours()}:
                        {new Date(postWithMessage.timestamp).getUTCMinutes() < 10 ? "0" + new Date(postWithMessage.timestamp).getUTCMinutes() : new Date(postWithMessage.timestamp).getUTCMinutes()}{' '}
                        {new Date(postWithMessage.timestamp).getUTCDate()}.
                        {new Date(postWithMessage.timestamp).getUTCMonth() + 1}.
                        {new Date(postWithMessage.timestamp).getFullYear()}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={{
                      width: '75%',
                      right: 20,
                      height: 'auto',
                      alignSelf: 'center',
                      borderRadius: 5,
                      borderWidth: 0.7,
                      top: 15,
                    }}>
                    <View>
                      <Text style={{color: 'white'}}>{postWithMessage.text}</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={{height: 200, right: 0}}></View>
            </View>

            <View style={{left: 10}}>
              <TouchableOpacity
                onPress={() => onLongPressMessage(message)}
                style={[
                  messageTextContainer,
                  {borderBottomWidth: 0.5, borderLeftWidth: 0},
                ]}>
                <View style={{borderLeftWidth: 0.7, top: 10}}>
                  <View style={{bottom: 13}}>
                    <Text
                      style={[
                        messageInfo,
                        {paddingTop: 15},
                        {borderColor: messageBorderColor},
                        message._id.startsWith('undefined')
                          ? {backgroundColor: 'rgba(255,0,0,0.6)'}
                          : {
                              backgroundColor: 'transparent',
                              color: themeColors[theme]?.headerColor,
                            },
                      ]}>
                      {groupSameUserMessages
                        ? ''
                        : `${message.user} replied to post - `}
                      <Text
                        style={[
                          styles.messageTimestamp,
                          message._id.startsWith('undefined')
                            ? {color: 'black'}
                            : {},
                        ]}>
                        {day === new Date().getDate() &&
                        month === new Date().getMonth() + 1 &&
                        year === new Date().getFullYear()
                          ? `today at ${time}`
                          : day === new Date().getDate() - 1 &&
                            month === new Date().getMonth() + 1 &&
                            year === new Date().getFullYear()
                          ? `yesterday at ${time}`
                          : formattedDate}
                        {message._id.startsWith('undefined')
                          ? ' send failed'
                          : ''}
                      </Text>
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    messageText,
                    {marginBottom: 10},
                    messageTextBoxBorderColor,
                  ]}>
                  {message.text}
                </Text>
              </TouchableOpacity>

              <View
                style={
                  !groupSameUserMessagesLastMessage
                    ? [
                        bottomSpacer,
                        message?.reactions &&
                          message?.reactions?.length !== 0 && {
                            paddingBottom: 40,
                          },
                      ]
                    : message?.reactions?.length !== 0 ||
                      (undefined && {paddingBottom: 45})
                }
              />
              <View style={{bottom: 40}}>
                <View
                  style={{
                    position: 'absolute',
                    left: 10,
                    flexDirection: 'row',
                  }}>
                  {message.reactions?.map((reaction, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? handleRemoveReaction(reaction.emoji)
                          : handleAddQuickReaction(reaction.emoji);
                      }}
                      style={{
                        padding: 6,
                        marginHorizontal: 5,
                        backgroundColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'rgba(254,128,132,1)'
                          : 'rgba(254,128,132,0.8)',
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'black'
                          : 'transparent',
                        elevation: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 2
                          : 0,
                      }}>
                      <View style={{flexDirection: 'row'}}>
                        <Text style={{color: 'white'}}>{reaction.emoji}</Text>
                        <Text style={{color: 'white', paddingLeft: 5}}>
                          {reaction.count}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                  {message.reactions &&
                    message.reactions?.length !== 0 &&
                    message.reactions?.length < 5 && (
                      <TouchableOpacity
                        style={{
                          padding: 8,
                          marginHorizontal: 5,
                          backgroundColor: 'rgba(254,128,132,1)',
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: 'transparent',
                        }}
                        onPress={() => showMoreEmojiesPressed(message)}>
                        <FontAwesomeIcon icon={faPlus} size={16} />
                      </TouchableOpacity>
                    )}
                </View>
              </View>

              {/*   <View style={bottomSpacer}/>  */}
            </View>
          </>
        ) : (
          <>
            <View
              style={{
                top: 0,
                marginBottom: 5,
                display: 'flex',
                alignItems: 'center',
                width: Dimensions.get('window').width * 1.2 /* 95% this sets width of the post*/,
                height: Dimensions.get('screen').height / 1.4,
                padding: 10,
                top: 10,
                marginBottom: 10,
                backgroundColor: 'black',
                elevation: 3,
                shadowColor: '#000',
                shadowOffset: {width: 0, height: 2},
                shadowOpacity: 0.3,
                shadowRadius: 4,
                justifyContent: 'center',
                alignSelf: 'center',
              }}>
              <View style={{width: "80%", right: 0}}>
                <View
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                  }}>
                  {postWithMessage._id !== undefined ? ( ///id needed
                    <>
                      <View
                        style={{
                          flex: 1,
                          height: 600,
                          width: '100%',
                          justifyContent: 'center',
                          alignItems: 'center',
                          position: 'absolute',
                          zIndex: 0,
                          top: 0,
                        }}>
                        <Animated.View
                          style={[
                            {
                              width: 50,
                              height: 50,
                              alignItems: 'center',
                              justifyContent: 'center',
                            },
                            animatedRollStyle,
                          ]}>
                          <FontAwesomeIcon
                            icon={faCircleNotch}
                            size={24}
                            color="white"
                          />
                        </Animated.View>
                      </View>
                      {postWithMessage.isVideo ? (
                        <Video
                          paused={true}
                          source={{uri: `${postWithMessage.media}`}} /////////////tää puuttuuu
                          style={{
                            borderRadius: 10,
                            overflow: 'hidden',
                            height: '100%',
                            width: '100%',
                          }}
                          resizeMode="cover"
                          repeat={false}
                          playInBackground={true}
                          disableFocus={true}
                          onError={() => handleImageError(postWithMessage._id)}
                        />
                      ) : (
                        <View
                          style={{
                            height: '90%',
                            width: '100%',
                            position: 'relative',
                            overflow: 'hidden',
                            borderRadius: 10,
                            borderWidth: 1,
                          }}>
                          <FastImage
                            style={{
                              position: 'absolute',
                              top: '20%',
                              left: 0,
                              bottom: 0,
                              right: 0,
                              width: '100%',
                              height: '100%',
                              transform: [{scale: 1.4}],
                            }}
                            source={{
                              uri: postWithMessage.media,
                              priority: FastImage.priority.high,
                              cache: FastImage.cacheControl.immutable,
                            }}
                            onError={() => handleImageError(postWithMessage._id)}
                            resizeMode={FastImage.resizeMode.contain}
                          />
                        </View>
                      )}
                    </>
                  ) : null}
                  <View
                    style={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      padding: 5,
                      borderWidth: 0.7,
                      borderRadius: 5,
                      borderBottomRightRadius: 0,
                    }}>
                    <Text
                      style={{
                        right: 4,
                        paddingLeft: 4,
                        fontSize: 16,
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                      {postWithMessage.user[0].username} @
                    </Text>
                  </View>
                  <View
                  style={{
                    position: 'absolute',
                    top: 15,
                    right: 3,
                    flex: 1,
                    width: 50,
                    height: 200,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <View
                    style={{
                      transform: [{rotateZ: '90deg'}],
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      position: 'relative',
                      borderWidth: 0.7,
                      width: 140,
                      height: 35,
                      borderTopRightRadius: 5,
                      borderBottomRightRadius: 5,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    <Text
                      style={{
                        fontSize: 16,
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                      {new Date(postWithMessage.timestamp).getUTCDate()}.
                      {new Date(postWithMessage.timestamp).getUTCMonth() + 1}.
                      {new Date(postWithMessage.timestamp).getFullYear()}{' '}
                      {new Date(postWithMessage.timestamp).getUTCHours()}.
                      {new Date(postWithMessage.timestamp).getUTCMinutes()}
                    </Text>
                  </View>
                </View>
              </View>
              {postWithMessage.bTextExists && (
                <View
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    position: 'absolute',
                    bottom: 20,
                  }}>
                  <View
                    style={{
                      marginHorizontal: 20,
                      width: '90%',
                      height: '300%',
                      flex: 1,
                      bottom: 25,
                      justifyContent: 'flex-top',
                      alignItems: 'center',
                    }}>
                    <Text style={{color: 'white'}}>{postWithMessage.text}</Text>
                  </View>
                </View>
              )}
            </View>
            </View>
            <View style={{left: 10}}>
              <TouchableOpacity
                onPress={() => onLongPressMessage(message)}
                style={[
                  messageTextContainer,
                  {borderBottomWidth: 0.5, borderLeftWidth: 0},
                ]}>
                <View style={{borderLeftWidth: 0.7, top: 10}}>
                  <View style={{bottom: 13}}>
                    <Text
                      style={[
                        messageInfo,
                        {paddingTop: 15},
                        {borderColor: messageBorderColor},
                        message._id.startsWith('undefined')
                          ? {backgroundColor: 'rgba(255,0,0,0.6)'}
                          : {
                              backgroundColor: 'transparent',
                              color: themeColors[theme]?.headerColor,
                            },
                      ]}>
                      {groupSameUserMessages
                        ? ''
                        : `${message.user} replied to post - `}
                      <Text
                        style={[
                          styles.messageTimestamp,
                          message._id.startsWith('undefined')
                            ? {color: 'black'}
                            : {},
                        ]}>
                        {day === new Date().getDate() &&
                        month === new Date().getMonth() + 1 &&
                        year === new Date().getFullYear()
                          ? `today at ${time}`
                          : day === new Date().getDate() - 1 &&
                            month === new Date().getMonth() + 1 &&
                            year === new Date().getFullYear()
                          ? `yesterday at ${time}`
                          : formattedDate}
                        {message._id.startsWith('undefined')
                          ? ' send failed'
                          : ''}
                      </Text>
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    messageText,
                    {marginBottom: 10},
                    messageTextBoxBorderColor,
                  ]}>
                  {message.text}
                </Text>
              </TouchableOpacity>
              <View
                style={
                  !groupSameUserMessagesLastMessage
                    ? [
                        bottomSpacer,
                        message?.reactions &&
                          message?.reactions?.length !== 0 && {
                            paddingBottom: 40,
                          },
                      ]
                    : message?.reactions?.length !== 0 ||
                      (undefined && {paddingBottom: 45})
                }
              />
              <View style={{bottom: 40}}>
                <View
                  style={{
                    position: 'absolute',
                    left: 10,
                    flexDirection: 'row',
                  }}>
                  {message.reactions?.map((reaction, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? handleRemoveReaction(reaction.emoji)
                          : handleAddQuickReaction(reaction.emoji);
                      }}
                      style={{
                        padding: 6,
                        marginHorizontal: 5,
                        backgroundColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'rgba(254,128,132,1)'
                          : 'rgba(254,128,132,0.8)',
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'black'
                          : 'transparent',
                        elevation: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 2
                          : 0,
                      }}>
                      <View style={{flexDirection: 'row'}}>
                        <Text style={{color: 'white'}}>{reaction.emoji}</Text>
                        <Text style={{color: 'white', paddingLeft: 5}}>
                          {reaction.count}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                  {message.reactions &&
                    message.reactions?.length !== 0 &&
                    message.reactions?.length < 5 && (
                      <TouchableOpacity
                        style={{
                          padding: 8,
                          marginHorizontal: 5,
                          backgroundColor: 'rgba(254,128,132,1)',
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: 'transparent',
                        }}
                        onPress={() => showMoreEmojiesPressed(message)}>
                        <FontAwesomeIcon icon={faPlus} size={16} />
                      </TouchableOpacity>
                    )}
                </View>
              </View>

              {/* <View style={bottomSpacer}/> */}
            </View>
          </>
        )
      ) : (
        <View
          style={[
            messageContainer,
            message.bMediaExists && {width: 215},
            messagePosition,
            groupSameUserMessagesLastMessage
              ? {marginBottom: -25}
              : {marginBottom: 0},
          ]}>
          {!message.bMediaExists ? (
            <>
              {message.bReply /*  && !groupSameUserMessages */ && (
                <TouchableOpacity
                  onPress={jumpToRepliedMessage}
                  disabled={isSubMenuVisible}
                  style={{flexDirection: 'row'}}>
                  <Text style={[repliedTextStyle, {fontWeight: 400}]}>
                    {' '}
                    Replied to {replyUsername}
                  </Text>
                  <Text style={[repliedTextStyle, {fontWeight: 300}]}>
                    {' '}
                    -{' '}
                    {filterReply[0]?.bMediaExists
                      ? 'NvM'
                      : replyMessage?.length < 50
                      ? replyMessage
                      : replyMessage?.slice(0, 50)}
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onLongPress={() => onLongPressMessage(message)}
                disabled={isSubMenuVisible}
                style={[
                  messageTextContainer,
                  !groupSameUserMessagesLastMessage
                    ? {borderBottomWidth: 0.5, paddingBottom: 10}
                    : {},
                ]}>
                <Text
                  style={[
                    messageInfo,
                    {borderColor: messageBorderColor},
                    !groupSameUserMessages ? {borderBottomWidth: 0} : {},
                    message._id.startsWith('undefined')
                      ? {backgroundColor: 'rgba(255,0,0,0.6)'}
                      : {
                          backgroundColor: 'transparent',
                          color: themeColors[theme]?.headerColor,
                        },
                  ]}>
                  {groupSameUserMessages ? '' : `${message.user} - `}
                  <Text
                    style={[
                      styles.messageTimestamp,
                      message._id.startsWith('undefined')
                        ? {color: 'black'}
                        : {},
                    ]}>
                    {groupSameUserMessages
                      ? ''
                      : day === new Date().getDate() &&
                        month === new Date().getMonth() + 1 &&
                        year === new Date().getFullYear()
                      ? `today at ${time}`
                      : day === new Date().getDate() - 1 &&
                        month === new Date().getMonth() + 1 &&
                        year === new Date().getFullYear()
                      ? `yesterday at ${time}`
                      : formattedDate}
                    {message._id.startsWith('undefined') ? ' send failed' : ''}
                  </Text>
                </Text>
                {message.text?.startsWith('http') ||
                message.text?.startsWith('www') ? (
                  message.text?.includes('.gif') ? (
                    <FastImage
                      source={{uri: message.text}}
                      style={[
                        styles.image,
                        {height: 200, width: 200, left: 15},
                      ]}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  ) : (
                    <TouchableOpacity
                      onPress={() => openUrl(message.text)}
                      style={[
                        messageText,
                        messageTextBoxBorderColor,
                        !groupSameUserMessages ? {paddingBottom: 3} : {},
                        !groupSameUserMessagesLastMessage
                          ? {paddingBottom: 0}
                          : {},
                      ]}>
                      <Text style={{color: 'rgb(133, 176, 190)'}}>
                        {message.text}
                      </Text>
                    </TouchableOpacity>
                  )
                ) : (
                  <Text
                    style={[
                      messageText,
                      messageTextBoxBorderColor,
                      !groupSameUserMessages ? {paddingBottom: 3} : {},
                      !groupSameUserMessagesLastMessage
                        ? {paddingBottom: 0}
                        : {},
                    ]}>
                    {message.text}
                  </Text>
                )}
              </TouchableOpacity>
              <View
                style={
                  !groupSameUserMessagesLastMessage
                    ? [
                        bottomSpacer,
                        message?.reactions &&
                          message?.reactions?.length !== 0 && {
                            paddingBottom: 40,
                          },
                      ]
                    : message?.reactions?.length !== 0 ||
                      (undefined && {paddingBottom: 45})
                }
              />
              <View style={{bottom: 40}}>
                <View
                  style={{
                    position: 'absolute',
                    left: 10,
                    flexDirection: 'row',
                  }}>
                  {message.reactions?.map((reaction, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? handleRemoveReaction(reaction.emoji)
                          : handleAddQuickReaction(reaction.emoji);
                      }}
                      style={{
                        padding: 6,
                        marginHorizontal: 5,
                        backgroundColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'rgba(254,128,132,1)'
                          : 'rgba(254,128,132,0.8)',
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'black'
                          : 'transparent',
                        elevation: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 2
                          : 0,
                      }}>
                      <View style={{flexDirection: 'row'}}>
                        <Text style={{color: 'white'}}>{reaction.emoji}</Text>
                        <Text style={{color: 'white', paddingLeft: 5}}>
                          {reaction.count}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                  {message.reactions &&
                    message.reactions?.length !== 0 &&
                    message.reactions?.length < 5 && (
                      <TouchableOpacity
                        style={{
                          padding: 8,
                          marginHorizontal: 5,
                          backgroundColor: 'rgba(254,128,132,1)',
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: 'transparent',
                        }}
                        onPress={() => showMoreEmojiesPressed(message)}>
                        <FontAwesomeIcon icon={faPlus} size={16} />
                      </TouchableOpacity>
                    )}
                </View>
              </View>
            </>
          ) : (
            <View
              style={[
                styles.imageButtonContainer,
                username === message.user ? {left: -15} : {left: 15},
              ]}>
              <TouchableWithoutFeedback
                style={styles.messageImage}
                onLongPress={() => onLongPressMessage()}
                onPressIn={onPressInImage}
                onPressOut={() => onPressOutImage(message._id)}>
                <View
                  style={[
                    styles.messageImageContainer,
                    message.media ? videoPositionCorrector : '',
                  ]}>
                  <View style={{flexDirection: 'row', top: 1}}>
                    <Text style={imageUsername}>{message.user} - </Text>
                    <Text style={styles.timeInfo}>
                      {day === new Date().getDate() &&
                      month === new Date().getMonth() + 1 &&
                      year === new Date().getFullYear()
                        ? `today at ${time}`
                        : day === new Date().getDate() - 1 &&
                          month === new Date().getMonth() + 1 &&
                          year === new Date().getFullYear()
                        ? `yesterday at ${time}`
                        : formattedDate}
                    </Text>
                  </View>
                  <View style={{display: 'flex'}}>
                    <View
                      style={{
                        flex: 1,
                        height: 350,
                        width: '70%',
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: 'absolute',
                        zIndex: 0,
                      }}>
                      {loadedImages && loadedImages.includes(index) && (
                        <Animated.View
                          style={[
                            {
                              width: 50,
                              height: 50,
                              alignItems: 'center',
                              justifyContent: 'center',
                            },
                            animatedRollStyle,
                          ]}>
                          <FontAwesomeIcon
                            icon={faCircleNotch}
                            size={24}
                            color="black"
                          />
                        </Animated.View>
                      )}
                    </View>
                    {message.media.includes('.mp4') ? (
                      !errorImages.includes(index) ? (
                        <View style={styles.videoContainer}>
                          <Video
                            source={{uri: message.media}}
                            style={styles.video}
                            resizeMode="contain"
                            repeat={true}
                            onError={() => handleImageError(index)}
                            onLoadEnd={() =>
                              setLoadedImages(prev => [...prev, index])
                            }
                          />
                        </View>
                      ) : (
                        <View style={styles.errorImage}>
                          <Text style={styles.errorText}>
                            Error loading (X_x)
                          </Text>
                          {/* <Text style={styles.errorText}>or media was deleted</Text> */}
                        </View>
                      )
                    ) : (
                      <>
                        {message?.loading ? (
                          <View style={styles.errorImage}>
                            <Text style={styles.errorText}>Loading ZzzZzz</Text>
                          </View>
                        ) : !errorImages.includes(index) ? (
                          <FastImage
                            style={styles.image}
                            source={{
                              uri: message.media,
                              priority: FastImage.priority.normal,
                              cache: FastImage.cacheControl.immutable,
                            }}
                            onError={() => handleImageError(index)}
                            onLoadEnd={() => {
                              setLoadedImages(prev =>
                                prev.includes(index) ? prev : [...prev, index],
                              );
                            }}
                            resizeMode={FastImage.resizeMode.cover}
                          />
                        ) : (
                          <View style={styles.errorImage}>
                            <Text style={styles.errorText}>
                              Error loading (X_x)
                            </Text>
                          </View>
                        )}
                      </>
                    )}
                  </View>
                </View>
              </TouchableWithoutFeedback>
              <View style={{bottom: 40}}>
                <View
                  style={{
                    position: 'absolute',
                    left: 10,
                    flexDirection: 'row',
                  }}>
                  {message.reactions?.map((reaction, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? handleRemoveReaction(reaction.emoji)
                          : handleAddQuickReaction(reaction.emoji);
                      }}
                      style={{
                        padding: 6,
                        marginHorizontal: 5,
                        backgroundColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'rgba(254,128,132,1)'
                          : 'rgba(254,128,132,0.8)',
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 'black'
                          : 'transparent',
                        elevation: message.reactions
                          ?.find(reacted => reacted.emoji === reaction.emoji)
                          .users.map(reaction => reaction.username)
                          .includes(username)
                          ? 2
                          : 0,
                      }}>
                      <Text style={{color: 'white'}}>{reaction.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                  {message.reactions &&
                    message.reactions?.length !== 0 &&
                    message.reactions?.length < 5 && (
                      <TouchableOpacity
                        style={{
                          padding: 8,
                          marginHorizontal: 5,
                          backgroundColor: 'rgba(254,128,132,1)',
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: 'transparent',
                        }}
                        onPress={() => showMoreEmojiesPressed(message)}>
                        <FontAwesomeIcon icon={faPlus} size={16} />
                      </TouchableOpacity>
                    )}
                </View>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const MessageList = ({
  messages,
  style,
  onHideNavigation,
  currentImage,
  isImageVisible,
  username,
  currentServerId,
  messageActionPressed,
  messageReactionPressed,
  showLongPressWindowItemId,
  handleShowLongPressWindowItemId,
  searchMessageTextResult,
  isSubMenuVisible,
  onPickedReactionSendReaction,
  onAddQuickReaction,
  onRemoveReaction,
  showUserDetailMenu,
  changeUserDetailMenuVisibility,
  updateCurrentlySelectedMessage,
  selectedMessage,
  showSingleMessageActionMenu,
  handleChangeSingleMessageActionMenuVisibility,
  showMoreEmojies,
  unreadMessageCounts,
  post,
  currentServerName,
  isAnimationRunning,
  setAnimationRunning
}) => {
  const {theme} = useContext(AppContext);

  useEffect(() => {
    onHideNavigation();
  }, []);

  const toggleImageVisibility = boolean => {
    if(isAnimationRunning) return;
    setAnimationRunning(true);
    isImageVisible(boolean);
  };

  const itemRefs = useRef({});

  const getItemPosition = (id) => {
    return new Promise((resolve) => {
      const ref = itemRefs.current[id];
    
      if (ref) {
        ref.measure((x, y, width, height, pageX, pageY) => {
      //    console.log(`Item ${id} position: X=${pageX}, Y=${pageY}`);
          resolve(pageY);
        });
      } else {
        resolve(null);
      }
    })
  };

  const handleImageChange = async (message) => {
    if(isAnimationRunning) return;
    const yLocation = await getItemPosition(message._id);
    const bSelf = message.user === username
    const data = {
      bSelf: bSelf,
      yLocation: yLocation,
      media: message.media,
    }
    currentImage(data);
  };

  const selectedRoom = messages ? messages.find(entry => entry[currentServerId]) : [];
  const filteredRoomMessages = selectedRoom
    ? searchMessageTextResult
      ? searchMessageTextResult
      : selectedRoom[currentServerId]
    : [];

  const sortedMessages = filteredRoomMessages?.length > 1 
  ? [...filteredRoomMessages].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) 
  : filteredRoomMessages;

  
  const translateX = useSharedValue(-250);
  const rotate = useSharedValue(0);
  const translateY = useSharedValue(-25);
  //const [selectedMessage, setQuickReactionMessage] = useState(false);
  const darkerR = Math.round(258 * 0.9);
  const darkerG = Math.round(128 * 0.9);
  const darkerB = Math.round(132 * 0.9);
  const darkerColor = `rgba(${darkerR},${darkerG},${darkerB},1)`;

  /*   useEffect(() => {
    const fetchUrl = async () => {
      try {
        const response = await fetch('https://www.youtube.com/');
        const data = await response.text();
        console.log(data)
      } catch(e) {
        console.log(e);
      }
    }

    fetchUrl();
  }, []) */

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

  const flatListRef = useRef(null);

  const jumpToIndex = index => {
    flatListRef.current?.scrollToIndex({
      animated: true,
      index: index,
    });
  };

  useEffect(() => {
    const serverIndex = Object.keys(unreadMessageCounts.current).findIndex(
      val => val === currentServerId,
    );
    const values = Object.values(unreadMessageCounts.current);
    const unSeenMessageCount = values[serverIndex];
  //  console.log("unSeenMessageCount ", unSeenMessageCount);
    if (unSeenMessageCount && unSeenMessageCount >= 10) {
      jumpToIndex(unSeenMessageCount);
    }
  }, []);

  const [recentEmojies, setRecentEmojies] = useState([]);

  useEffect(() => {
    const fetchRecentlyUsedEmojies = async () => {
      const emojies = await AsyncStorage.getItem('recentlyUsedEmojies');
      const parsedEmojies = emojies ? JSON.parse(emojies) : [];
      setRecentEmojies(parsedEmojies);
    };
    fetchRecentlyUsedEmojies();
  }, []);

  const handleMessageActionPressed = (action) => {
    if(action === 'delete') {
        Alert.alert(
          '',
          'Are you sure you want to delete message?',
          [
            { text: 'OK', onPress: () => [messageActionPressed(action), handleChangeSingleMessageActionMenuVisibility(false)]},
            { text: 'cancel'}
          ]
        );
    } else {
      messageActionPressed(action);
      handleChangeSingleMessageActionMenuVisibility(false);
    }
  };

  const handleMessageReactionPressed = (emoji) => {
    messageReactionPressed(emoji);
  };

  const backgroundColor = themeColors[theme]?.backgroundColor;
  const textColor = themeColors[theme]?.textColor;
  const borderColor = themeColors[theme]?.borderColor;

  const container = [{backgroundColor: backgroundColor}, styles.container];

  const emptyText = [{color: "black"}, styles.emptyText];

  const messageContainer = [
    {backgroundColor: backgroundColor},
    styles.messageContainer,
  ];

  const messageTextContainer = [
    {color: textColor},
    {borderColor: borderColor},
    styles.messageTextContainer,
  ];

  const messageText = [{color: textColor}, styles.messageText];

  const messageInfo = [{color: textColor}, styles.messageInfo];

  const imageUsername = [{color: textColor}, styles.imageUsername];

  //backgroundColor: theme === 'Dark' ? "black" : "rgba(233,253,128,1)", padding: 10, width: 10, left: -5, top: -12
  const bottomSpacer = [
    {backgroundColor: backgroundColor},
    styles.bottomSpacer,
  ];

  //backgroundColor: theme === 'Dark' ? "black" : "rgba(233,253,128,1)", width: "100%", height: 30, borderColor: "transparent", marginBottom: 5,  borderWidth: 1, borderColor: "black", borderTopWidth: 0, borderBottomLeftRadius: 32, borderBottomRightRadius: 32
  const bottomContainerCorners = [
    {backgroundColor: backgroundColor},
    styles.bottomContainerCorners,
  ];

  const onChangeShowLongPressWindowItemId = newId => {
    handleShowLongPressWindowItemId(newId);
  };

  const handleJumpToRepliedMessage = message => {
    const messageId = message[0].id;
    const index = sortedMessages.findIndex(
      message => message['_id'] === messageId,
    );
    jumpToIndex(index);
  };

  const handleToggleEmojiPicker = selectedEmoji => {
    if (selectedEmoji) {
      onPickedReactionSendReaction(selectedMessage, selectedEmoji);
    }
  };

  const handleOnAddQuickReaction = (message, reaction) => {
    onAddQuickReaction(message, reaction);
  };

  const handleRemoveReaction = (message, reaction) => {
    onRemoveReaction(message, reaction);
  };

  const openUserDetailMenu = async (show, bOpenReactions) => {
    changeUserDetailMenuVisibility(show, bOpenReactions, selectedMessage.user);
  };

  const changeSingleMessageActionMenuVisibility = (show) => {
    handleChangeSingleMessageActionMenuVisibility(show);
  }

  const handleChangeShowQuickReaction = (b, msg) => {
    handleChangeSingleMessageActionMenuVisibility(b);
    if (b) {
  //    setQuickReactionMessage(msg);
      updateCurrentlySelectedMessage(msg);
    }
  };
  

  const actionsContainerStyle = [
    styles.actionsContainer,
    {backgroundColor: darkerColor}
  ];

  const parentActionsContainerStyle = [
    styles.actionParentContainer,
  ];

  return messages && sortedMessages.length > 0 ? (
    <>
      {/*   {showEmojiPicker && (
        <EmojiPicker
          onCloseEmojiPicker={emoji => handleToggleEmojiPicker(emoji)}
        />
      )} */}
      {showSingleMessageActionMenu && (
        <>
         <View
        style={{
          width: '100%',
          height: Dimensions.get('window').height,
          position: 'absolute',
          backgroundColor: 'rgba(0,0,0,0.2)',
          top: 0,
          zIndex: 2,
        }}>
        <TouchableOpacity
          onPress={() => handleChangeSingleMessageActionMenuVisibility(false)}
          style={{
            width: '100%',
            height: '100%',
          }}></TouchableOpacity>
      </View>
        {/*        <View
        style={{
          width: '100%',
          height: 300,
          position: 'absolute',
          bottom: 50,
          backgroundColor: 'black',
          borderRadius: 10,
          padding: 15,
          shadowColor: '#000',
          shadowOffset: {width: 0, height: 3},
          shadowOpacity: 0.2,
          shadowRadius: 4,
          zIndex: 2,
        }}></View>  */}
        <View
          style={{
            width: '100%',
            height: 350,
            position: 'absolute',
            bottom: 20,
            backgroundColor: 'transparent',
            borderRadius: 10,
            padding: 15,
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 3},
            shadowOpacity: 0.2,
            shadowRadius: 4,
            zIndex: 2,
          }}>
          <View style={parentActionsContainerStyle}>
            <View style={actionsContainerStyle}>
            {!selectedMessage._id?.startsWith('message/id/') 
              ?
              <View style={{height: 50}}>
                <Text style={{alignSelf: "center", verticalAlign: "middle", height: "100%", color: "black"}}>Sending message...</Text> 
              </View>
              : 
              <>
                <TouchableOpacity
                  style={styles.reactionEmoji}
                  onPress={() => handleMessageReactionPressed(recentEmojies[recentEmojies.length -1] || '😍')}>
                  <Text style={styles.emojiText}>{recentEmojies[recentEmojies.length -1]}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reactionEmoji}
                  onPress={() => handleMessageReactionPressed(recentEmojies[recentEmojies.length -2] || '😭')}>
                  <Text style={styles.emojiText}>{recentEmojies[recentEmojies.length -2]}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reactionEmoji}
                  onPress={() => handleMessageReactionPressed(recentEmojies[recentEmojies.length -3] || '😂')}>
                  <Text style={styles.emojiText}>{recentEmojies[recentEmojies.length -3]}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reactionEmoji}
                  onPress={() => handleMessageReactionPressed(recentEmojies[recentEmojies.length -4] || '✅')}>
                  <Text style={styles.emojiText}>{recentEmojies[recentEmojies.length -4]}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reactionEmoji}
                  onPress={() => openUserDetailMenu(true, true)}>
                  <Text style={[styles.emojiText, {color: "white"}]}>+</Text>
                </TouchableOpacity>
              </>
              }
            </View>
          </View>

          <View
            style={{width: '100%', backgroundColor: darkerColor, marginBottom: 10, padding: 10, paddingVertical: 10, borderRadius: 8}}>
            {selectedMessage.bMediaExists ? (
              <Text
                style={{fontSize: 16, fontWeight: 'bold', color: "#000"}}>
                nvm
              </Text>
            ) : (
              <Text
                style={{fontSize: 16, fontWeight: 'bold', color: "#000"}}>
                {selectedMessage?.text?.length > 50 ? selectedMessage.text.slice(0,50) : selectedMessage.text}
              </Text>
            )}
          </View>

          <View style={{width: '100%', backgroundColor: darkerColor, padding: 10, borderRadius: 8}}>
            {[
              {
                label: 'View profile',
                action: () => openUserDetailMenu(true, false),
              },
              {
                label: 'Reply to message',
                action: () =>
                  handleMessageActionPressed('reply'),
              },
              {
                label: 'Edit message',
                action: () =>
                    handleMessageActionPressed('edit'),
              },
              {
                label: 'Delete message',
                action: () =>
                  handleMessageActionPressed('delete'),
              },
            ].map((item, index) => {
              if (item.label === 'Edit message' && selectedMessage.bMediaExists || item.label === 'Edit message' && selectedMessage.user !== username) {
                return null;
              }
              if (item.label === 'Delete message' && selectedMessage.user !== username) {
                return null;
              }
              if(item.label === 'Delete message' && !selectedMessage._id?.startsWith('message/id/')) {
                return null;
              }
              if(item.label === 'Edit message' && !selectedMessage._id?.startsWith('message/id/')) {
                return null;
              }
              return (
                <View key={index} style={{ width: "100%", marginBottom: 10 }}>
                  <TouchableOpacity
                    onPress={item.action}
                    style={{
                      paddingVertical: 10,
                      backgroundColor: 'rgba(255,128,132,1)', // Fixed invalid color
                      padding: 10,
                      borderRadius: 8,
                      elevation: 5,
                    }}>
                    <Text style={{ fontSize: 14, color: 'black' }}>{item.label}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>
        </>
      )}
      <FlatList
        data={sortedMessages}
        ref={flatListRef}
        renderItem={({item, index}) => (
          <MessageListItem
            message={item}
            nextMessage={
              index < sortedMessages.length - 1
                ? sortedMessages[index + 1]
                : null
            }
            previousMessage={index > 0 ? sortedMessages[index - 1] : null}
            index={index}
            messageContainer={messageContainer}
            messageTextContainer={messageTextContainer}
            messageText={messageText}
            messageInfo={messageInfo}
            imageUsername={imageUsername}
            bottomSpacer={bottomSpacer}
            currentImageData={handleImageChange}
            toggleImageVisibility={toggleImageVisibility}
            username={username}
            handleMessageReactionPressed={(message, action) =>
              handleMessageReactionPressed(message, action)
            }
            replayedMessages={filteredRoomMessages.map(message => ({
              id: message._id,
              text: message.text,
              username: message.user,
              bMediaExists: message.bMediaExists,
            }))}
            handleChangeShowLongPressWindowItemId={
              onChangeShowLongPressWindowItemId
            }
            showLongPressWindowItemId={showLongPressWindowItemId}
            onJumpToRepliedMessage={handleJumpToRepliedMessage}
            isSubMenuVisible={isSubMenuVisible}
            onShowMoreEmojiesPressed={message => [
              handleChangeSingleMessageActionMenuVisibility(true),
              showMoreEmojies(message),
              handleToggleEmojiPicker(),
            ]}
            onRemoveReaction={(message, reaction) =>
              handleRemoveReaction(message, reaction)
            }
            onAddQuickReaction={(message, reaction) =>
              handleOnAddQuickReaction(message, reaction)
            }
            onChangeShowQuickReaction={(b, msg) =>
              handleChangeShowQuickReaction(b, msg)
            }
            recentEmojies={recentEmojies}
            unSeenMessageCount={
                (() => {
                  const serverIndex = Object.keys(unreadMessageCounts.current).findIndex(
                    val => val === currentServerId
                  );
                  const values = Object.values(unreadMessageCounts.current);
                  return values[serverIndex] ?? 0;
                })()
              }
            post={post}
            currentServerName={currentServerName}
            getItemPosition={getItemPosition}
            itemRefs={itemRefs}
            keyExtractor={item => item._id.toString()}
            initialNumToRender={2}
            maxToRenderPerBatch={2}
            windowSize={1}
          />
        )}
        keyExtractor={(item, index) => index.toString()}
        inverted
        showsVerticalScrollIndicator={false}
        style={container}
        ListFooterComponent={<View style={{height: 50}}/>}
        getItemLayout={(data, index) => {
          const messageHeight = 40;
          const itemHeight = data[index].bMediaExists ? 350 : messageHeight;
          const offset = data
            .slice(0, index)
            .reduce(
              (sum, item) => sum + (item.bMediaExists ? 350 : messageHeight),
              0,
            );

          return {
            length: itemHeight,
            offset: offset,
            index,
          };
        }}
      />
      <View style={bottomContainerCorners} />
    </>
  ) : (
    <View
      style={[
        container,
        {
          borderBottomStartRadius: 32,
          borderBottomEndRadius: 32,
          borderWidth: 1,
          height: '99%',
          alignItems: 'center',
          alignContent: 'center',
        },
      ]}>
      <View style={styles.emptyContainer}>
        <Animated.View style={[styles.move, animatedMoveStyle]}>
          <Animated.Text style={[styles.roll, animatedRollStyle]}>
            #
          </Animated.Text>
        </Animated.View>
        <Text style={emptyText}>Bit quiet, eh?</Text>
      </View>
    </View>
  );
};

export default MessageList;
