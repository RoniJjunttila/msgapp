// @ts-nocheck
import React, {useRef, useEffect, useState} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraFormat,
} from 'react-native-vision-camera';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import RNFS from 'react-native-fs';
import PhotoEditor from './PhotoEditor';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import {
  rect,
  rrect,
} from '@shopify/react-native-skia';
import {
  faCamera,
  faUndo,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons';
import {runOnJS} from 'react-native-reanimated';
import ThinCircle from './ThinCircle';
import Video from 'react-native-video';
import {GestureDetector, Gesture} from 'react-native-gesture-handler';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import Reanimated, {
  useAnimatedProps,
  useSharedValue,
  useDerivedValue,
  interpolate,
  Extrapolation,
  useAnimatedStyle,
} from 'react-native-reanimated';

Reanimated.addWhitelistedNativeProps({
  zoom: true,
});
const ReanimatedCamera = Reanimated.createAnimatedComponent(Camera);
/* 
const Camera = Reanimated.createAnimatedComponent(Camera); */
//   setIsFocusVisible(false) //on false koska blokkaa nappuloiden uudelleen painamisen...

//en oo tyytyväinen miten peruuta ja lähetä kuvat tomiii Pitäs page selectori olla piilotettuna kuitenki???

//keskeltä kahtia ajettu horizontaalisesti //cropta puolet kuvista sit pois.

//!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!50 50, puolet ss puolet toista kameraa

//auto tarkennus aiheuttaa puhelimella ehkä errorin? Jos kuvaa pelkkää mustaa niin videon ottaminen onnistuu

const CameraModule = ({
  imageUri,
  onRemovePhotos,
  servers,
  requiredDataForSending,
  handleOnImageSend,
  sendlistOpen,
  showFriendList,
  onSendlistClose,
  onChangeNavigationVisibility,
  onNavigationVisibiltyVisible,
  onNavigationVisibiltyHidden,
  onModuleOpen,
  onModuleClose,
  changeCameraVisibility,
  isDoubleTap,
  focusPosition,
  firebaseToken,
  serverRecentMessage,
  invitesList,
  giveFeedbackToUser,
  changeServerImageServer,
  userName,
  getUserIdToken,
  unfilteredServerNames,
  handleToggleFriendList,
  onUpdateLocalMessages,
  onUpdateRenderOnChangeServerImage,
  onRemoveItemFromInviteList,
  handleCreatePostUpdate,
  handleChangeZoomActive,
  bShowRemovePhotoPopUp,
  bChangeRemovePhotoPopUp
}) => {
  const backDevice = useCameraDevice('back');
  const frontDevice = useCameraDevice('front');
  /*   const format = useCameraFormat(device, [
    { enableShuttterSound: false },
    { videoAspectRatio: screenAspectRatio },
    { videoResolution: 'max' },
    { photoAspectRatio: screenAspectRatio },
    { photoResolution: 'max' },
  ]) */
  const [isBackCamera, setIsBackCamera] = useState(true);
  const format = useCameraFormat(device, [
    {videoAspectRatio: 16 / 9},
 //   {videoResolution: {width: 3048, height: 2160}},
    {fps: 30},
  ]);
  const device = isBackCamera ? backDevice : frontDevice;
  const [photoPathBack, setPhotoPathBack] = useState(null);
  const [photoPathFront, setPhotoPathFront] = useState(null);
  const [firstImage, setFirstImage] = useState('');
  const [secondImage, setSecondImage] = useState('');
  const [thirdImage, setThirdImage] = useState('');
  const [showCameraForFriendImage, setShowCameraForFriendImage] = useState(true);
  const [cameraSwitchedTakenBy, setCameraSwitchedTakenBy] = useState(null);
  const [backButtonPressed, setBackButtonPressed] = useState(sendlistOpen);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [isFirstMediaVideo, setIsFirstMediaVideo] = useState(false);
  const [isSecondMediaVideo, setIsSecondMediaVideo] = useState(false);
  const [focusLocation, setFocusLocation] = useState({});
  const [isFocusVisible, setIsFocusVisible] = useState(false);
  
  const circularProgressRef = useRef(null);
  const cameraRef = useRef(null);

  // const [permission, setPermission] = useState('not determined');
  //  const [isFlashOn, setIsFlashOn] = useState(false);

  useEffect(() => {
    if (imageUri) {
      console.log('has screenshot');
      if (!firstImage) {
        setFirstImage(imageUri);
        setIsBackCamera(false);
      } else if (!secondImage) {
        setSecondImage(imageUri);
        setIsBackCamera(true);
      } else {
        setFirstImage(imageUri);
        setIsBackCamera(false);
      }
    }
  }, [imageUri]);

  const handleClose = () => {
    onSendlistClose();
  };

  useEffect(() => {
    if (device) {
      setCurrentDevice(device); // Call the callback function with the device
    }
  }, [device]);

   useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission(); ////////////////////TARVII että kamera toimii, kysy tää suoraa alussa
      console.log(`Camera Permission: ${status}`);
  //    setPermission(status);
    })();
  }, []); 

  const [isLongPress, setIsLongPress] = useState(false);
  const timeoutRef = useRef(null);

  const handlePressIn = () => {
    if(firstImage && secondImage && showCameraForFriendImage) {
      takePhoto();
      return;
    } 
    if (!firstImage) {
      timeoutRef.current = setTimeout(() => {
        setIsLongPress(true);
        if (circularProgressRef.current) {
          circularProgressRef.current.animate(100, 30000);
        }
        takeVideo();
      }, 500);
    } else {
      takePhoto();
    }
  };

  const handlePressOut = async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (!isLongPress) {
      if (!firstImage) {
        setIsFirstMediaVideo(false);
      }
      if (!secondImage) {
        setIsSecondMediaVideo(false);
      }
      takePhoto();
    } else {
      if (cameraRef.current) {
        await cameraRef.current.stopRecording();
        if (circularProgressRef.current) {
          circularProgressRef.current.animate(0, 0);
        }
      }
    }
    setHideRecordButton(false);
    setIsLongPress(false);
  };


/*   function orientationToRotationAngle(orientation) {
    switch (orientation) {
      case 'portrait':
        return 90;
      case 'portrait-upside-down':
        return 180;
      case 'landscape-left':
        return 90;
      case 'landscape-right':
        return 0;
      default:
        return 0;
    }
  } */

  const takeVideo = async () => {
    if (cameraRef.current) {
      startTimer();
      onModuleOpen();
      await cameraRef.current.startRecording({
        onRecordingFinished: video => {
          resetTimer();
          if (!firstImage) {
            setFirstImage(video.path);
            setPhotoPathBack(video.path);
            setIsFirstMediaVideo(true);
            console.log(video.path);
            console.log('firstImage');
          } else {
            setSecondImage(video.path);
            setPhotoPathFront(video.path);
            setIsSecondMediaVideo(true);
          }
          if (cameraSwitchedTakenBy) {
            setIsBackCamera(true);
          } else {
            setIsBackCamera(false); // Switch to front camera after taking back camera photo
          }
          console.log(video.path);
        },
        onRecordingError: error => console.error(error),
      });
    }
  };

  const takePhoto = async () => {

    const now = performance.now();
    if(!showCameraForFriendImage) {
      try {
        setIsBackCamera(false);
        setIsTakingPhoto(true);
        const photo = await cameraRef.current.takePhoto({
          quality: 100,
          enableShutterSound: false,
          enableBufferCompression: false,
        });
        const uri = (
          await ImageResizer.createResizedImage(
            'file://' + photo?.path || '',
            1080,//photo.width,
            1920,//photo.height,
            'JPEG',
            firstImage ? 100 : 100, //alunperin 50
            isBackCamera ? 0 : 0,
            undefined,
            false,
            {mode: 'cover'},
          )
        ).uri;
        setThirdImage(await RNFS.readFile(uri, 'base64'));
        setIsTakingPhoto(false);
        setShowCameraForFriendImage(true);
        console.log(uri)
      } catch(e) {
        console.log(e)
      }
      return;
    }
    if (cameraRef.current && !isTakingPhoto) {
      try {
        setIsTakingPhoto(true);
        const photo = await cameraRef.current.takePhoto({
          quality: 100,
          enableShutterSound: false,
          enableBufferCompression: false,
        });
        const uri = (
          await ImageResizer.createResizedImage(
            'file://' + photo?.path || '',
           1080,// photo.width,
           1920,// photo.height,
            'JPEG',
            firstImage ? 100 : 100, //alunperin 50
            isBackCamera ? 0 : 0, /* alun perin  -90 astetta, toinen arvo*/
            undefined,
            false,
            {mode: 'cover'},
          )
        ).uri; //orientationToRotationAngle(device.sensorOrientation))
        //console.log(uri);
        // const photo = await cameraRef.current.takePhoto();
        //console.log('Photo captured:', photo);
        const takenMoment = performance.now();

        onModuleOpen();
        if (!firstImage) {
          /* jos eka kuva niin sillon käännetään kuva resizer... */
          // isBackCamera && !screenshotState
          setPhotoPathBack(photo.path);
          setFirstImage(await RNFS.readFile(`file://${photo.path}`, 'base64')); 
          //console.log("Base64 string:", base64String);
          if (cameraSwitchedTakenBy) {
            setIsBackCamera(true);
          } else {
            setIsBackCamera(false); // Switch to front camera after taking back camera photo
          }
          const afterPicture = performance.now();

          console.error("photo took", (now - takenMoment).toFixed(0), " photo save took ", (takenMoment - afterPicture).toFixed(0));
        } else {
          setPhotoPathFront(photo.path);
          setSecondImage(await RNFS.readFile(uri, 'base64'));
        }
      } catch (error) {
        console.log('Error taking photo:', error);
      }
      setIsTakingPhoto(false);
    }
  };

  const switchCamera = () => {
    setIsBackCamera(prev => !prev);
    if (!firstImage) {
      setCameraSwitchedTakenBy(isBackCamera);
    }
  };

  const removePhotos = () => {
    setPhotoPathBack(null);
    setPhotoPathFront(null);
    setFirstImage(null);
    setSecondImage(null);
    setThirdImage(null)
    setIsFirstMediaVideo(false);
    setCameraSwitchedTakenBy(null);
    setSkipSecondPhoto(false);
    setIsBackCamera(true); // Reset to back camera
    onRemovePhotos();
    onModuleClose();
    setShowCameraForFriendImage(true);
    /*  firstImage && showCameraForFriendImage ? ( imageUri ? ( */
  };

  const [skipSecondPhoto, setSkipSecondPhoto] = useState(false);

  const skipPhoto = () => {
    setSkipSecondPhoto(prev => !prev);
  };

  const redoPhoto = () => {
    if (firstImage && !secondImage) {
      setFirstImage(null);
      setIsBackCamera(prev => !prev);
    } else if (firstImage && secondImage) {
      console.log('redoPhoto');
      setSecondImage(null);
      setPhotoPathFront(null);
      setIsBackCamera(false);
    } else {
      setFirstImage(null);
    }
  };

  const passGetUserIdToken = async () => {
    return await getUserIdToken();
  }

  const HandleOnChangeNavigationVisibility = () => {
    onChangeNavigationVisibility();
  };

  const HandleOnNavigationVisibiltyHidden = () => {
    onNavigationVisibiltyHidden();
  };

  const HandleOnNavigationVisibiltyVisible = () => {
    onNavigationVisibiltyVisible();
  };

  const handleImageSend = () => {
    handleOnImageSend();
  };

  const handleUpdateLocalMessages = (message, serverId) => {
    onUpdateLocalMessages(message, serverId);
  };

  const handleUpdateRenderOnChangeServerImage = () => {
    onUpdateRenderOnChangeServerImage();
  };

  const handleRemoveItemFromInviteList = (id) => {
    onRemoveItemFromInviteList(id);
  }

  const onCreatePostUpdate = (msg, boolean) => {
    handleCreatePostUpdate(msg, boolean);
  } 

  const onBchangeRemovePhotoPopUp = (boolean, bCancelPressed) => {
    bChangeRemovePhotoPopUp(boolean);
    if(!bCancelPressed) {
      onModuleClose();
    }
  }

  const opacity = useRef(new Animated.Value(0.0)).current;

  const animateOpacity = () => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }, 200);
    });
  };
  const onSingleTap = focusPosition => {
    //{"x": 108.53550720214844, "y": 543.047607421875}

    //upper y on 540 lower on 670
    //lefter x on 100 righter on 220
    if (!isDoubleTap) {
      if (
        focusPosition.x >= 280 &&
        focusPosition.x <= 350 &&
        focusPosition.y >= 0 &&
        focusPosition.y <= 170
      ) {
        setIsFocusVisible(false);
        //Side buttons block area
      } else if (
        focusPosition.x >= 50 &&
        focusPosition.x <= 320 &&
        focusPosition.y >= 570
      ) {
        //Camera button block area
        console.log('block are pressed');
        setIsFocusVisible(false);
      } else {
      //  console.log(focusLocation); //{"x": 310.3524475097656, "y": 71.07634735107422} //{"x": 164.1703643798828, "y": 579.4117431640625}
        setFocusLocation({x: focusPosition.x - 30, y: focusPosition.y - 30});
        animateOpacity();
        setIsFocusVisible(true); //normally true
        if (false) {
          //isBackCamera focus triggers precapture timeout crash on vision camera 3.9.1
          const c = cameraRef.current;
          if (c == null) return;
          runOnJS(() => {
            let x = focusPosition.x;
            let y = focusPosition.y;
            c.focus({x, y});
          })();
        }
      }
    }
  };

  const [seconds, setSeconds] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [hideRecordButton, setHideRecordButton] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isRunning && seconds > 0) {
      interval = setInterval(() => {
        setSeconds(prevSeconds => prevSeconds - 1);
      }, 1000);
    } else if (seconds === 0) {
      setHideRecordButton(true);
      resetTimer();
      handlePressOut();
    }

    return () => clearInterval(interval);
  }, [isRunning, seconds]);

  const startTimer = () => {
    setIsRunning(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSeconds(30);
  };

  const onDoubleTap = () => {
    setIsBackCamera(prev => !prev);
  };

  useEffect(() => {
    /* console.log('cameramodule ' + sendlistOpen); */
    setBackButtonPressed(sendlistOpen);
  }, [sendlistOpen]);

  const outer = rrect(rect(-70, 400, 256, 56), 0, 0);
  const inner = rrect(rect(-55, 400, 235, 56), 25, 25);

  useEffect(() => {
    if(!isBackCamera && firstImage) {
      setIsBackCamera(prev => !prev);
    }
  }, [firstImage])

  useEffect(() => {
    if (isDoubleTap) {
      onDoubleTap();
      console.log('camera double tap');
    } else {
      onSingleTap(focusPosition);
    }
  }, [isDoubleTap, focusPosition]);


  const [currentDevice, setCurrentDevice] = useState(null);
  const zoomOffset = useSharedValue(0);
  const reanimatedZoomValue = useSharedValue(0);
  const reanimatedDerivedZoomValue = useDerivedValue(() => reanimatedZoomValue.value);
  const [zoomValue, setZoomValue] = useState(1);

  const animatedProps = useAnimatedProps(
    () => ({zoom: reanimatedDerivedZoomValue.value ** 4}),
    [reanimatedDerivedZoomValue.value],
  );
/* 
  useEffect(() => {
    console.log("zoom value is " + zoomValue);
  }, [zoomValue]); */

/*   useDerivedValue(() => {
    runOnJS(setZoomValue)(reanimatedZoomValue.value);
  }, [reanimatedZoomValue.value]); */

/*   const cameraZoomGesture = Gesture.Pinch()
    .onBegin(() => {
      zoomOffset.value = reanimatedZoomValue.value;
    })
    .onUpdate(event => {
      const z = zoomOffset.value * event.scale;
      reanimatedZoomValue.value = interpolate(
        z,
        [1, 16],
        [currentDevice?.minZoom || 1, currentDevice?.maxZoom || 128],
        Extrapolation.CLAMP,
      );
    runOnJS(setZoomValue)(reanimatedZoomValue.value);
    }) */

    const cameraZoomGesture = Gesture.Pinch()
    .onBegin(() => {
      zoomOffset.value = reanimatedZoomValue.value;
    })
    .onUpdate(event => {
      runOnJS(handleChangeZoomActive)(true);
      const z = reanimatedZoomValue.value * event.scale;
      reanimatedZoomValue.value = interpolate(
        z,
        [1, 16],
        [currentDevice?.minZoom || 1, currentDevice?.maxZoom || 128],
        Extrapolation.CLAMP,
      )
    })
    .onEnd(() => {
      runOnJS(handleChangeZoomActive)(false);
    })

  const newStickerMatrix = useSharedValue([1, 0, 130, 0, 1, 350, 0, 0, 1]);

  const lastScale = useSharedValue(1);
  const lastRotation = useSharedValue(0);

  const panGesture = Gesture.Pan().onChange(event => {
    newStickerMatrix.value = [...newStickerMatrix.value];
    newStickerMatrix.value[2] += event.translationX;
    newStickerMatrix.value[5] += event.translationY;
  });

  const pinchGesture = Gesture.Pinch()
    .onBegin(() => {
      lastScale.value = 1;
    })
    .onUpdate(event => {
      const scale = event.scale;
      newStickerMatrix.value = [...newStickerMatrix.value];
      newStickerMatrix.value[0] *= scale / lastScale.value;
      newStickerMatrix.value[4] *= scale / lastScale.value;
      lastScale.value = scale;
    });

  const rotationGesture = Gesture.Rotation()
    .onBegin(() => {
      lastRotation.value = 0;
    })
    .onChange(event => {
      const rotation = event.rotation;
      const sinValue = Math.sin(rotation - lastRotation.value);
      const cosValue = Math.cos(rotation - lastRotation.value);

      newStickerMatrix.value = [...newStickerMatrix.value];
      newStickerMatrix.value[0] = cosValue;
      newStickerMatrix.value[1] = sinValue;
      newStickerMatrix.value[3] = -sinValue;
      newStickerMatrix.value[4] = cosValue;

      lastRotation.value = rotation;
    });

  const gesture = photoPathFront || (firstImage && skipSecondPhoto) ? Gesture.Simultaneous(panGesture, pinchGesture, rotationGesture) : cameraZoomGesture;
/* photoPathFront || (firstImage && skipSecondPhoto) */

  const animatedStyleMatrix = useAnimatedStyle(() => ({
    transform: [{matrix: newStickerMatrix.value}],
  }));

  const onToggleFriendList = (boolean) => {
    handleToggleFriendList(boolean);
  }


  return (
    <SafeAreaView style={styles.blackcontainer}>
      <SafeAreaView style={styles.container}>
        <SafeAreaView style={styles.innerContainer}>
          {(photoPathFront && showCameraForFriendImage) || (firstImage && skipSecondPhoto && showCameraForFriendImage)  ? (
            <View style={styles.imagePreviewContainer}>
              <View>
                <PhotoEditor
                  firstImage={firstImage}
                  secondImage={secondImage}
                  thirdImage={thirdImage}
                  onRemovePhotoFromEditor={removePhotos}
                  onImageSend={handleImageSend}
                  onRedoPhoto={redoPhoto}
                  servers={servers}
                  requiredData={requiredDataForSending}
                  sendlistOpenProp={backButtonPressed}
                  onSendlistClose={handleClose}
                  navigationVisibiltyHidden={HandleOnNavigationVisibiltyHidden}
                  navigationVisibiltyVisible={HandleOnNavigationVisibiltyVisible}
                  isFirstMediaVideo={isFirstMediaVideo}
                  isSecondMediaVideo={isSecondMediaVideo}
                  serverRecentMessage={serverRecentMessage}
                  onTakeFriendImage={() => setShowCameraForFriendImage(false)}
                  invitesList={invitesList}
                  giveFeedbackToUser={giveFeedbackToUser}
                  isSendlistOpen={sendlistOpen}
                  showFriendList={showFriendList}
                  changeServerImageServer={changeServerImageServer}
                  userName={userName}
                  getUserIdToken={passGetUserIdToken}
                  unfilteredServerNames={unfilteredServerNames}
                  onToggleFriendList={onToggleFriendList}
                  updateLocalMessages={handleUpdateLocalMessages}
                  handleUpdateRenderOnChangeServerImage={handleUpdateRenderOnChangeServerImage}
                  handleRemoveItemFromInviteList={handleRemoveItemFromInviteList}
                  onCreatePostUpdate={onCreatePostUpdate}
                  bShowRemovePhotoPopUp={bShowRemovePhotoPopUp}
                  onBchangeRemovePhotoPopUp={onBchangeRemovePhotoPopUp}
                />
              </View>
            </View>
          ) : (
            <GestureDetector gesture={gesture}>
              <View style={{width: '100%', height: '100%'}}>
                {/*             </GestureDetector>
            <GestureDetector gesture={tapGesture}>  */}
                {/* <TouchableWithoutFeedback style={{pointerEvents: "none" }}>  Block zoom, pointerEvennts: None ei toimi    */}
                <View style={styles.cameraLayoutContainer}>
                  {isFocusVisible && (focusLocation.x !== -30 && focusLocation.y !== -30)  && (
                    <Animated.View
                      style={{
                        position: 'absolute',
                        opacity: opacity,
                        zIndex: 3,
                        transform: [
                          {translateY: focusLocation.y},
                          {translateX: focusLocation.x},
                        ],
                      }}>
                      <ThinCircle
                        size={60}
                        borderColor="white"
                        borderWidth={2}
                        right={2}
                        bottom={2}
                      />
                    </Animated.View>
                  )}
                  <ReanimatedCamera
                    style={styles.childrenContainer}
                    device={device}
                    isActive={true} /* changeCameraVisibility */
                    ref={cameraRef}
                    qualityBalance="quality"
                    photo={true}
                    format={format}
                    qualityPrioritization="quality" /* speed | balance | quality */
                    photoQualityBalance="quality" /* quality */ /* "speed" | "balanced" | "quality" */
                    /*   pixelFormat='rgb' */
                    orientation="portrait"
                    sensorOrientation="portrait"
                    video={true}
                    animatedProps={animatedProps}
                    onError={(e) => console.log("camera error", e)}
                  />
                  {!isFirstMediaVideo ? (
                    firstImage && showCameraForFriendImage ? (
                      imageUri ? (
                        <Image
                          source={{uri: `data:image/JPEG;base64,${firstImage}`}}
                          style={styles.imagePreview}
                        />
                      ) : (
                        <Image
                          source={{uri: `file://${photoPathBack}`}}
                          style={styles.imagePreview}
                        />
                      )
                    ) : null
                  ) : true ? (
                    <View
                      style={{
                        position: 'absolute',
                        width: '25%',
                        height: '20%',
                        top: 25,
                        left: 25,
                        borderWidth: 0.7,
                        borderColor: 'black',
                        borderRadius: 16,
                        overflow: 'hidden',
                      }}>
                      <Video
                        source={{uri: `file://${photoPathBack}`}}
                        style={{width: '100%', height: '100%'}}
                        resizeMode="stretch"
                        repeat={true}
                      />
                    </View>
                  ) : null}
                  <View style={styles.vericalContainer}>
                    <View>
                      <TouchableOpacity
                        style={styles.vericalContainerButton}
                        onPress={switchCamera}>
                        <FontAwesomeIcon
                          icon={faCamera}
                          size={18}
                          color="white"
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.vericalContainerButton}
                        onPress={() => firstImage ? redoPhoto() : ''}>
                        <FontAwesomeIcon
                          icon={faUndo}
                          size={18}
                          color={firstImage ? 'white' : 'grey'}
                        />
                      </TouchableOpacity>
                     {/*  <TouchableOpacity
                        style={styles.vericalContainerButton}
                        onPress={() => setIsFlashOn(prev => !prev)}>
                        <FontAwesomeIcon
                          icon={faBolt}
                          size={18}
                          color={isFlashOn ? 'yellow' : 'white'}
                        />
                      </TouchableOpacity> */}
                      {/*               <TouchableOpacity
                      style={styles.vericalContainerButton}
                      onPress={switchSecondaryPhotoSize}>
                      <FontAwesomeIcon
                      color="white"
                        icon={
                          !secondaryPhotoSize ? faWindowRestore : faWindowMaximize
                        }
                        style={{
                          transform: !secondaryPhotoSize
                            ? [{scaleX: -1}]
                            : [{rotate: '0deg'}],
                        }}
                        size={16}
                      />
                    </TouchableOpacity> Ei ehkä tarvi, tai sitten pitäs tehä sen että näkis isona ruutuna previewmutta isot ruudut on muutenkin vähän iffi onko edes wörth it*/}
                    </View>
                  </View>
                  {firstImage && !secondImage && ( 
                    <TouchableOpacity
                      style={styles.skipButton}
                      onPress={skipPhoto}>
                      <Text style={styles.skipButtonText}>Skip</Text>
                      <FontAwesomeIcon icon={faArrowRight} size={18} style={{left: 2, top: 1}} color='white' />
                    </TouchableOpacity>
                  )}
                  <Text style={styles.timer}>
                    {isRunning && seconds < 10 ? seconds : null}
                  </Text>
                  {!hideRecordButton ? (
                    <>
                    {true && 
                      <AnimatedCircularProgress
                      ref={circularProgressRef}
                      size={140}
                      width={15}
                      rotation={0}
                      style={styles.circularProgress}
                      fill={0}
                      tintColor="red"
                      backgroundColor="transparent"
                    />                    
                    }
                    <TouchableOpacity
                      style={[
                        styles.button,
                        hideRecordButton ? {zIndex: -3} : {zIndex: 3},
                      ]}
                      onPressIn={handlePressIn}
                      onPressOut={handlePressOut}>
                      <View style={styles.buttonContent}>
                        <ThinCircle
                          size={110}
                          borderColor="white"
                          borderWidth={6}
                        />
                      </View>
                    </TouchableOpacity>
                    </>
                  ) : null}
                </View>
                {/* </TouchableWithoutFeedback> */}
              </View>
            </GestureDetector>
          )}
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaView>
  );
};
{
  /* takePhoto */
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: Dimensions.get('screen').width,
    borderWidth: 6,
    borderRadius: 16,
    overflow: 'hidden',
    borderColor: 'black',
    overflow: 'hidden', 
  },
  blackcontainer: {
    flex: 1,
    width: '100%',
    backgroundColor: 'black',
    shadowColor: 'black',
    shadowOffset: {width: 2, height: 2},
    shadowOpacity: 50.0,
    shadowRadius: 5,
    elevation: 50,
  },
  innerContainer: {
    flex: 1,
    marginBottom: 5,
    borderRadius: 32,
    overflow: 'hidden',
  },
  cameraLayoutContainer: {
    display: 'flex',
    flex: 1,
    height: '100%',
    width: '100%',
  },
  childrenContainer: {
    flex: 1,
  },
  imagePreviewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '27%',
    height: '25%',
    position: 'absolute',
    left: 15,
    top: 45,
    borderWidth: 1,
    borderColor: 'black',
    borderRadius: 24,
  },
  imagePreviewSmall: {
    width: 150,
    height: 150,
    position: 'absolute',
    left: 15,
    top: 15,
    borderWidth: 1,
    borderColor: 'black',
    borderRadius: 16,
  },
  timer: {
    position: 'absolute',
    zIndex: 3,
    bottom: 200,
    alignSelf: 'center',
    backgroundColor: 'transparent',
    padding: 15,
    fontSize: 48,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    position: 'absolute',

    bottom: 65,
    alignSelf: 'center',
    backgroundColor: 'transparent',
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularProgress: {
    position: 'absolute',
    bottom: 65,
    alignSelf: 'center',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vericalContainer: {
    position: 'absolute',
    zIndex: 4,
    top: 45,
    alignSelf: 'flex-end',
    backgroundColor: 'transparent',
    right: 20,
    width: 40,

    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.0)',
    borderRadius: 16,
  },
  vericalContainerButton: {
    padding: 25,
    width: 25,
    height: 25,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    position: 'absolute',
    bottom: 100,
    zIndex: 4,
    right: 20,
    borderRadius: 12,
    width: 60,
    height: 50,
    backgroundColor: 'black',
    color: "white",
    borderColor: "rgba(258,128,132,1)",
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: "row"
  },
  skipButtonText: {
    color: "white"
  }
});

export default CameraModule;
