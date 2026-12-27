// @ts-nocheck
import React, {
  useEffect,
  useState,
  useRef,
  useContext,
  useCallback,
  useMemo,
} from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Image,
  Keyboard,
  Dimensions
} from 'react-native';
import {AppContext} from '../AppContext';
import {
  faArrowUp,
  faCircleNotch,
  faReply,
  faX,
} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';
import Video from 'react-native-video';
import styles from './styles/HomeStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {themeColors} from './styles/ThemeColorSelector';
import FastImage from 'react-native-fast-image';

export default function SinglePost({
  post,
  username,
  chatName,
  getUserIdToken,
  reactedPosts,
  onLikeButtonPress,
  onDislikeButtonPressed,
  socket,
  errorImages,
  seenPosts,
  onUpdateErrorImages,
  onUpdateSeenPosts,
  onDeletePost,
  onUpdateMinimizedUserPost,
  serverId,
  serverName,
  onReplyButtonPressed,
  bFirstPostType
}) {
  const {theme} = useContext(AppContext);
  const postStyle = [
    {backgroundColor: themeColors[theme]?.backgroundColor},
    styles.post,
  ];
  const [isPaused, setIsPaused] = useState(true);
  const [currentVideoId, setCurrentVideoId] = useState(null);
  const videoRefs = useRef({});
  const rotate = useSharedValue(0);
  const lastTap = useRef(null);
  const lastTappedItem = useRef(null);
  const opacity = useSharedValue(0);
  const [currentPost, setCurrentPost] = useState(0);
  const screenHeight = Dimensions.get('screen').height;
  const postWithMediaHeight = screenHeight / 1.3;
  const postTextPostHeight = 270;
  const finalMinimizedHeight = 0;
  const mediaPostHeight = useSharedValue(postWithMediaHeight);
  const textPostHeight = useSharedValue(postTextPostHeight);
  
  const textPostAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: 
        currentPost === 0 && bFirstPostType ? 
        textPostHeight.value
        : mediaPostHeight.value,
    };
  });


  //    height: currentPost === 0 ? bFirstPostType ? postTextPostHeight : mediaPostHeight.value : mediaPostHeight.value,
  

  
  const fetchBlockedPost = async () => {
    return await AsyncStorage.getItem('blockedPosts');
  };

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 80,
  };

  const onViewableItemsChanged = useCallback(({viewableItems}) => {
    if (viewableItems.length > 0) {
      const visibleItem = viewableItems.find(item => item.item.isVideo);
      if (visibleItem) {
        setCurrentVideoId(visibleItem.item._id);
        setIsPaused(false);
      } else {
        setIsPaused(true);
      }
    }
  }, []);

  const animatedRollStyle = useAnimatedStyle(() => ({
    transform: [{rotate: `${rotate.value}deg`}],
  }));

  const handleImageError = (item) => {
    //onUpdateErrorImages(item); pois käytöstä koska antaa inf loop........
  };

  const handleUpdateSeenPosts = (id, username, bReset, bInsert) => { //id, username, false, false
    onUpdateSeenPosts(id, username, bReset, bInsert);
  }

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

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

  useEffect(() => {
    if(seenPosts.length === 0) {
      setCurrentPost(0);
    }

/*     const bMediaExists = true;
    handleExtendPost(bMediaExists) */
  }, [seenPosts])

  const pressTimeout = useRef(null);

  const handleChangePost = (id, username, filteredPosts, bNext) => {
    opacity.value = withSequence(
      withTiming(1, {duration: 500}),
      withTiming(0, {duration: 500}),
    );
    clearTimeout(pressTimeout.current);

    pressTimeout.current = setTimeout(() => {
      if (bNext) {
        handleUpdateSeenPosts(id, username, false, true);
        setCurrentPost(prev =>
          prev >= filteredPosts.length - 1 ? 0 : prev + 1,
        );
      } else {
        handleUpdateSeenPosts(id, username, false, false);
        setCurrentPost(prev =>
          prev === 0 ? filteredPosts.length - 1 : prev - 1,
        );
      }
    }, 200);

    const index = bNext ? currentPost >= filteredPosts.length ? 0 : currentPost + 1 : currentPost === 0 ? filteredPosts.length - 1 : currentPost - 1;
    const bNextHasMedia = filteredPosts[index]?.isTextPost;
    const bLastItem = bNext ? bNext && currentPost === filteredPosts.length - 1 : !bNext && currentPost === 1;
    const user = filteredPosts[0]?.user[0].username;
    handleOnContentChangeSize(bNextHasMedia, bLastItem, user);
  };

  const handleHidePostButtonPressed = async postId => {
    onDeletePost(postId, chatName);
    const fetchedBlockedPosts = await fetchBlockedPost();
    const blockedPostsParsed = JSON.parse(fetchedBlockedPosts);
    const blockedPosts = blockedPostsParsed ? blockedPostsParsed : [];
    const updatedBlockedPosts = [...blockedPosts, postId];
    await AsyncStorage.setItem('blockedPosts', JSON.stringify(updatedBlockedPosts));
  };


/*   const height = useSharedValue(postWithMediaHeight);

  const postAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: height.value,
    };
  });
 */
  const [bShowOnImageContainers, setBshowOnImageContainer] = useState(true);
  const [bShowOnImageButtons, setBshowOnImageButtons] = useState(true);
  const [bShowOnTextButtons, setBshowOnTextButtons] = useState(true);

  const handleMinimizeButtonPressed = (bMediaExists, user, index) => {
    setBshowOnImageContainer(false);
    setBshowOnTextButtons(false);

    if(bMediaExists || (index !== 0 && !bMediaExists)) {
      mediaPostHeight.value = withTiming(finalMinimizedHeight, {
        duration: 350,
      }, () => {runOnJS(onUpdateMinimizedUserPost)(user)});
    } else {
      textPostHeight.value = withTiming(finalMinimizedHeight, {
        duration: 350,
      }, () => {runOnJS(onUpdateMinimizedUserPost)(user)});
    }
  }

/*   const handleExtendPost = (bMediaExists) => {
    setBshowOnImageContainer(true);
    setBshowOnTextButtons(true);
    const targetHeight = bMediaExists ? postWithMediaHeight : postTextPostHeight;
    mediaPostHeight.value = withTiming(targetHeight, {
      duration: 350,
    },);
  } */

  const handleOnContentChangeSize = (bMediaExists, bMinimize, user, index) => {
    if(bMinimize) {
      handleMinimizeButtonPressed(bMediaExists, user, index);
      return;
    }

    if(bMediaExists) {
      setBshowOnImageButtons(false);
    }

    mediaPostHeight.value = withTiming(
      !bMediaExists ? postWithMediaHeight : postTextPostHeight,
      { duration: 250 }, () => {runOnJS(setBshowOnImageButtons)(true)}
    );
  };

  const handleReplyButtonPressed = (post) => {
    onReplyButtonPressed(post, serverId, serverName);
  }

/*   const handleLikeButtonPressed = async postId => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    socket.emit('likePost', postId, username, token);
    onLikeButtonPress(postId, false);
    socket.on('likePostResponse', result => {

    });
  }; */

  const postsCountIndicator = (filteredPosts) => {
    return (
      <>
        {filteredPosts.slice(0, 4).map((item, index) => {
          const isFirst = index === 0;
          const isLast = index === filteredPosts.slice(0, 4).length - 1;
          let textColor = "grey";
          
          const currentPostIndex =  filteredPosts.length <= 4 ? currentPost :
          currentPost !== filteredPosts.length - 1 &&
          filteredPosts.length >= 4 &&
          currentPost >= 3
            ? 2
            : currentPost === filteredPosts.length - 1
            ? 3
            : currentPost;

          if(filteredPosts.length <= 4) {
            if (isFirst && !(currentPostIndex === 0 || currentPostIndex === 1)) {
              textColor = "rgba(255,255,255,0.3)";
            }
    
            if (
              isLast &&
              !(currentPostIndex === filteredPosts.slice(0, 4).length - 1 ||
                currentPostIndex === filteredPosts.slice(0, 4).length - 2)
            ) {
              textColor = "rgba(255,255,255,0.3)";
            }
          }

          if (currentPostIndex === index) {
            textColor = "white";
          }
  
          return (
            <Text
              key={index}
              style={{
                color: textColor,
                fontSize: 48,
              }}
            >
              .
            </Text>
          );
        })}
      </>
    );
  };

  /*   const memoizedRooms = useMemo(() => { */
  const imagePostRender = (item, filteredPosts, index) => {
    return (
      <Animated.View
        key={item.id}
        style={[
          {
            top: 0,
            display: 'flex',
            alignItems: 'center',
            width: '100%' /* 95% this sets width of the post*/,
            padding: 10,
            marginBottom: 5,
            backgroundColor: 'black',
            /*  borderRadius: 10,  */
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.3,
            shadowRadius: 4,
            justifyContent: 'center',
            alignSelf: 'center',
          },
          textPostAnimatedStyle,
        ]}>
        <View style={[styles.imageContainer]}>
          {item._id !== undefined ? (
            <>
              <Animated.View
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
              </Animated.View>
              {item.isVideo ? (
                <Video
                  ref={ref => {
                    videoRefs.current[item._id] = ref;
                  }}
                  paused={currentVideoId !== item._id || isPaused}
                  source={{uri: `${item.media}`}}
                  style={[styles.video, {borderRadius: 10, overflow: 'hidden'}]}
                  resizeMode="cover"
                  repeat={true}
                  playInBackground={true}
                  disableFocus={true}
                  onError={() => handleImageError(item._id)}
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
                      uri: item.media,
                      priority: FastImage.priority.high,
                      cache: FastImage.cacheControl.immutable,
                    }}
                    onError={() => handleImageError(item._id)}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                </View>
              )}
            </>
          ) : null}
          {bShowOnImageContainers && (
            <>
              <View style={[styles.usernameContainer, {borderColor: 'black',}]}>
                <Text style={[styles.buttonText, {right: 4, paddingLeft: 4}]}>
                  {item.user[0].username} @
                </Text>
              </View>
              <View style={[styles.dateContainer, {top: 45, height: 200}]}>
                <View
                    style={[
                      styles.dateTextContainer,
                      {borderColor: 'black', width: 200,},
                    ]}>
                  <Text style={[styles.buttonText, {color: 'white', width: 200, textAlign: "center"}]}>
                    {new Date(item.timestamp).getUTCHours() < 10 ? "0" + new Date(item.timestamp).getUTCHours() : new Date(item.timestamp).getUTCHours()}:
                    {new Date(item.timestamp).getUTCMinutes() < 10 ? "0" + new Date(item.timestamp).getUTCMinutes() : new Date(item.timestamp).getUTCMinutes()}{' '}
                    {new Date(item.timestamp).getUTCDate()}.
                    {new Date(item.timestamp).getUTCMonth() + 1}.
                    {new Date(item.timestamp).getFullYear()}
                  </Text>
                </View>
              </View>
              {bShowOnImageButtons && (
                <View style={styles.reactionContainerInImage}>
                  <TouchableOpacity
                    onPressIn={() => handleReplyButtonPressed(item)}
                    style={[
                      styles.reactionButtonOnImage,
                      reactedPosts[0]?.includes(item._id)
                        ? {backgroundColor: 'red'}
                        : {},
                    ]}>
                    <Text style={styles.buttonText}>
                      {' '}
                      <FontAwesomeIcon icon={faReply} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPressIn={() =>
                      handleOnContentChangeSize(true, true, item.user[0].username, index)
                    }
                    style={[
                      styles.reactionButtonOnImage,
                      reactedPosts[1]?.includes(item._id)
                        ? {backgroundColor: 'red'}
                        : {},
                    ]}>
                    <Text style={styles.buttonText}>
                      <FontAwesomeIcon icon={faArrowUp} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPressIn={() => handleHidePostButtonPressed(item._id)}
                    style={styles.reactionButtonOnImage}>
                    <Text style={styles.buttonText}>
                      <FontAwesomeIcon icon={faX} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flex: 1,
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => handleChangePost(item._id, item.user[0].username, filteredPosts, false)}
            style={[styles.imageContainer, {width: "50%"}]}>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.imageContainer, {width: "50%"}]}
            onPress={() => handleChangePost(item._id, item.user[0].username, filteredPosts, true)}>
          </TouchableOpacity> 
        </View>
        {item.bTextExists && (
          <View style={[styles.reactionContainer]}>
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
              <Text style={{color: 'white'}}>{item.text}</Text>
            </View>
          </View>
        )}
        <View
          style={{
            flexDirection: 'row',
            position: 'absolute',
            justifyContent: 'center',
            alignItems: 'flex-end',
            height: 70,
            bottom: 5,
            width: 70,
          }}>
          {postsCountIndicator(filteredPosts)}
        </View>
      </Animated.View>
    );
  };

  const textPostRender = (item, filteredPosts, index) => {
      return (
        <View key={item.id} style={{width: '100%'}}>
          <View style={{flexDirection: 'row'}}>
            <Animated.View
              style={[
                {
                  backgroundColor: 'black',
                  height: 270,
                  width: '100%',
                  position: 'absolute',
                  top: 0,
                  marginBottom: 5,
                },
                textPostAnimatedStyle,
              ]}>
              {bShowOnTextButtons && (
                <>
                  <View
                    style={[
                      styles.usernameContainer,
                      {
                        width: '92%',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderColor: themeColors[theme]?.backgroundColor,
                      },
                    ]}>
                    <Text
                      style={[styles.buttonText, {left: 4, paddingRight: 4}]}>
                      {item.user[0].username}
                    </Text>
                    <Text
                      style={[styles.buttonText, {right: 4, paddingLeft: 4}]}>
                      posted @
                    </Text>
                  </View>
                  <View style={[styles.dateContainer, {top: 45, height: 200}]}>
                    <View
                      style={[
                        styles.dateTextContainer,
                        {borderColor: themeColors[theme]?.backgroundColor, width: 200,},
                      ]}>
                      <Text style={[styles.buttonText, {color: 'white', width: 200, textAlign: "center"}]}>
                        {new Date(item.timestamp).getUTCHours() < 10 ? "0" + new Date(item.timestamp).getUTCHours() : new Date(item.timestamp).getUTCHours()}:
                        {new Date(item.timestamp).getUTCMinutes() < 10 ? "0" + new Date(item.timestamp).getUTCMinutes() : new Date(item.timestamp).getUTCMinutes()}{' '}
                        {new Date(item.timestamp).getUTCDate()}.
                        {new Date(item.timestamp).getUTCMonth() + 1}.
                        {new Date(item.timestamp).getFullYear()}
                      </Text>
                    </View>
                  </View>
                </>
              )}
              <View style={[styles.textPostOnly, {borderColor: "transparent"}]}>
                <View style={[styles.textPostOnlyContainer]}>
                  <Text style={{color: 'white'}}>{item.text}</Text>
                </View>
              </View>
              {bShowOnTextButtons && (
                <View style={[styles.textPostOnlyButtons, {borderColor: "transparent"}]}>
                  <TouchableOpacity
                    onPressIn={() => handleReplyButtonPressed(item)}
                    style={[
                      styles.reactionButtonOnImage,
                      {marginVertical: 0, top: 20},
                      reactedPosts[0]?.includes(item._id)
                        ? {backgroundColor: 'red'}
                        : {},
                    ]}>
                    <Text style={styles.buttonText}>
                      {' '}
                      <FontAwesomeIcon icon={faReply} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPressIn={() =>
                      handleOnContentChangeSize( false, true, item.user[0].username, index)
                    }
                    style={[
                      styles.reactionButtonOnImage,
                      {marginVertical: 0, top: 20},
                      reactedPosts[1]?.includes(item._id)
                        ? {backgroundColor: 'red'}
                        : {},
                    ]}>
                    <Text style={styles.buttonText}>
                      <FontAwesomeIcon icon={faArrowUp} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPressIn={() => handleHidePostButtonPressed(item._id)}
                    style={[
                      styles.reactionButtonOnImage,
                      {marginVertical: 0, top: 20},
                    ]}>
                    <Text style={styles.buttonText}>
                      <FontAwesomeIcon icon={faX} color="black" size={24} />
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
              <View style={{flexDirection: 'row', justifyContent: 'center'}}>
                {postsCountIndicator(filteredPosts)}
              </View>
            </Animated.View>
            <TouchableOpacity
              activeOpacity={1}
              style={{width: '50%', height: 180}}
              onPress={() =>
                handleChangePost(
                  item._id,
                  item.user[0].username,
                  filteredPosts,
                  false,
                )
              }
            />
            <TouchableOpacity
              activeOpacity={1}
              style={{width: '50%', height: 180}}
              onPress={() =>
                handleChangePost(
                  item._id,
                  item.user[0].username,
                  filteredPosts,
                  true,
                )
              }
            />
            <Animated.View style={textPostAnimatedStyle}></Animated.View>
          </View>
        </View>
      );
  };

  return (
    <View style={{flex: 1}}>
      <View style={postStyle}>
        {post.map((item, index) => (
           !seenPosts.map(username => Object.values(username)).flat().flat().includes(item._id) && (
               !errorImages.includes(item._id) && (
                <View
                  key={item._id}
                  style={{
                    opacity: currentPost === index ? 1 : 0,
                    height: currentPost === index ? "100%" : 0,
                  }}>
                  {item.isTextPost ? (
                    <View>{textPostRender(item, post, index)}</View>
                  ) : (
                    <View>{imagePostRender(item, post, index)}</View>
                  )}
                </View>
               )
            )
          ))}
      </View>
    </View>
  );
}

