// @ts-nocheck
import React, {useEffect, useState, useRef, useContext, useCallback, useMemo} from 'react';
import {
  StyleSheet,
  Text,
  Button,
  Dimensions,
  View,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  TextInput,
  Keyboard,
  Alert
} from 'react-native';
import {AppContext} from '../AppContext';
import {faCircle, faCircleNotch, faHeart, faHeartBroken, faReply, faTrash, faX} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {socket} from '../App';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withSequence,
} from 'react-native-reanimated';
import Video from 'react-native-video';
import styles from './styles/HomeStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themeColors } from './styles/ThemeColorSelector';
import FastImage from 'react-native-fast-image';


/* tarvis kuvat tähän joku karuselli missä vois pyöriä vaikka ees takas pari kolme kuvaa  */
/* selectattu tuota jotenki esiin */

/* pitäs saaha kuvat Dark ja lightille, chatin sisältä ja chatseistä, ja joku kolmas vielä? Oikealla laitteella ottaa kuva */

/* Post rakenne ois sit kuva ja/tai teksti */

/* const AnimatedComponent = ({
  initialTranslateX,
  initialTranslateY,
  initialRotate,
}) => {
  const translateX = useSharedValue(initialTranslateX);
  const translateY = useSharedValue(initialTranslateY);
  const rotate = useSharedValue(initialRotate);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(400, {duration: 10000, easing: Easing.inOut(Easing.sin)}),
      -1,
      false,
    );

    translateY.value = withRepeat(
      withSequence(
        withTiming(-100, {duration: 1000, easing: Easing.out(Easing.exp)}),
        withTiming(0, {duration: 1500, easing: Easing.in(Easing.bounce)}),
      ),
      -1,
      true,
    );

    rotate.value = withRepeat(
      withTiming(1440, {duration: 10000, easing: Easing.inOut(Easing.sin)}),
      -1,
      false,
    );
  }, [translateX, translateY, rotate]);

  const animatedMoveStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

  const animatedRollStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}, {rotate: `${rotate.value}deg`}],
  }));

  return (
    <View
      style={{
        alignItems: 'center',
        transform: `rotateZ(${Math.random() * 16}deg)`,
      }}>
      <Animated.View style={animatedMoveStyle}>
        <Animated.Text style={[{width: 10}, animatedRollStyle]}>
          #
        </Animated.Text>
      </Animated.View>
    </View>
  );
}; */

export default function Home({username, onThemeChange, reactedPosts, errorImages, onPostDelete, isPostDeleted, onCreatePostUpdate, onUpdatePostIdFromServer, post}) {
  const {theme, setTheme } = useContext(AppContext);
  const [IsFeaturesOpen, setIsFeaturesOpen] = useState(true);
  //const [errorImages, setErrorImages] = useState([]);

  const postStyle = [{backgroundColor: themeColors[theme]?.backgroundColor}, styles.post];
  const allCaughtUpTextStyle = [{textAlign: 'center', color: themeColors[theme]?.textColor, bottom: 50}];
 /*  const postCreatedByYouStyle = [{color: themeColors[theme]?.textColor}, styles.postCreatedByYou];
  const faXcolor = themeColors[theme]?.textColor; */
  const handleImageError = index => {
   // setErrorImages(prevErrors => [...prevErrors, index]);
  };

  const changeTheme = async (color) => {
    setTheme(color); 
    onThemeChange("Theme changed!", 0)
    await AsyncStorage.setItem('currentTheme', color);
  }

  const singleTheme = (color, backgroundColor) => (
    <TouchableOpacity
      style={[styles.themeButton, {backgroundColor: backgroundColor}]}
      onPress={() => [changeTheme(color)]}>
      <Text style={styles.buttonText}>{color}</Text>
    </TouchableOpacity>
  );

  const themes = [
    singleTheme('Dark', 'black'),
    singleTheme('Light', '#ddd'),
    singleTheme('Blue', '#2196F3'),
    singleTheme('Green', '#4CAF50'),
    singleTheme('Red', '#F44336'),
    singleTheme('Purple', '#9C27B0'),
    singleTheme('Orange', '#FF9800'),
    singleTheme('Yellow', '#FFEB3B'),
    singleTheme('Pink', '#E91E63'),
    singleTheme('Teal', '#009688'),
    singleTheme('Gray', '#607D8B'),
    singleTheme('Sunrise Orange', '#FF4500'),
    singleTheme('Neon Green', '#39FF14'),
    singleTheme('Neon Pink', '#FF6EC7'),
    singleTheme('Electric Blue', '#7DF9FF'),
    singleTheme('Lemon Yellow', '#FDFF00'),
  ];

  const [postsMadeByUser, setPostsMadeByUser] = useState();

  useEffect(() => {
    const index = post.findIndex((maker) => Object.keys(maker)[0] === username);
    if(index !== -1) {
      const getPostsMadeByUser = Object.values(post[index])[0];
    //  console.log(getPostsMadeByUser)
      setPostsMadeByUser(getPostsMadeByUser);
    }
  }, [post]);
  
  useEffect(() => {
    setIsFeaturesOpen(false);
  }, []);

 /*  const animatedInstances = Array.from({length: 10}, (_, index) => ({
    id: index,
    initialTranslateX: Math.random() * -250,
    initialTranslateY: Math.random() * -25,
    initialRotate: Math.random() * 360,
  })); */

  const video1Ref = useRef(null);
/*   const isPaused = true; */
  const [isPaused, setIsPaused] = useState(true);
  const [currentVideoId, setCurrentVideoId] = useState(null); 
  const videoRefs = useRef({});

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

  const viewabilityConfigCallbackPairs = useRef([
    {viewabilityConfig, onViewableItemsChanged},
  ]);

  const rotate = useSharedValue(0);

  useEffect(() => {
    rotate.value = withRepeat(
      withTiming(360, {
        duration: 1000, 
        easing: Easing.linear, 
      }),
      -1,
      false 
    );
  }, []);

/*   const animatedRollStyle = useAnimatedStyle(() => ({
    transform: [{rotate: `${rotate.value}deg`}],
  }));
 */
  const [postText, setPostText] = useState(''); 
  const [textInputHeight, setTextInputHeight] = useState(120); 
  const [textInputHasFocus, setTextInputHasFocus] = useState(false); 
  
  const createNewPost = () => {
    //sockettia ja emittiä ja db
    if(postText.length === 0 || postText.trim() === '') {
      return;
    }

    const post = {
      prevId: socket.id + Date.now(), 
      text: postText,
      username: username,
      timestamp: new Date(),
      media: '',
      isVideo: false,
      isTextPost: true,
    }

    onCreatePostUpdate(post, true);
    setPostText('');
    setTextInputHeight(120);
    setTextInputHasFocus(false);
  }


 /*  useEffect(() => {
    setTimeout(() => {
      if (video1Ref.current) {
        video1Ref.current.seek(0);
      }
    }, 1000); // Small delay to ensure refs are ready
  }, []); */

  const opacity = useSharedValue(0);

/*   const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  }); */

  useEffect(() => {
    Keyboard.addListener('keyboardDidShow', () => {
      setTextInputHasFocus(true);
    });
  
    Keyboard.addListener('keyboardDidHide', () => {
      setTextInputHasFocus(false);
    });
  }, [])

  const handlePostDelete = (postId, bSkipAlert) => {
    if(bSkipAlert) {
      onPostDelete(postId)
    } else {
      console.log(postId)
      Alert.alert(
        '',
        `Are you sure you want to delete?`, 
        [
          { text: 'OK', onPress: () => onPostDelete(postId) }, 
          { text: 'Cancel', onPress: () => console.log('Cancel pressed'), style: 'cancel' } 
        ]
      );
    }
  }

  const renderPostMadeByUser = useMemo(() => {
    return (
      <View style={{width: '100%', height: '100%'}}>
        <FlatList
          data={postsMadeByUser}
          keyExtractor={(item, index) => index.toString()}
          scrollEventThrottle={16}
          viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs.current}
          //pagingEnabled={!IsFeaturesOpen}
          decelerationRate="normal" 
          pagingEnabled={false}
          scrollEnabled={!textInputHasFocus}
          vertical
          snapToAlignment="start"
          contentContainerStyle={{flexGrow: 1}}
          onEndReachedThreshold={0.8}
          renderItem={({item, index}) => (
            <View key={index} style={styles.imageFullContainer}>
              <View
                key={item.id}
                style={[
                  styles.postContainerButton,
                  item.isTextPost
                    ? { height: item.text.length < 150 ? 250 : 350 }
                    : { height: Dimensions.get('screen').height / 1.4 },
                ]}>
                <View activeOpacity={1} style={styles.imageContainer}>
                  {item._id !== undefined ? (
                    item.isTextPost ? (
                      <View style={[{width: 300, top: 50, left: 10}, item.text.length < 150 ? {height: 150} : { height: 250}]}>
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
                        onError={() => handlePostDelete(item._id, true)}
                      />
                    ) : (
                      item?.media.startsWith("media") ? 
                        (
                        <View style={
                          {width: "100%", height: "100%", justifyContent: "center"}
                        }>
                          <Text style={{color: "white", textAlign: "center"}}>Loading ZzzZzz</Text>
                        </View> ) : 
                        (
                        <View
                          style={{
                            height: "100%",
                            width: "100%",
                            position: "relative",
                            overflow: "hidden",
                            borderRadius: 10,
                            borderWidth: 1,
                          }}
                        >
                          <FastImage
                            source={{
                              uri: item.media,
                              priority: FastImage.priority.high,
                              cache: FastImage.cacheControl.immutable,
                            }}
                            style={{
                              position: "absolute",
                              top: item.text ? "-10%" : "15%",
                              left: 0,
                              bottom: 0,
                              right: 0,
                              width: "100%",
                              height: "100%",
                              transform: [{ scale: item.text ? 1 : 1.3 }], 
                            }}
                            resizeMode={item.text ? FastImage.resizeMode.cover : FastImage.resizeMode.contain}
                          />
                        </View>
                        )
                    )
                  ) : (
                    <></>
                  )}
                  <View style={[styles.onImageUsernameContainer, {borderWidth: 0.7}]}>
                    <Text style={[styles.buttonText, {right: 4, paddingLeft: 4}]}>
                      Posted @
                    </Text>
                  </View>
                  <View style={[styles.dateContainer, {top: 60}]}>
                    <View style={styles.dateTextContainer}>
                      <Text style={styles.buttonText}>
                        {new Date(item.timestamp).getUTCHours() < 10 ? "0" + new Date(item.timestamp).getUTCHours() : new Date(item.timestamp).getUTCHours()}:
                        {new Date(item.timestamp).getUTCMinutes() < 10 ? "0" + new Date(item.timestamp).getUTCMinutes() : new Date(item.timestamp).getUTCMinutes()}{' '}
                        {new Date(item.timestamp).getUTCDate()}.
                        {new Date(item.timestamp).getUTCMonth() + 1}.
                        {new Date(item.timestamp).getFullYear()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.reactionContainerInImageRight}>
                    {item._id?.startsWith("post/id/") && (
                      <TouchableOpacity
                        onPressIn={() => handlePostDelete(item._id, false)}
                        style={[styles.reactionButtonOnImage, item.isTextPost ? item.text.length < 150 ? {top: 235} : {top: 140} : {top: 0}]}>
                        <Text style={styles.buttonText}>
                          <FontAwesomeIcon icon={faX} color="black" size={24} />
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                 {/*  <View style={[styles.reactionContainerInImageBottom, {bottom: item.text ? "10%" : 0}]}>
                    <View style={[styles.reactions, {right: 20}]}>
                      <Text
                        style={[styles.buttonText, {right: 10, color: 'white'}]}>
                        Likes {item.like}
                      </Text>
                      <FontAwesomeIcon icon={faHeart} color="white" size={24} />
                    </View>
                    <View style={[styles.reactions, {left: 20}]}>
                      <Text
                        style={[styles.buttonText, {right: 10, color: 'white'}]}>
                        Dislikes {item.dislike}
                      </Text>
                      <FontAwesomeIcon
                        icon={faHeartBroken}
                        color="white"
                        size={24}
                      />
                    </View>
                  </View> */}
                </View>
                {!item.isTextPost && (
                  <View style={styles.reactionContainer}>
                    <Text style={{color: 'white'}}>{item.text}</Text>
                  </View>
                )}
              </View>
            </View>
          )}
          /*         ListHeaderComponent={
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
          ListFooterComponent={<View style={{height: 150}} />} */
          ListHeaderComponent={
            <>
              {IsFeaturesOpen && (
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setIsFeaturesOpen(false)}>
                  <View style={styles.closeButtonIconContainer}>
                    <FontAwesomeIcon icon={faX} size={18} color="white" />
                  </View>
                </TouchableOpacity>
              )}

              {!IsFeaturesOpen && (
                <TouchableOpacity
                  onPress={() => [setIsFeaturesOpen(true)]}
                  style={[styles.featuresOpenButton, {height: !textInputHasFocus ? 300 : 60,}]}
                />
              )}
              <View
                style={[
                  styles.featuresContainer,
                  IsFeaturesOpen
                    ? {height: '100%'}
                    : {
                        height: !textInputHasFocus ? 300 : 60,
                      },
                ]}>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureText}>Featured</Text>
                  <View style={[styles.divider, {width: '90%'}]} />
                </View>
                <View
                  style={[
                    styles.features,
                    IsFeaturesOpen ? {height: '100%'} : {height: '50%'},
                  ]}>
                  {themes.map((item, index) =>
                    !IsFeaturesOpen
                      ? index < 2 && (
                          <View
                            key={index}
                            style={[styles.themeContainer, {height: '100%'}]}>
                            {item}
                          </View>
                        )
                      : null,
                  )}

                  {IsFeaturesOpen && (
                    <View style={styles.featureContainer}>
                      <FlatList
                        data={themes}
                        renderItem={({item}) => (
                          <View style={[styles.featureButton]}>{item}</View>
                        )}
                        keyExtractor={(item, index) => index.toString()}
                        scrollEnabled={false}
                        contentContainerStyle={{flexGrow: 1}}
                        numColumns={2}
                        ListFooterComponent={<View style={{height: 120}} />}
                      />
                    </View>
                  )}
                </View>
              </View>

              {!IsFeaturesOpen && (
                <View style={{backgroundColor: 'black', height: 230, top: 30}}>
                  <View style={styles.textInputContainer}>
                    <View style={{top: 20}}>
                      <Text style={[styles.username, {color: 'white'}]}>
                        Post as {username}
                      </Text>
                    </View>
                    <View style={styles.textInputWrapper}>
                      <TextInput
                        style={[styles.textInput, {height: textInputHeight}]}
                        placeholder="Somethin craxy?"
                        multiline
                        maxLength={220}
                        onFocus={() => setTextInputHasFocus(true)}
                        onContentSizeChange={event => {
                          const newHeight = postText.length === 0 ? 120 : Math.min(
                            Math.max(
                              120,
                              event.nativeEvent.contentSize.height + 25,
                            ),
                            180,
                          );
                          setTextInputHeight(newHeight);
                        }}
                        placeholderTextColor="#888"
                        value={postText}
                        onChangeText={val => {
                          if (val.length <= 220) {
                            setPostText(val);
                          }
                        }}
                        textAlignVertical="top"
                        textAlign="left"
                      />
                      {!textInputHasFocus && (
                        <TouchableOpacity
                          onPress={createNewPost}
                          style={styles.button}>
                          <Text style={styles.buttonText}>Post</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              )}
              <View style={{height: 10}}></View>
              <View><Text style={{color:"black", height: 40, top: 25, textAlign: "center", fontSize: 20, fontWeight: 500}}>Your monents</Text></View>
              <View><Text style={{color:"black", height: 40, top: 20, textAlign: "center",  fontSize: 10}}>Monents visible for 24h, after that they are deleted</Text></View>
            </>
          }
          ListFooterComponent={
            !IsFeaturesOpen && (
              <View style={{height: 250, justifyContent: 'center'}}>
                <View>
                  <Text style={allCaughtUpTextStyle}>That's it folks</Text>
                </View>
              </View>
            )
          }
        />
      </View>
    );
  }, [IsFeaturesOpen, postsMadeByUser, reactedPosts, postText, textInputHasFocus, post]); //postin tarvii että render päivittyy
  
  return (
    <View style={styles.container}>
      <View style={postStyle}>
        {renderPostMadeByUser}
      </View>
    </View>
  );
}
