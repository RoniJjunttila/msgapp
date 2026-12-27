// @ts-nocheck
import React, {useCallback, useEffect, useState, useRef, useMemo} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Text,
  TextInput,
  Keyboard,
  Image as rnImage
} from 'react-native';
import {
  Canvas,
  Path,
  Skia,
  useTouchHandler,
  Image,
  useCanvasRef,
  DiffRect,
  rect,
  rrect,
  Group,
  Mask,
  Paragraph,
  Rect,
  TextAlign,
  AlphaType, 
  ColorType,
  Shader,
  ImageShader,
  Fill,
} from '@shopify/react-native-skia';
//import Slider from '@react-native-community/slider';
import { Slider } from 'react-native-awesome-slider';
import {Dimensions} from 'react-native';
import base64 from 'base64-js';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {
  faSquare,
  faArrowRight,
  faPaintBrush,
  faTrashAlt,
  faTrashCan,
  faUndo,
  faExchange,
  faWindowRestore,
  faWindowMaximize,
  faArrowUp,
  faArrowDown,
  faPlus,
  faSave,
  faX,
} from '@fortawesome/free-solid-svg-icons';
import ListOfChats from './ListOfChats';
import Video from 'react-native-video';
import { FFmpegKit } from 'ffmpeg-kit-react-native';
import RNFS from 'react-native-fs';
import uuid from 'react-native-uuid';
import { Buffer } from 'buffer';
import Animated, { useSharedValue, useAnimatedStyle, useDerivedValue, interpolate, withRepeat, withTiming }  from 'react-native-reanimated'; // puuttuu animnated
import {purple, yellow, cyan, black_white, green, blue, white, transparent} from './ColorFilters';
import StickerModal from './StickerModal';

import { TimeSticker } from './Stickers/RealWorldStickers/Time/TimeSticker';
import { TimeAndTemperatureSticker } from './Stickers/RealWorldStickers/Time/TimeAndTemperatureSticker';
import { TimeAndLocationSticker } from './Stickers/RealWorldStickers/Time/TimeAndLocationSticker';
import { TimeAndCoordinatesSticker } from './Stickers/RealWorldStickers/Time/TimeAndCoordinatesSticker';

import { LocationSticker } from './Stickers/RealWorldStickers/Location/LocationSticker';
import { LocationAndTimeSticker } from './Stickers/RealWorldStickers/Location/LocationAndTimeSticker';
import { LocationAndTemperatureSticker } from './Stickers/RealWorldStickers/Location/LocationAndTemperatureSticker';
import { LocationAndCoordinatesSticker } from './Stickers/RealWorldStickers/Location/LocationAndCoordinatesSticker';

import { TemperatureSticker } from './Stickers/RealWorldStickers/Temperature/TemperatureSticker';
import { TemperatureAndTimeSticker } from './Stickers/RealWorldStickers/Temperature/TemperatureAndTimeSticker';
import { TemperatureAndLocationSticker } from './Stickers/RealWorldStickers/Temperature/TemperatureAndLocationSticker';
import { TemperatureAndCoordinatesStickers } from './Stickers/RealWorldStickers/Temperature/TemperatureAndCoordinatesStickers';

import { Stickerbase } from './Stickers/Stickerbase';

import { LocationStickerRealTime } from './Stickers/LocationStickerRealTime';
import { CurrenTimeSticker } from './Stickers/CurrentTimeSticker';
import { HelloSticker } from './Stickers/HelloSticker';
import { ThankYouSticker } from './Stickers/ThankYouSticker';
import { ImageStickerRender } from './Stickers/ImageStickerRender';
import { BetterLateThanNever } from './Stickers/BetterLateThanNever';
import { NoCryingOverMilk } from './Stickers/NoCryingOverMilk';
import { GetMeSomeCoffee } from './Stickers/GetMeSomeCoffee';
import { NotToday } from './Stickers/NotToday';
import { CatIsOutTheBag } from './Stickers/CatIsOutTheBag';
import { CallItADay } from './Stickers/CallItADay';
import { address } from '../App';
import Geolocation from 'react-native-geolocation-service';
import { Weather } from './Stickers/Weather';
import { socket } from '../App';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import FriendlistModal from './FriendlistModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from 'react-native-image-crop-picker';
import {
  mintBlendShader,
  bluePinkBlendShader,
  lavenderBlendShader,
  lemonBlendShader,
  greenBlendShader,
  cyanBlendShader,
  yellowBlendShader,
  purpleBlendShader,
  cyanShader,
  yellowShader,
  blueShader,
  greenShader,
  redShader,
  purpleShader,
  chromaticAberrationShader,
  edgeDetectShader,
  glitchShader,
  grayscaleShader,
  halftoneShader,
  invertShader,
  noiseDistortionShader,
  pixelShader,
  posterizeShader,
  radialBlurShader,
  rainbowShader,
  rippleShader,
  scanlineShader,
  sepiaShader,
  swirlShader,
  vignetteShader,
  waveShader,
} from './ShaderFilters';
import { NUMBER_OF_FONTS } from './Stickers/FontList';

const shaders = [
  mintBlendShader,
  bluePinkBlendShader,
  lavenderBlendShader,
  lemonBlendShader,
  greenBlendShader,
  cyanBlendShader,
  yellowBlendShader,
  purpleBlendShader,
  cyanShader,
  yellowShader,
  blueShader,
  greenShader,
  redShader,
  purpleShader,
  pixelShader,
  waveShader,
  vignetteShader,
  //edgeDetectShader,
  chromaticAberrationShader,
  radialBlurShader,
  rainbowShader,
  rippleShader,
  sepiaShader,
  invertShader,
  grayscaleShader,
  glitchShader,
  scanlineShader,
  swirlShader,
  noiseDistortionShader,
  posterizeShader,
  halftoneShader,
];

const shuffleShaders = (listOfShaders) => {
  const shaders = [...listOfShaders];
 /*  return shaders; */
  for(let i = shaders.length - 1; i >0; i--) {
    const j = Math.floor(Math.random()* (i + 1));
    [shaders[i], shaders[j]] =  [shaders[j], shaders[i]];
  }
  return shaders; 
}

const PhotoEditor = ({
  firstImage,
  secondImage,
  thirdImage,
  onRemovePhotoFromEditor,
  onImageSend,
  onRedoPhoto,
  servers,
  requiredData,
  sendlistOpenProp,
  onSendlistClose,
  navigationVisibiltyHidden,
  navigationVisibiltyVisible,
  isFirstMediaVideo,
  serverRecentMessage,
  onTakeFriendImage,
  invitesList,
  giveFeedbackToUser,
  showFriendList,
  changeServerImageServer,
  userName,
  getUserIdToken,
  onToggleFriendList,
  updateLocalMessages,
  handleUpdateRenderOnChangeServerImage,
  handleRemoveItemFromInviteList,
  onCreatePostUpdate,
  bShowRemovePhotoPopUp,
  onBchangeRemovePhotoPopUp
}) => {
  const [paths, setPaths] = useState([]);
  const [brushMagnitude, setBrushMagnitude] = useState(2);
  const [sidePhotoMagnitude, setSidePhotoMagnitude] = useState(1);
  const colors = ['#FF5733', '#33FF57', '#5733FF', '#FFD133', '#33C4FF'];
  const [brushcolor, setBrushcolor] = useState('black');
  const [bpaintActive, setBpaintActive] = useState(false);
  const [bSidePhotoScalerActive, setBsidePhotoScalerActive] = useState(false);
  const [bStickerModalOpen, setbStickerModalOpen] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  const ref = useCanvasRef();
  const filterRef = useCanvasRef();
  const [mainImage, setMainImage] = useState(null);
  const [sideImage, setSideImage] = useState(null);
  const [friendImage, setFriendImage] = useState(null);
  const inputRefs = useRef([]);
  const [IsRemoveMessageVisible, setIsRemoveMessageVisible] = useState(false);
  const [editedImage, setEditedImage] = useState('');
  const [videoFilter, setVideoFilter] = useState('');
  const [sendlistOpen, setSendlistOpen] = useState(false);
  const [photoAsSnapshot, setPhotoAsSnapshot] = useState('');
  const [text, setText] = useState([]);
  const [pressedIndex, setPressedIndex] = useState(null);
  const largerSidePhotoPanY = useSharedValue(0);
  const largerSidePhotoPanYpreviousValue = useSharedValue(0);
  const largerSidePhotoPanYderived = useDerivedValue(() => largerSidePhotoPanY.value);
  const largerSidePhotoPanX = useSharedValue(-580);
  const largerSidePhotoPanXpreviousValue = useSharedValue(0);
  const largerSidePhotoPanXderived = useDerivedValue(() => largerSidePhotoPanX.value);
  const [sidePhotoFormat, setSidePhotoFormat] = useState(false); //true = large
  const output = `/data/user/0/com.screenshotapp/cache/output.mp4`; 
  const [saveButtonPressed, setSaveButtonPressed] = useState(false);
  const [sidePhotoHorizontalLocation, setSidePhotoHorizontalLocation] = useState(false); // true = bottom
  const [inputHeight, setInputHeight] = useState(40);
  const randomShaders = useMemo(() => shuffleShaders(shaders), []);
  const video1Ref = useRef(null);
  const video2Ref = useRef(null);
  const isPlaying = false; 

  const m = 0.7 * sidePhotoMagnitude;
  /* 260/256 on y */
  /* 154.3, 150 on x */
  const outerBorder = rrect(rect(18.5, 45.5, 154.3 * m, 260 * m), 20, 20);
  const innerBorder = rrect(rect(20, 25, 0, 0), 21, 21);

  const maskOuter2 = rrect(rect(19 + sidePhotoMagnitude, 46 + sidePhotoMagnitude, 150 * m, 256 * m), 20, 20);
  const maskInner2 = rrect(rect(0, 0, 0, 0), 0, 0);

  const progress = useSharedValue(30);
  const min = useSharedValue(0);
  const max = useSharedValue(100);

  const sidePhotoScalerProgress = useSharedValue(1);
  const sidePhotoScalerMin = useSharedValue(1);
  const sidePhotoScalerMax = useSharedValue(3);

  const LargeOuter = rrect(
    rect(
      19.5,
      sidePhotoHorizontalLocation ? 376 : 23,
      350,
      sidePhotoHorizontalLocation ? 323 : 300,
    ),
    30,
    30,
  ); // const LargeOuter = rrect(rect(19.5, 23, 350, 300), 30, 30);
  const LargeInner = rrect(rect(20, 25, 0, 0), 0, 0);
  const LargerOuterBorder = rrect(
    rect(
      17.5,
      sidePhotoHorizontalLocation ? 374 : 22,
      354.3,
      sidePhotoHorizontalLocation ? 327 : 302,
    ),
    30,
    30,
  ); //  const LargerOuterBorder = rrect(rect(17.5, 22, 354.3, 302), 30, 30);
  const LargeInnerBorder = rrect(rect(20, 25, 0, 0), 21, 21);

  const COMPONENTS = {
    TIME: 'time',
    TIME_AND_LOCATION_STICKER: 'time_and_location_sticker',
    TIME_AND_TEMPERATURE_STICKER: 'time_and_temperature_sticker',
    TIME_AND_COORDINATES_STICKER: 'time_and_coordinates_sticker',

    LOCATION: 'location',
    LOCATION_AND_COORDINATES_STICKER: 'location_and_coordinates_sticker',
    LOCATION_AND_TEMPERATURE_STICKER: 'location_and_temperature_sticker',
    LOCATION_AND_TIME_STICKER: 'location_and_time_sticker',

    TEMPERATURE_STICKER: 'temperature_sticker',
    TEMPERATURE_AND_COORDINATES_STICKER: 'temperature_and_coordinates_sticker',
    TEMPERATURE_AND_LOCATION_STICKER: 'temperature_and_location_sticker',
    TEMPERATURE_AND_TIME_STICKER: 'temperature_and_time_sticker',

    TEXT_STICKER: 'text_sticker',






    /* no gout */
    WEATHER_STICKER: 'weather_sticker',
    HELLO_STICKER: 'hello_sticker',
    THANKS_STICKER: 'thanks_sticker',
    GET_ME_SOME_COFFEE_STICKER: 'get_me_some_coffee_sticker',
    NO_CRYING_OVER_MILK_STICKER: 'no_crying_over_milk_sticker',
    NOT_TODAY_STICKER: 'not_today_sticker',
    CAT_IS_OUT_OF_THE_BAG_STICKER: 'cat_is_out_of_the_bag_sticker',
    CALL_IT_A_DAY_STICKER: 'call_it_a_day_sticker',
    BETTER_LATE_THAN_NEVER_STICKER: 'better_late_than_never_sticker' 
  };

  const COMPONENT_MAP = {
    [COMPONENTS.TIME]: TimeSticker,
    [COMPONENTS.TIME_AND_LOCATION_STICKER]: ImageStickerRender,
    [COMPONENTS.TIME_AND_TEMPERATURE_STICKER]: ImageStickerRender,
    [COMPONENTS.TIME_AND_COORDINATES_STICKER]: ImageStickerRender,

    [COMPONENTS.LOCATION]: LocationSticker,
    [COMPONENTS.LOCATION_AND_COORDINATES_STICKER]: ImageStickerRender,
    [COMPONENTS.LOCATION_AND_TEMPERATURE_STICKER]: ImageStickerRender,
    [COMPONENTS.LOCATION_AND_TIME_STICKER]: ImageStickerRender,

    [COMPONENTS.TEMPERATURE_STICKER]: ImageStickerRender,
    [COMPONENTS.TEMPERATURE_AND_COORDINATES_STICKER]: ImageStickerRender,
    [COMPONENTS.TEMPERATURE_AND_LOCATION_STICKER]: ImageStickerRender,
    [COMPONENTS.TEMPERATURE_AND_TIME_STICKER]: ImageStickerRender,

    [COMPONENTS.WEATHER_STICKER]: ImageStickerRender,

    [COMPONENTS.TEXT_STICKER]: ImageStickerRender,


    /* kesken eräset */
    [COMPONENTS.HELLO_STICKER]: ImageStickerRender,
    [COMPONENTS.THANKS_STICKER]: ImageStickerRender,
    [COMPONENTS.GET_ME_SOME_COFFEE_STICKER]: ImageStickerRender,
    [COMPONENTS.NO_CRYING_OVER_MILK_STICKER]: ImageStickerRender,
    [COMPONENTS.NOT_TODAY_STICKER]: ImageStickerRender,
    [COMPONENTS.CAT_IS_OUT_OF_THE_BAG_STICKER]: ImageStickerRender,
    [COMPONENTS.CALL_IT_A_DAY_STICKER]: ImageStickerRender,
    [COMPONENTS.BETTER_LATE_THAN_NEVER_STICKER]: ImageStickerRender,
  };

  const stickerSizeCorrect = 1.5

  const selectedComponents = [
    { type: COMPONENTS.TIME, x: 0, y: 0, width: 170, height: 100,  }, 
    { type: COMPONENTS.TIME_AND_LOCATION_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    { type: COMPONENTS.TIME_AND_TEMPERATURE_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    { type: COMPONENTS.TIME_AND_COORDINATES_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    
    { type: COMPONENTS.LOCATION, x: 0, y: 0, width: 145, height: 100, }, 
    { type: COMPONENTS.LOCATION_AND_COORDINATES_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    { type: COMPONENTS.LOCATION_AND_TEMPERATURE_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    { type: COMPONENTS.LOCATION_AND_TIME_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    
    { type: COMPONENTS.TEMPERATURE_STICKER, x: 0, y: 0, width: 160, height: 80,  }, 
    { type: COMPONENTS.TEMPERATURE_AND_COORDINATES_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    { type: COMPONENTS.TEMPERATURE_AND_LOCATION_STICKER, x: 0, y: 0, width: 110, height: 60,  },
    { type: COMPONENTS.TEMPERATURE_AND_TIME_STICKER, x: 0, y: 0, width: 110, height: 60,  },

    
    { type: COMPONENTS.WEATHER_STICKER, x: 0, y: 0, width: 160, height: 80,  },

    { type: COMPONENTS.TEXT_STICKER, x: 0, y: 0, width: 160, height: 80,  },

    /* kesken eräset */
    { type: COMPONENTS.HELLO_STICKER, x: 0, y: 0, width: 150 * 1.2, height: 75 * 1.4, }, //marginBottom: 1.82, marginRight: 0.65
    { type: COMPONENTS.THANKS_STICKER, x: 50, y: 50, width: 160 * 1.2, height: 160 * 1.2,  }, 
    { type: COMPONENTS.GET_ME_SOME_COFFEE_STICKER, x: 50, y: 50, width: 160, height: 80,  },
    { type: COMPONENTS.NO_CRYING_OVER_MILK_STICKER, x: 50, y: 50, width: 160, height: 80,  },
    { type: COMPONENTS.NOT_TODAY_STICKER, x: 50, y: 50, width: 160, height: 160,  },
    { type: COMPONENTS.CAT_IS_OUT_OF_THE_BAG_STICKER, x: 50, y: 50, width: 160, height: 80,  },
    { type: COMPONENTS.CALL_IT_A_DAY_STICKER, x: 50, y: 50, width: 160, height: 80,  },
    { type: COMPONENTS.BETTER_LATE_THAN_NEVER_STICKER, x: 50, y: 50, width: 160, height: 80,  },
  ];

  const numComponents = 50;

  const xAxisRandomizer = Math.floor(Math.random() * 3);
  const yAxisRandomizer = Math.floor(Math.random() * 3);
  const xAxisRandomized = xAxisRandomizer === 0 ? 0 : xAxisRandomizer === 1 ? -40 : +20;
  const yAxisRandomized = yAxisRandomizer === 0 ? 1 : yAxisRandomizer === 1 ? 0.5 : 1.75;

  const xAxisStarterLocation = 100 + xAxisRandomized;
  const yAxisStarterLocation = 270 * yAxisRandomized;

  const lastRenderedStickerName = useRef("");

  const [selectedStickers, setSelectedStickers] = useState([]); 
  const [selectedIndex, setSelectedIndex] = useState(null); 
  const [selectedTextboxIndex, setSelectedTextboxIndex] = useState(null); 
  const [stickerId, setStickerId] = useState([]);
  const [weatherInfo , setWeatherInfo ] = useState();
  const translationX = Array.from({ length: numComponents }, () => useSharedValue(xAxisStarterLocation + 40)); //+40 to center it roughly 
  const translationY = Array.from({ length: numComponents }, () => useSharedValue(yAxisStarterLocation - 15)); //-15 to center it roughly
  const containerTranslationX = Array.from({ length: numComponents }, () => useSharedValue(xAxisStarterLocation));
  const containerTranslationY = Array.from({ length: numComponents }, () => useSharedValue(yAxisStarterLocation));
  
  const prevTranslationX = Array.from({ length: numComponents }, () => useSharedValue(0));
  const prevTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));
  
  const [selectedComponent, setSelectedComponent] = useState([]);

  const scales = Array.from({ length: numComponents }, () => useSharedValue(1.5 * stickerSizeCorrect)); // 1 alkuperänen
  const prevScales = Array.from({ length: numComponents }, () => useSharedValue(1 * stickerSizeCorrect));
  
  const rotations =  Array.from({ length: numComponents }, () => useSharedValue(0));

  const [imageStickers, setImageStickers] = useState([]);

  const handleStickerImage = (image) => {
    //console.log("image")
    setImageStickers((prev) => {
      const updatedImageStickers = [...prev];
      updatedImageStickers.push(image);
      return updatedImageStickers;
    });
    setUsedStickersRequireSaving([]);
  };

  const lat = weatherInfo?.lat ? weatherInfo.lat.toFixed(4) + " °N" : "";
  const lon = weatherInfo?.lon ? weatherInfo.lon.toFixed(4) + " °E": "";
  const coordinates = lat + ", " + lon;
  const temperature = weatherInfo?.temp ? weatherInfo.temp.toFixed(0).toString() + "°C" : "";
  const town = weatherInfo?.town ? weatherInfo.town.toString() : ""; 
  const time = new Date();
  const hours = time.getHours() < 10 ? '0' + time.getHours() : time.getHours();
  const minutes = time.getMinutes() < 10 ? '0' + time.getMinutes() : time.getMinutes();
  const currentTime = hours + ':' + minutes;

  /* reactin takia ei näin */
  const stickersRequireSaving = [
    null, //<Time>
   // <TimeAndLocationSticker key={0} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage} />,
    <Stickerbase //TimeAndLocation
      key={0}
      weatherInfo={weatherInfo}
      upperStickerText={currentTime}
      lowerStickerText={town}
      stickerName={'TimeAndLocation'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-75}
      upperStickerY={10}
      upperStickerScale={2}
      lowerStickerX={0}
      lowerStickerY={100}
      lowerStickerScale={1}
    />,
   // <TimeAndTemperatureSticker key={1} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage} />,
    <Stickerbase //TimeAndTemperature
      key={1}
      weatherInfo={weatherInfo}
      upperStickerText={currentTime}
      lowerStickerText={temperature}
      stickerName={'TimeAndTemperature'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-25}
      upperStickerY={10}
      upperStickerScale={2}
      lowerStickerX={50}
      lowerStickerY={100}
      lowerStickerScale={1}
    />,
    //<TimeAndCoordinatesSticker key={2} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>,
    <Stickerbase //TimeAndCoordinates
      key={2}
      weatherInfo={weatherInfo}
      upperStickerText={currentTime}
      lowerStickerText={coordinates}
      stickerName={'TimeAndCoordinates'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-75}
      upperStickerY={10}
      upperStickerScale={2}
      lowerStickerX={20}
      lowerStickerY={220}
      lowerStickerScale={0.5}
    />,
    null, //Location
   // <LocationAndTimeSticker key={3} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage} />,
    <Stickerbase //LocationAndTime
      key={3}
      weatherInfo={weatherInfo}
      upperStickerText={town}
      lowerStickerText={currentTime}
      stickerName={'LocationAndTime'}
      handleStickerImage={handleStickerImage}
      upperStickerX={0}
      upperStickerY={40}
      upperStickerScale={1}
      lowerStickerX={-140}
      lowerStickerY={150}
      lowerStickerScale={0.7}
    />,
   // <LocationAndTemperatureSticker key={4} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage} />,
    <Stickerbase //LocationAndTemperature
      key={4}
      weatherInfo={weatherInfo}
      upperStickerText={town}
      lowerStickerText={temperature}
      stickerName={'LocationAndTemperature'}
      handleStickerImage={handleStickerImage}
      upperStickerX={0}
      upperStickerY={40}
      upperStickerScale={1.3}
      lowerStickerX={-60}
      lowerStickerY={160}
      lowerStickerScale={0.7}
    />,
 //  <LocationAndCoordinatesSticker key={5} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage} />,
    <Stickerbase //LocationAndCoordinates
      key={5}
      weatherInfo={weatherInfo}
      upperStickerText={town}
      lowerStickerText={coordinates}
      stickerName={'LocationAndCoordinates'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-0}
      upperStickerY={40}
      upperStickerScale={1.3}
      lowerStickerX={20}
      lowerStickerY={220}
      lowerStickerScale={0.5}
    />,
   //  <TemperatureSticker key={6} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage} />,
    <Stickerbase //Temperature
      key={6}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={'asd'}
      stickerName={'Temperature'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-55}
      upperStickerY={0}
      upperStickerScale={2}
      lowerStickerX={0}
      lowerStickerY={0}
      lowerStickerScale={0}
    />,
  //  <TemperatureAndTimeSticker key={7} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>,
    <Stickerbase //TemperatureAndTimeSticker
      key={7}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={currentTime}
      stickerName={'TemperatureAndTimeSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-70}
      upperStickerY={10}
      upperStickerScale={2}
      lowerStickerX={0}
      lowerStickerY={100}
      lowerStickerScale={1}
    />,
   // <TemperatureAndLocationSticker key={8} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>,
    <Stickerbase //TemperatureAndLocationSticker
      key={8}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={town}
      stickerName={'TemperatureAndLocationSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-55}
      upperStickerY={10}
      upperStickerScale={2}
      lowerStickerX={-40}
      lowerStickerY={100}
      lowerStickerScale={1}
    />,
    //<TemperatureAndCoordinatesStickers key={9} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>,

    <Stickerbase //TemperatureAndCoordinatesSticker
      key={9}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={coordinates}
      stickerName={'TemperatureAndCoordinatesSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-60}
      upperStickerY={10}
      upperStickerScale={2}
      lowerStickerX={40}
      lowerStickerY={220}
      lowerStickerScale={0.5}
    />,

    /* lazy increase likely ness of it */
    <Stickerbase //Text sticker
      key={11}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={'asd'}
      stickerName={'TextSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-55}
      upperStickerY={0}
      upperStickerScale={1}
      lowerStickerX={0}
      lowerStickerY={0}
      lowerStickerScale={0}
    />,
    <Stickerbase //Text sticker
      key={12}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={'asd'}
      stickerName={'TextSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-55}
      upperStickerY={0}
      upperStickerScale={1}
      lowerStickerX={0}
      lowerStickerY={0}
      lowerStickerScale={0}
    />,
    <Stickerbase //Text sticker
      key={13}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={'asd'}
      stickerName={'TextSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-55}
      upperStickerY={0}
      upperStickerScale={1}
      lowerStickerX={0}
      lowerStickerY={0}
      lowerStickerScale={0}
    />,
    <Stickerbase //Text sticker
      key={14}
      weatherInfo={weatherInfo}
      upperStickerText={temperature}
      lowerStickerText={'asd'}
      stickerName={'TextSticker'}
      handleStickerImage={handleStickerImage}
      upperStickerX={-55}
      upperStickerY={0}
      upperStickerScale={1}
      lowerStickerX={0}
      lowerStickerY={0}
      lowerStickerScale={0}
    />,

    // <Weather key={3} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>,
    // <TimeAndTemperatureSticker key={3} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>,
    /* 
    null,
    null,
    <HelloSticker key={0} handleStickerImage={handleStickerImage} />,
    <ThankYouSticker key={1} handleStickerImage={handleStickerImage} />,
    <GetMeSomeCoffee key={4} handleStickerImage={handleStickerImage}/>,
    <NoCryingOverMilk key={5} handleStickerImage={handleStickerImage}/>,
    <NotToday key={6} handleStickerImage={handleStickerImage}/>,
    <CatIsOutTheBag key={7} handleStickerImage={handleStickerImage}/>,
    <CallItADay key={8} handleStickerImage={handleStickerImage}/>,
    <BetterLateThanNever key={9} handleStickerImage={handleStickerImage}/>,
 */
  ];

  const stickersRequireSaving1 = [
    null, // Time
    { // TimeAndLocation
      stickerName: "TimeAndLocation",
      upperStickerText: currentTime,
      lowerStickerText: town,
      upperStickerX: -75,
      upperStickerY: 10,
      upperStickerScale: 2,
      lowerStickerX: 0,
      lowerStickerY: 100,
      lowerStickerScale: 1,
    },
    { // TimeAndTemperature
      stickerName: "TimeAndTemperature",
      upperStickerText: currentTime,
      lowerStickerText: temperature,
      upperStickerX: -25,
      upperStickerY: 10,
      upperStickerScale: 2,
      lowerStickerX: 50,
      lowerStickerY: 100,
      lowerStickerScale: 1,
    },
    { // TimeAndCoordinates
      stickerName: "TimeAndCoordinates",
      upperStickerText: currentTime,
      lowerStickerText: coordinates,
      upperStickerX: -75,
      upperStickerY: 10,
      upperStickerScale: 2,
      lowerStickerX: 20,
      lowerStickerY: 220,
      lowerStickerScale: 0.5,
    },
    null, // Location
    { // LocationAndTime
      stickerName: "LocationAndTime",
      upperStickerText: town,
      lowerStickerText: currentTime,
      upperStickerX: 0,
      upperStickerY: 40,
      upperStickerScale: 1,
      lowerStickerX: -140,
      lowerStickerY: 150,
      lowerStickerScale: 0.7,
    },
    { // LocationAndTemperature
      stickerName: "LocationAndTemperature",
      upperStickerText: town,
      lowerStickerText: temperature,
      upperStickerX: 0,
      upperStickerY: 40,
      upperStickerScale: 1.3,
      lowerStickerX: -60,
      lowerStickerY: 160,
      lowerStickerScale: 0.7,
    },
    { // LocationAndCoordinates
      stickerName: "LocationAndCoordinates",
      upperStickerText: town,
      lowerStickerText: coordinates,
      upperStickerX: 0,
      upperStickerY: 40,
      upperStickerScale: 1.3,
      lowerStickerX: 20,
      lowerStickerY: 220,
      lowerStickerScale: 0.5,
    },
    { // Temperature
      stickerName: "Temperature",
      upperStickerText: temperature,
      lowerStickerText: "asd",
      upperStickerX: -55,
      upperStickerY: 0,
      upperStickerScale: 2,
      lowerStickerX: 0,
      lowerStickerY: 0,
      lowerStickerScale: 0,
    },
    { // TemperatureAndTime
      stickerName: "TemperatureAndTimeSticker",
      upperStickerText: temperature,
      lowerStickerText: currentTime,
      upperStickerX: -70,
      upperStickerY: 10,
      upperStickerScale: 2,
      lowerStickerX: 0,
      lowerStickerY: 100,
      lowerStickerScale: 1,
    },
    { // TemperatureAndLocation
      stickerName: "TemperatureAndLocationSticker",
      upperStickerText: temperature,
      lowerStickerText: town,
      upperStickerX: -55,
      upperStickerY: 10,
      upperStickerScale: 2,
      lowerStickerX: -40,
      lowerStickerY: 100,
      lowerStickerScale: 1,
    },
    { // TemperatureAndCoordinates
      stickerName: "TemperatureAndCoordinatesSticker",
      upperStickerText: temperature,
      lowerStickerText: coordinates,
      upperStickerX: -60,
      upperStickerY: 10,
      upperStickerScale: 2,
      lowerStickerX: 40,
      lowerStickerY: 220,
      lowerStickerScale: 0.5,
    },
    { // TextSticker variants
      stickerName: "TextSticker",
      upperStickerText: temperature,
      lowerStickerText: "asd",
      upperStickerX: -55,
      upperStickerY: 0,
      upperStickerScale: 1,
      lowerStickerX: 0,
      lowerStickerY: 0,
      lowerStickerScale: 0,
    },
    { // TextSticker
      stickerName: "TextSticker",
      upperStickerText: temperature,
      lowerStickerText: "asd",
      upperStickerX: -55,
      upperStickerY: 0,
      upperStickerScale: 1,
      lowerStickerX: 0,
      lowerStickerY: 0,
      lowerStickerScale: 0,
    },
    { // TextSticker
      stickerName: "TextSticker",
      upperStickerText: temperature,
      lowerStickerText: "asd",
      upperStickerX: -55,
      upperStickerY: 0,
      upperStickerScale: 1,
      lowerStickerX: 0,
      lowerStickerY: 0,
      lowerStickerScale: 0,
    },
    { // TextSticker
      stickerName: "TextSticker",
      upperStickerText: temperature,
      lowerStickerText: "asd",
      upperStickerX: -55,
      upperStickerY: 0,
      upperStickerScale: 1,
      lowerStickerX: 0,
      lowerStickerY: 0,
      lowerStickerScale: 0,
    },
  ];

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        socket.emit("getCurrentWeather", latitude, longitude);

        socket.once("getCurrentWeatherResponse", (result) => {
          const weatherInfo = {...result};
          weatherInfo['lat'] = latitude;
          weatherInfo['lon'] = longitude;
          setWeatherInfo(weatherInfo); //{"country": "United States of America", "mood": "Cloudy", "temp": 15.2, "town": "Mountain View"}
        })
      },
      (error) => {
        console.log(error.message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  useEffect(() => {
    getLocation(); 
  }, []);

  const [ usedStickersRequireSaving, setUsedStickersRequireSaving ] = useState([]);

  const [inputFields, setInputFields] = useState([]); 

  const addTextInputField = ( x,y ) => {
    const newIndex = inputFields.length;
    setSelectedTextboxIndex(newIndex)
    inputTranslationY[newIndex].value = -200;
    previousInputTranslationY[newIndex].value = -200;
    console.log(newIndex)
    setInputFields([...inputFields, { index: newIndex, text: '' }]);
    setClickAwayOpen(true);
    setTimeout(() => inputRefs.current[newIndex].focus(), 50);  
  };

  const updateCurrentSelectedIndex = (index) => {  

    if(translationY[index].value > 650) {
      removeSticker(index);
    }

    if (selectedIndex === index) {
      return;
    }
   setSelectedIndex(index);

  };

  const updateCurrentTextboxSelectedIndex = (index) => {  
    if (selectedTextboxIndex === index) {
      return;
    }
    setSelectedTextboxIndex(index);
  };

  const [selectedFilter, setSelectedFilter] = useState(0);
  const [currentFilter, setCurrentFilter] = useState(transparent);

  useEffect(() => {
    if(!isFirstMediaVideo) return;
    switch(selectedFilter) {
      case 0:
        setCurrentFilter(transparent);
        break;
      case 1:
        setCurrentFilter(purple);
        break;
      case 2:
        setCurrentFilter(yellow);
        break;
      case 3:
        setCurrentFilter(cyan);
        break;
      case 4:
        setCurrentFilter(black_white);
        break;
      case 5:
        setCurrentFilter(green);
        break;
      case 6:
        setCurrentFilter(blue);
        break;
      case 7:
        setCurrentFilter(white);
        break;
      case 8:
        setCurrentFilter(transparent);
        setSelectedFilter(0)
      default:
        setCurrentFilter(transparent);
        break;
    }
  },[selectedFilter]);

  const [currentShaderFilter, setCurrentShaderFilter] = useState(0); 
  const currentSticker = useRef(-1);

  useEffect(() => {
    //0 tarrat slotti vois olla varattu filtteri tarralle.. 

    setSelectedComponent((prev) => {
        const update = [...prev];
        update.splice(0, 1);
        return update;
      });

      setStickerId((prev) => {
        const update = [...prev];
        update.splice(0, 1);
        return update;
      });

      setSelectedStickers((prev) => {
        const update = [...prev];
        update.splice(0, 1);
        return update;
      });

      setImageStickers((prev) => {
        const update = [...prev];
        update.splice(0, 1);  
        return update;
      });
     
      if (selectedFilter === 0 || selectedFilter === 18) {
        setCurrentShaderFilter('');
        if (selectedFilter === 18) setSelectedFilter(0); 
      } else if (selectedFilter >= 1 && selectedFilter <= randomShaders.length) {
        setCurrentShaderFilter(randomShaders[selectedFilter - 1]);
        const stickers = Array.from({length: stickersRequireSaving1.length -1}, 
          (_, i) => i
        )

        for (let i = stickers.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [stickers[i], stickers[j]] = [stickers[j], stickers[i]];
        }

        currentSticker.current = stickersRequireSaving1.length === currentSticker.current ? 0 : currentSticker.current + 1;  

        const bAlways = true ? stickers.length -1 : stickers.length + 10;
        const index = Math.floor(Math.random() * bAlways) + 1;
     /*    addSticker(12);  
        return;    */ 

       // console.log("stickers[currentSticker.current", currentSticker.current)
        if(stickers[currentSticker.current]) {
          addSticker(stickers[currentSticker.current]);
        }  
      } else {
        setCurrentShaderFilter('');
      }
  }, [selectedFilter, randomShaders ]);

  const renderedStickers = useMemo(() => {
    if (
      Array.isArray(usedStickersRequireSaving) &&
      usedStickersRequireSaving.length > 0 &&
      lastRenderedStickerName.current !== usedStickersRequireSaving[0]?.stickerName
    ) {
      console.log("last sticker name", usedStickersRequireSaving[0]?.stickerName);
      lastRenderedStickerName.current = usedStickersRequireSaving[0]?.stickerName;

      return usedStickersRequireSaving.map((sticker) => (
        <Stickerbase
          key={sticker.id}
          weatherInfo={weatherInfo}
          handleStickerImage={handleStickerImage}
          font={sticker.font}
          {...sticker}
        />
      ));
    }
    return null;
  }, [usedStickersRequireSaving, weatherInfo, handleStickerImage]);

  useEffect(() => {
    // Play both videos on load
    setTimeout(() => {
      if (video1Ref.current && video2Ref.current) {
        video1Ref.current.seek(0);
        video2Ref.current.seek(0);
      }
    }, 1000); // refs are ready
  }, []);

  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.2, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const noficationDotAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const [paragraphMessages, setParagraphMessages] = useState([]); 

  const paragraphs = useMemo(() => {
    return paragraphMessages.map((message) => {
      const textStyle = {
        fontSize: 16,
        color: Skia.Color("#fff"),
      };
      const para = Skia.ParagraphBuilder.Make({
        textAlign: TextAlign.Center,
      })
        .pushStyle(textStyle)
        .addText(message)
        .build();
  
      para.layout(200);
      return para;
    });
  }, [paragraphMessages]);


  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (firstImage && !isFirstMediaVideo) {
      const skImageData = Skia.Data.fromBase64(firstImage);
      setMainImage(Skia.Image.MakeImageFromEncoded(skImageData));
    }
    if (secondImage) {
      const skImageData = Skia.Data.fromBase64(secondImage);
      setSideImage(Skia.Image.MakeImageFromEncoded(skImageData));
      const originalWidth = Skia.Image.MakeImageFromEncoded(skImageData).getImageInfo().width;
      const originalHeight = Skia.Image.MakeImageFromEncoded(skImageData).getImageInfo().height;
      const ds = 0.85
      const desiredWidth = 134.4 * ds;
      const desiredHeight = 238.9 * ds;

      const widthScalingFactor = desiredWidth / originalWidth;
      const heightScalingFactor = desiredHeight / originalHeight;

      const width = originalWidth * widthScalingFactor;
      const height = originalHeight * heightScalingFactor;
      setImageDimensions({ width, height });
      //console.log(Skia.Image.MakeImageFromEncoded(skImageData).getImageInfo().height * 0.27)
      //console.log(Skia.Image.MakeImageFromEncoded(skImageData).getImageInfo().width * 0.27)
    }
  }, [firstImage, secondImage]);

   useEffect(() => {
      if(thirdImage) {
        const skImageData = Skia.Data.fromBase64(thirdImage);
        setFriendImage(Skia.Image.MakeImageFromEncoded(skImageData));
      }
  }, [thirdImage]) 

  const currentPathRef = useRef(null);

  const onDrawingStart = useCallback(
    (touchInfo) => {
      if (bpaintActive) {
        const { x, y } = touchInfo;
        const newPath = Skia.Path.Make();
        newPath.moveTo(x, y);
        currentPathRef.current = newPath;
        setPaths((oldPaths) => [...oldPaths, newPath]);
      }
    },
    [bpaintActive]
  );

  const onDrawingActive = useCallback(
    (touchInfo) => {
      if (bpaintActive && currentPathRef.current) {
        const { x, y } = touchInfo;
        const currentPath = currentPathRef.current;
        const lastPoint = currentPath.getLastPt();
        const xMid = (lastPoint.x + x) / 2;
        const yMid = (lastPoint.y + y) / 2;
        currentPath.quadTo(lastPoint.x, lastPoint.y, xMid, yMid);
      }
    },
    [bpaintActive]
  );

  const touchHandler = useTouchHandler(
    {
      onStart: onDrawingStart,
      onActive: onDrawingActive,
    },
    [onDrawingStart, onDrawingActive]
  );

  const handleColorChange = index => {
    setBrushcolor(colors[index]);
    setPressedIndex(index);
   // console.log(brushcolor);
  };

   const turnToBase64 = async () => {
    const image = ref.current?.makeImageSnapshot();
    if (image) {
      const bytes = image.encodeToBytes();
      const base64String = base64.fromByteArray(bytes);
      return base64String;
    }
    return null;
  }; 

  const turnFilterToBase64 = async () => {
    const filter = filterRef.current?.makeImageSnapshot();
    if (filter) {
      const bytes = filter.encodeToBytes();
      const base64String = base64.fromByteArray(bytes);
      return base64String;
    }
    return null;
  }; 

/*   const getPhotoAsBytes = async () => {
    const image = ref.current?.makeImageSnapshot();
    if (image) {
      const bytes = image.encodeToBytes();
      return bytes;
    }
    return null;
  }; */

  const getPhotoAsBytes = async () => {
    const image = ref.current?.makeImageSnapshot();
    setPhotoAsSnapshot(image);
    return image;
  }; 
 
  const convertToBytes = async (image) => {
  //  console.log("photoAsSnapshot" , image)
    const bytes = image.encodeToBytes();
    if(bytes) {
      return bytes;
    }
    return null;
  };

  const pixels = new Uint8Array(256 * 256 * 4);

  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 40;   
    pixels[i + 1] = 40;
    pixels[i + 2] = 40;
    pixels[i + 3] = 40; 
  }
  
  const data = Skia.Data.fromBytes(pixels);
  
  const img = Skia.Image.MakeImage(
    {
      width: 256,
      height: 256,
      alphaType: AlphaType.Opaque, 
      colorType: ColorType.RGBA_8888,
    },
    data,
    256 * 4
  );

  const deletePreviousPhoto = async () => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    return new Promise((resolve, reject) => {
      socket.emit("deletePhoto", userName, token);
  
      const handleDeletePreviousPhotoResponse = (result) => {
        console.log("deletePhotoResponse ", result)
        if (result.success) {
          resolve(true);
        } else {
          reject(false);
        }
      };
  
      socket.once("deletePhotoResponse", handleDeletePreviousPhotoResponse);
    });
  };
  
  const uploadImage = async (type, bytes, contentType, bProfilePicture) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;
    try {
      let extension, binaryBuffer;
      switch (type) {
        case 'image':
          extension = 'jpg';
          binaryBuffer = bytes.buffer;
          break;
        case 'video':
          extension = 'mp4';
          const fileBuffer = await RNFS.readFile(output, 'base64');
          binaryBuffer = Buffer.from(fileBuffer, 'base64');
          break;
        default:
          console.log('Unsupported file type');
          return;
      }

      //const key = `${Date.now()}-${uuid.v4()}.${extension}`;
      const key = bProfilePicture ? `photo-${Date.now()}-${uuid.v4()}.${extension}` : `media-${Date.now()}-${uuid.v4()}.${extension}`;

      if(bProfilePicture) {
        console.log("user profile delete happens")
        const bDeleteWasSuccess = await deletePreviousPhoto();
        if(!bDeleteWasSuccess) {
          giveFeedbackToUser("Failed to update profile photo", 1);
            return;
        }
      }

      const response = await fetch(`${address}generate-signed-url`, {
        //http://192.168.100.38:3001/generate-signed-url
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
        body: binaryBuffer,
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


  const switchImages = () => {
    if(sideImage && !isFirstMediaVideo) {
      setMainImage(sideImage);
      setSideImage(mainImage);
    }
  };

  const removePhotos = () => {
    onRemovePhotoFromEditor();
  };

  const redoLastPhoto = () => {
    onRedoPhoto();
  };

  const handlePaiting = () => {
    setBpaintActive(prev => !prev);
  };

  const handleScaleControlVisibility = () => {
    setBsidePhotoScalerActive(prev => !prev);
  };
  
  const handleOpenStickerModal = () => {
    setbStickerModalOpen(prev => !prev);
  };

  const star = () => {
    setSidePhotoHorizontalLocation(prev => !prev);
    if (sidePhotoHorizontalLocation) {
      largerSidePhotoPanY.value = -50
    } else {
      largerSidePhotoPanY.value = 150
    }
  };
 
  useEffect(() => {
    if(showFriendList) {
      toggleFriendList(false);
    }
  }, [invitesList])

  const selectSendRequestToUser = async (friendname) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    if(friendname === null) {
      takeFriendImage()
      return;
    }

    let userName = requiredData[1];
    socket.emit("alertFriendForGroupPhoto", token, userName, friendname);

    socket.on("alertFriendForGroupPhotoResponse", async(response) => {
    });
  };

  useEffect(()  => {
    const path = `${RNFS.TemporaryDirectoryPath}/secondSideImage.jpeg`; // Use a safe directory
  
   const downloadImage = async (url) => {
    try {
      const downloadResult = await RNFS.downloadFile({
        fromUrl: url,
        toFile: path,
      }).promise;
      return downloadResult;
    } catch (error) {
      console.log("Error downloading file:", error.message);
      return null;
    }
  };

  const saveImage = async (downloadResult) => {
    try {
      if (downloadResult && downloadResult.statusCode === 200) {
        const base64Str = await RNFS.readFile(path, 'base64');
        const skImageData = Skia.Data.fromBase64(base64Str);
        setFriendImage(Skia.Image.MakeImageFromEncoded(skImageData));
        await RNFS.unlink(path); // Remove the file after reading
      } else {
        console.log("Failed to save photo: Status Code:", downloadResult?.statusCode);
      }
    } catch (error) {
      console.log("Error processing file:", error.message);
    }
  };

  const processImage = async (url) => {
    const downloadResult = await downloadImage(url);
    await saveImage(downloadResult);
  };

  socket.on("receiveGroupPhotoReply", async ( url ) => {
    processImage(url); 
  });

  return() => {
    socket.off("receiveGroupPhotoReply");
  }
  }, [])

  const handleSendReply = async (serverName) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    const snapshot = await getPhotoAsBytes();
    const bytes = await convertToBytes(snapshot);
    const key = await uploadImage('image', bytes, 'image/jpeg', false);
    let userName = requiredData[1];
    socket.emit("replyFriendForGroupPhoto", token ,userName , serverName, key);
    giveFeedbackToUser('Image send send to friend!', 1);
    onImageSend();
  };

  const takeFriendImage = () => { 
    if(secondImage) {
      onTakeFriendImage();
    }
  };

  const bomba = () => {
    if(sideImage) {
      setSidePhotoFormat(prev => !prev);
    }
  };

  const forceUpdate = useForceUpdate();

  const callUndo = () => {
    if (paths.length > 0) {
      paths.pop();
      forceUpdate();
    }
  };

  const [isSetAsProfilePictureButtonPressed, setIsSetAsProfilePictureButtonPressed] = useState(false);
  
  const handleCropPicture = async (bProfilePicture, serverId) => {
    if (isFirstMediaVideo) {
      giveFeedbackToUser("Unsupported media type", 1);
      return;
    }

    console.log("served to change id is ", serverId);

    const photoAsBytes = await convertToBytes(photoAsSnapshot); 
    const base64String = Buffer.from(photoAsBytes).toString('base64');
    const tempLocalFilePath = bProfilePicture ? `${RNFS.DocumentDirectoryPath}/tempProfilePhoto.jpg` : `${RNFS.DocumentDirectoryPath}/tempServerImagePath.jpg`;
    await RNFS.writeFile(tempLocalFilePath, base64String, 'base64');
    
    if(photoAsBytes === null) {
      giveFeedbackToUser("Cropping image failed", 1);
      setIsSetAsProfilePictureButtonPressed(false);
      return;
    }
    
    rnImage.getSize(`file://${tempLocalFilePath}`, (width) => {
      ImagePicker.openCropper({
        path: 'file://' + tempLocalFilePath,
        width: width,
        height: width,
      })
        .then(async (image) => {
          const savedPath = image.path;
          const localFilePath = bProfilePicture ? `${RNFS.DocumentDirectoryPath}/profilePhoto.jpg` : `${RNFS.DocumentDirectoryPath}/tempServerImagePath.jpg`;
          console.log("localpath is ", localFilePath)
          try {
            await RNFS.moveFile(savedPath, localFilePath);
            /* Tämä pitäs tapahtua vasta on set */
            if(bProfilePicture) {
            //  AsyncStorage.setItem(`profilePicture/${userName}`, localFilePath);
            } else {
            //  await AsyncStorage.setItem(`serverImage/${serverId}`, `file://${localFilePath}`);
            }
            console.log('Image saved successfully:', localFilePath);
          } catch (error) {
            console.log('Error saving image:', error);
          }
        })
        .catch(error => {
          console.log('Error cropping image:', error);
          setIsSetAsProfilePictureButtonPressed(false);
        });
    }, (error) => {
        console.log('Error getting image size:', error);
    });
  };

  const removeItemFromInviteList = (id) => {
    handleRemoveItemFromInviteList(id);
  }

  const handleSetNewProfilePicture = async () => {
    const { success, token } = await getUserIdToken();
    if (!success) return;

    onImageSend(); //just returns to chat view
    let socket = requiredData[0];
    let userName = requiredData[1];
    let key;

    const localFilePath = `${RNFS.DocumentDirectoryPath}/profilePhoto.jpg`;
    await AsyncStorage.setItem(`profilePicture/${userName}`, localFilePath);

    let photoAsBytes = ''; 

    await RNFS.readFile(localFilePath, 'base64')
    .then(base64String => {
      const byteArray = Buffer.from(base64String, 'base64');
      photoAsBytes = byteArray;
    }); 

    if(photoAsBytes === null) {
      giveFeedbackToUser("Failed to set profile image", 1);
      return;
    }
    
    key = await uploadImage('image', photoAsBytes, 'image/jpeg', true);

    const message = {
      _id: socket.id + "/" + Date.now(),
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

    socket.emit('changeProfilePicture', userName, message, token, error => {
      if (error) {
        giveFeedbackToUser('Failed to change profile picture', 1);
        console.log('Error changing profile picture:', error);
      } else {
        console.log('Profile picture changed! ');
      }
    });
    handleUpdateRenderOnChangeServerImage();
    removePhotos();
  };

  const handleChangeServerImage = async (serverId) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;
    navigationVisibiltyVisible();
    onImageSend(); //just returns to chat view
    let socket = requiredData[0];
    let userName = requiredData[1];
    let key;

    if (isFirstMediaVideo) {
      giveFeedbackToUser("Unsupported media type", 1);
      return;
    }

    const localFilePath = `${RNFS.DocumentDirectoryPath}/tempServerImagePath.jpg`;
    AsyncStorage.setItem(`serverImage/${serverId}`, `file://${localFilePath}`);

    let photoAsBytes = ''; 

    await RNFS.readFile(localFilePath, 'base64')
    .then(base64String => {
      const byteArray = Buffer.from(base64String, 'base64');
      photoAsBytes = byteArray;
    }); 

    if(photoAsBytes === null) {
      giveFeedbackToUser("Failed to set profile image", 1);
      return;
    }
    
    key = await uploadImage('image', photoAsBytes, 'image/jpeg', false);

/*
     let photoAsBytes; 
    if (isFirstMediaVideo) {
      giveFeedbackToUser("Unsupported media type", 1);
      return;
    }  else {
      photoAsBytes = await convertToBytes(photoAsSnapshot); 
      if(photoAsBytes === null) {
        giveFeedbackToUser("Failed to send message", 1);
        return;
      }
      key = await uploadImage('image', photoAsBytes, 'image/jpeg', true);
    } */

    if (isFirstMediaVideo) {
      /* cannot be video */
      giveFeedbackToUser("Failed to change server image", 1);
      return; 
    } else {
      const message = {
        _id: socket.id + "/" + Date.now(),
        bMediaExists: true,
        user: userName,
        timestamp: new Date(),
        text: '',
        media: key,
      };

      socket.emit('updateServerImage', userName, message, token, serverId, false);
      /* 
            const base64String = Buffer.from(photoAsBytes).toString('base64');
            const localFilePath = `${RNFS.DocumentDirectoryPath}/tempServerImagePath.jpg`; 
            await RNFS.writeFile(localFilePath, base64String, 'base64');
            await AsyncStorage.setItem(`serverImage/${serverId}`, `file://${localFilePath}`);
      */
      setTimeout(() => {
        handleUpdateRenderOnChangeServerImage();
        console.log('Server image changed successfully');
      }, 5000) 
      removePhotos();
    }
  };

  const handleCreateNewPost = async (text) => {
    const { success, token } = await getUserIdToken();
    if (!success) return;
    navigationVisibiltyVisible();
    onImageSend(); //just returns to chat view
    let socket = requiredData[0];
    let userName = requiredData[1];
    let key;

    if (isFirstMediaVideo) {
        key = await uploadImage('video', output, 'video/mp4', false);
    } else {
      const photoAsBytes = await convertToBytes(photoAsSnapshot); 
      if(photoAsBytes === null) {
        giveFeedbackToUser("Failed to send message", 1);
        return;
      }
      key = await uploadImage('image', photoAsBytes, 'image/jpeg', false);
    }

    if (isFirstMediaVideo) {
      const message = {
     //   _id: socket.id + "/" + Date.now(),
        prevId: socket.id + Date.now(), 
        user: userName,
        timestamp: new Date(),
        isVideo: true,
        text: text,
        media: key,
        isTextPost: false,
      };
/* 
      socket.emit('createNewPost', userName, message, token, error => {
        if (error) {
          giveFeedbackToUser("Failed to send message", 1);
          console.log('Error sending message:', error);
        } else {
          console.log('Message sent successfully');
        }
      }); */
      onCreatePostUpdate(message, false);
      removePhotos();
      setEditedImage('');
      setSendlistOpen(false);
    } else {
      const message = {
       // _id: socket.id + "/" + Date.now(),
        prevId: socket.id + Date.now(), 
        isVideo: false,
        user: userName,
        timestamp: new Date(),
        text: text,
        media: key,
        isTextPost: false,
      };
      
    /*   socket.emit('createNewPost', userName, message, token, error => {
        if (error) {
          giveFeedbackToUser("Failed to send message", 1);
          console.log('Error sending message:', error);
        } else {
          console.log('Message sent successfully');
        }
      }); */
      
      onCreatePostUpdate(message, false);
      removePhotos();
    }
  }

  const handleMessageSend = async rooms => {
   /*  await handleProcessVideo(); testing if this starts process after send pressed for smoother performance  */
    const { success, token } = await getUserIdToken();
    if (!success) return;

    navigationVisibiltyVisible();
    let socket = requiredData[0];
    let userName = requiredData[1];
    let key;
    console.log(isFirstMediaVideo)
    onImageSend(); //just returns to chat view
    
    if (isFirstMediaVideo) {
      key = await uploadImage('video', output, 'video/mp4', false);
    } else {
      const photoAsBytes = await convertToBytes(photoAsSnapshot);
      if (photoAsBytes === null) {
        giveFeedbackToUser('Failed to send message', 1);
        return;
      }
      key = await uploadImage('image', photoAsBytes, 'image/jpeg', false);
    }

    if (isFirstMediaVideo) {
      const message = {
        _id: socket.id + "/" + Date.now(),
        user: userName,
        timestamp: new Date(),
        bMediaExists: true,
        text: '',
        media: key,
      };
    //  updateLocalMessages(message);

      for (let x = 0; x < rooms.length; x++) {
        let room = rooms[x];
        updateLocalMessages(message, room);
        console.log(room)
        socket.emit('sendMessage', room, userName, message, token, error => {
          if (error) {
            giveFeedbackToUser("Failed to send message", 1);
            console.log('Error sending message:', error);
          } else {
            console.log('Message sent successfully');
          }
        });
      }
      /*       console.log('send happened');
      console.log(rooms); */
      removePhotos();
      setEditedImage('');
      setSendlistOpen(false);
    } else {
      const message = {
        _id: socket.id + "/" + Date.now(),
        bMediaExists: true,
        user: userName,
        timestamp: new Date(),
        text: '',
        media: key,
      };

      for (let x = 0; x < rooms.length; x++) {
        let room = rooms[x];
        console.log("server id  "+ room);
        const formatMessage = { ...message };
        formatMessage.loading = true;
        updateLocalMessages(formatMessage, room);

       // socket.emit('sendMessage', room, userName, message, token);
       socket.emit('sendMessage', room, userName, message, token, error => {
          if (error) {
            giveFeedbackToUser("Failed to send message", 1);
            console.log('Error sending message:', error);
          } else {
            console.log('Message sent successfully');
          }
        });
      }
      removePhotos();
    }
  };

  const [clickAwayOpen, setClickAwayOpen] = useState(false);
  const [numLines, setNumLines] = useState(25);

  const onChangeText = newText => {
    setText(newText);
     const newNumberOfLines = Math.ceil(newText.length / 44.8);

    if (newNumberOfLines <= 15) {
      setText(newText);
      console.log(newNumberOfLines);
      const numLines = 30 + (newNumberOfLines - 1) * 26;
      setNumLines(numLines === 3 ? 30 : numLines);
    } else {
      if (newText.length < text.length) {
        setText(newText);
      }
    } 
  };

  useEffect(() => {
    setClickAwayOpen(false)
  },[])

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
        'keyboardDidShow',
        () => {
          console.log('Keyboard did show')
          navigationVisibiltyHidden();
        }
    );

    const keyboardDidHideListener = Keyboard.addListener(
        'keyboardDidHide',
        () => {
          navigationVisibiltyVisible();
          if(inputRefs.current[0]) {
            inputRefs.current[0].blur();
          }
        }
        );

    return () => {
        keyboardDidShowListener.remove();
        keyboardDidHideListener.remove();
    };
}, []);

  const handleKeyPress = ({ nativeEvent }) => {
    if(nativeEvent.key === 'Enter') {
      setNumLines(numLines + 5)
      console.log("asdasd")
    }
  }



/* tupla video mutta border roudaus ei toimi niin ei voi käyttää siks... */
/*     const ffmpegCommand = `
    -i  /data/user/0/com.screenshotapp/cache/mrousavy4790219062702214608.mov -i  /data/user/0/com.screenshotapp/cache/mrousavy4790219062702214608.mov -filter_complex "
    [0:v]scale=iw:ih[first];
    [1:v]scale=iw*0.25:ih*0.25[second_scaled];
    [second_scaled]pad=iw+2:ih+2:1:1:black[second_bordered];
    [second_bordered]drawbox=x=0:y=0:w=iw:h=2:color=black:t=fill[second_bordered];
    [second_bordered]drawbox=x=0:y=0:w=2:h=ih:color=black:t=fill[second_bordered];
    [second_bordered]drawbox=x=iw-2:y=0:w=2:h=ih:color=black:t=fill[second_bordered];
    [second_bordered]drawbox=x=0:y=ih-2:w=iw:h=2:color=black:t=fill[second_bordered];
    [first][second_bordered]overlay=x=15:y=45
    " -c:a copy ${output}
  `.trim();
 */
  const imagePath = '/data/user/0/com.screenshotapp/cache/image.png';
  const filterPath = '/data/user/0/com.screenshotapp/cache/filter.png'
  
  const saveBase64ImageToFile = async () => {
    try {
      const prefix = 'data:image/png;base64,';
      let base64Data = editedImage;
      let filterBase64 = videoFilter;

      if(isFirstMediaVideo) {
        if(filterBase64.startsWith(prefix)) {
          base64Data = base64Data.replace(prefix, '');
        } 
  
        await RNFS.writeFile(filterPath, filterBase64, 'base64');
        console.log("was this success")
      }
      
      if (base64Data.startsWith(prefix)) {
        base64Data = base64Data.replace(prefix, '');
      }
  
      await RNFS.writeFile(imagePath, base64Data, 'base64');

      console.log('Image saved to', imagePath);
    } catch (error) {
      console.error('Error saving image:', error);
      throw error; // Rethrow the error to prevent overlay function from running
    } 
  };
  
  const overlayImageOnVideo = async () => {
/*     const command = `-y -i ${firstImage} -i ${imagePath} 
    -filter_complex " [0:v]scale=iw:ih[first]; 
    [1:v]scale=iw*0.62:ih*0.62[second_scaled]; 
    [first][second_scaled]overlay=x=161:y=0 " 
    -c:a copy ${output}` 
    .trim(); */

    /* y = 161 */

    /*   [1:v]scale=100:-1[second_scaled]; */ 
/* [2:v]scale=650:-1[third_scaled];  */
    /* kun filtteri ja image tulee samasta niin image ei voi pienentää ellei filtteri ole x 500 tms */

    /* 650 on liian pieni mun luurilla, mutta sopiva tällä */
    /* hegight 1440 width 1920 */
    /* height 2141 width 1080 */

    const command = `
    -y -i ${firstImage} -i ${filterPath} -i ${imagePath} -filter_complex "
    [0:v]scale=iw:ih[first];
    [1:v]scale=iw*1.0:ih*1.0[second_scaled]; 
    [2:v]scale=iw*1.0:ih*1.0[third_scaled];
    [first][second_scaled]overlay=x=0:y=0[tmp]; 
    [tmp][third_scaled]overlay=x=45:y=5
    " -c:v mpeg4 -b:v 2000k -q:v 1 -c:a copy ${output}
    `.trim(); 
/* 
scale=650:-1
      const command = `
    -y -i ${firstImage} -i ${imagePath} -i ${maskPath} -filter_complex "
    [0:v]scale=iw:ih[first];
    [1:v]scale=iw*1.0:ih*1.0[second_scaled];
    [0:v]scale=iw:ih[bg];
    [bg][2:v]alphamerge[bg_with_mask];
    [first][second_scaled]overlay=x=45:y=5,format=yuva420p,split=2[bg1][bg2];
    [bg1][bg_with_mask]alphamerge[final];
    [final]format=yuv420p
    " -c:v mpeg4 -b:v 2000k -q:v 1 -c:a copy ${output}
    `.trim(); */

  //-y -i ${inputVideo} -c:v libx264 -crf 28 -vf scale=426:240 -preset ultrafast ${outputVideo}", 
    try {
      await FFmpegKit.execute(command);
      console.log('Video processing completed');
    } catch (error) {
      //console.error('Error processing video:', error);
    }
  };

  useEffect(() => {
    const processImage = async () => {
      if (editedImage) {
        await saveBase64ImageToFile();
        await overlayImageOnVideo();
      }
    };
    processImage();
  }, [editedImage]);

  const toggleFriendList = (boolean) => {
    onToggleFriendList(boolean);
  }
  
  const handleProcessVideo = async () => {
    if (isFirstMediaVideo) {
      const start = performance.now();
      try {
        const base64Filter = await turnFilterToBase64();
        if(base64Filter) {
          setVideoFilter(base64Filter);
        }
        const base64String = await turnToBase64();
        if (base64String) {
          setEditedImage(base64String);
        }
      const end = performance.now();
      console.log("start", end - start); 
      } catch (error) {
        console.error('Error in handleProcessVideo:', error);
      }
    } else {
      //await getPhotoAsBytes();
      const start = performance.now();
      await getPhotoAsBytes();
      const end = performance.now();
      console.log("start", end - start); 
    }
  };

  const handleSaveToGallery = async () => {
    try {
      if(isFirstMediaVideo) {
        await handleProcessVideo();
        await CameraRoll.saveAsset(output, { type: 'video' });
        console.log("Video saved successfully to gallery");
        giveFeedbackToUser('Video saved successfully to gallery', 3);
      } else {
        const img = await getPhotoAsBytes();
        const bytes = await convertToBytes(img);
        const base64String = base64.fromByteArray(bytes);
        const localFilePath = `${RNFS.DocumentDirectoryPath}/saved_image.png`;
        await RNFS.writeFile(localFilePath, base64String, 'base64');
        await CameraRoll.saveAsset(localFilePath, { type: 'photo' });
        setSaveButtonPressed(false);
        console.log("Image saved successfully to gallery");
        giveFeedbackToUser('Image saved successfully to gallery', 3);
      }

    } catch (e) {
      setSaveButtonPressed(false);
      console.log("An error occurred while trying to save the image ", e);
    }
  };

  const paintControls = (
    <>
      <TouchableOpacity
        onPress={() => handlePaiting()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faPaintBrush} size={18} />
      </TouchableOpacity>
      {/* 
      
      <TouchableOpacity
        onPress={() => handleOpenStickerModal()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faStickyNote} size={18} />
      </TouchableOpacity>
      
      */}
      <TouchableOpacity
        onPress={() => redoLastPhoto()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faUndo} size={18} />
      </TouchableOpacity>
{/*       <TouchableOpacity
        onPress={() => rotations[0].value = rotations[0].value + -200}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faUndo} size={18} />
      </TouchableOpacity> 
      <TouchableOpacity
        onPress={() => rotations[0].value = rotations[0].value - 200}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faUndo} size={18} />
      </TouchableOpacity> */}
      <TouchableOpacity
        onPress={() => star()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon
          color={!sidePhotoFormat ? 'grey' : 'white'}
          icon={sidePhotoHorizontalLocation ? faArrowUp : faArrowDown}
          size={18}
        />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => isFirstMediaVideo || thirdImage || friendImage || (Object.keys(invitesList).length === 0 && !secondImage) ? null : toggleFriendList(true)}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        {isFirstMediaVideo || Object.keys(invitesList).length === 0 || secondImage ? (<></>) : 
        (
          <Animated.View
      style={[
        {
          width: 8,
          height: 8,
          left: 10,
          backgroundColor: "rgba(228,248,123,1)",
          borderRadius: 32,
        },
        noficationDotAnimatedStyle,
      ]}
    />
        )}
        <FontAwesomeIcon
           color={isFirstMediaVideo || thirdImage || friendImage || (Object.keys(invitesList).length === 0 && !secondImage) ? 'grey' : 'white'}
          icon={faPlus}
          size={18}
        />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => switchImages()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon
          color={!sideImage || isFirstMediaVideo ? 'grey' : 'white'}
          icon={faExchange}
          size={18}
        />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => !friendImage ? bomba() : ''}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon
          color={!sideImage || friendImage ? 'grey' : 'white'}
          icon={sidePhotoFormat ? faWindowRestore : faWindowMaximize}
          style={{
            transform: sidePhotoFormat ? [{scaleX: -1}] : [{rotate: '0deg'}],
          }}
          size={14}
        />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => !secondImage || sidePhotoFormat || !thirdImage ? null : handleScaleControlVisibility() } 
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color={!secondImage || sidePhotoFormat ||! thirdImage  ? "grey" : "white"} icon={faSquare} size={18} />
      </TouchableOpacity>
    
  {/*     <TouchableOpacity
        onPress={() => addSticker(8) } 
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color={ "white"} icon={faSquare} size={18} />
      </TouchableOpacity> */}
      <TouchableOpacity
        onPress={() =>
          removePhotos()
        } 
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faTrashAlt} size={18} />
      </TouchableOpacity>
    </>
  );

  const editorControls = (
    <>
      <TouchableOpacity
        onPress={() => handlePaiting()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faPaintBrush} size={18} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => callUndo()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faUndo} size={18} />
      </TouchableOpacity>
      {colors.map((color, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => handleColorChange(index)}
          style={[
            styles.colors,
            {backgroundColor: color},
            pressedIndex === index && {padding: 16, right: 3},
          ]}>
          <Text style={styles.buttonText}></Text>
        </TouchableOpacity>
      ))}
      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          progress={progress}
          minimumValue={min}
          maximumValue={max}
          onValueChange={progress => setBrushMagnitude(progress / 10)}
        />
      </View>
    </>
  );

  const sidePhotoScaleControls = (
    <>
      <TouchableOpacity
        onPress={() => handleScaleControlVisibility()}
        style={[styles.button, {backgroundColor: 'transparent'}]}>
        <FontAwesomeIcon color="white" icon={faX} size={18} />
      </TouchableOpacity>
      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          progress={sidePhotoScalerProgress}
          minimumValue={sidePhotoScalerMin}
          maximumValue={sidePhotoScalerMax}
          onValueChange={progress => setSidePhotoMagnitude(progress)}
        />
      </View>
    </>
  );
 
  const sendButton = (
    <TouchableOpacity style={styles.sendbuttonContainer}  
      onPress={() => {
        setSendlistOpen(true);
        setTimeout(() => {
          /*  turnToBase64(); */
          onSendlistClose();
        }, 50);
      handleProcessVideo(); 
      }}>
      <View style={styles.sendbutton}>
        <View style={styles.sendbutton}>
          {/* <Text style={styles.sendbuttontext}>Next </Text> */}
          <FontAwesomeIcon color={'white'} icon={faArrowRight} size={16} />
        </View>
      </View>
    </TouchableOpacity>
    ); 
 
  const saveButton = (
    <TouchableOpacity 
      style={styles.sendSaveContainer}
      onPress={() => [
      setSaveButtonPressed(true), 
      setTimeout(() => {
        handleSaveToGallery()
      },100)]}
    >
      <View style={styles.sendbutton}>
        <View style={styles.sendbutton}>
          {/* <Text style={styles.sendbuttontext}>Save </Text> */}
          <FontAwesomeIcon color={'white'} icon={faSave} size={16} />
        </View>
      </View>
    </TouchableOpacity>
    ); 

    const panFilterChange = Gesture.Pan()
    .onEnd((event) => {
       if(!bpaintActive) {
        const limitFilter = isFirstMediaVideo ? 8 : 18;
        if (event.translationX < 0) {
          setSelectedFilter(prev => (prev + 1) % limitFilter);
        } else if (event.translationX > 0) {
          setSelectedFilter(prev => (prev - 1 + limitFilter) % limitFilter);
        }
      } 
    })
    .runOnJS(true);

    const renderFilterContainer = (
      <GestureDetector gesture={panFilterChange}>
        <Animated.View style={[styles.filterChangeContainer]}>
          <TouchableWithoutFeedback
            onPress={(e) => {
              const { locationX, locationY } = e.nativeEvent; 
              addTextInputField(locationX, locationY); 
            }}>
            <View style={{width: '100%', height: '100%'}}>
         {/*      <Text>{selectedFilter}</Text> */}
            </View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </GestureDetector>
    );
    
  const inputTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));
  const previousInputTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));
  const inputTranslationYforSkia = inputTranslationY.map((value) => useDerivedValue(() => value.value + 600));
  const inputTranslationYforSkiaParagraph = inputTranslationY.map((value) => useDerivedValue(() => value.value + 605));

  const minY = !sidePhotoHorizontalLocation ? -315 : 70; 
  const maxY = !sidePhotoHorizontalLocation ? 20 : 315; 
  const minX = -550;
  const maxX = -400;

  const panLargerSidePhoto = Gesture.Pan()
  .onBegin(() => {
    if(bpaintActive) {
      return
    }
    largerSidePhotoPanYpreviousValue.value = largerSidePhotoPanY.value;
    largerSidePhotoPanXpreviousValue.value = largerSidePhotoPanX.value;
  })
  .onChange((event) => {
    if(bpaintActive) {
    return
  }
    const newYValue = largerSidePhotoPanYpreviousValue.value + event.translationY * 2;
    largerSidePhotoPanY.value = Math.max(minY, Math.min(newYValue, maxY));

    const newXValue = largerSidePhotoPanXpreviousValue.value + event.translationX * -2;
    largerSidePhotoPanX.value = Math.max(minX, Math.min(newXValue, maxX));
  })
  .runOnJS(true);

  const addSticker = (selectedSticker) => {
    //selectedSticker should be index
    setSelectedStickers(prev => [...prev, selectedSticker]);

    setSelectedComponent((prev) => {
      const update = [...prev];
      update.push(selectedComponents[selectedSticker]);
      return update;
    });

    const newId = stickerId[stickerId.length -1] + 1 || 0; 
    setStickerId(prev => [...prev, newId]); 

    setUsedStickersRequireSaving((prev) => {
      const update = Array.isArray(prev) ? [] : []; 
      /*   console.log('Previous state (usedStickersRequireSaving):', prev);
        console.log('Selected Sticker:', selectedSticker); */
      const selectedStickerValue = stickersRequireSaving1[selectedSticker];
        /* const index = Math.floor(Math.random() * Object.keys(fontPaths).length);
          const fontKeys = Object.keys(fontPaths);
          const selectedFont = fontKeys[index % fontKeys.length]; */
      const fontIndex = Math.floor(Math.random() * NUMBER_OF_FONTS);
      const selectedFont = fontIndex % NUMBER_OF_FONTS;
      console.log("selectedStickerValue ", selectedStickerValue)
      if (selectedStickerValue !== undefined) {
        update.push({
          id: Date.now(),
          font: selectedFont,
          ...selectedStickerValue
        });
      } else {
        console.error('Error: selectedSticker is undefined or out of bounds.');
      }
      return update;
    });
  }

  const removeSticker = (index) => {
    if (selectedIndex === null) {
      return;
    }

    console.log("selectedIndex is ", index)

    setSelectedComponent((prev) => {
      const update = [...prev];
      update.splice(index, 1);
      console.log(update) 
      return update;
    });

    setStickerId((prev) => {
      const update = [...prev];
      update.splice(index, 1);
      return update;
    });

     setSelectedStickers((prev) => {
      const update = [...prev];
      update.splice(index, 1);
      return update;
    });

    setImageStickers((prev) => {
      const update = [...prev];
      console.log(update);
      update.splice(index, 1);  
      console.log(update.length);
      return update;
    });

    translationX[index].value = xAxisRandomized + 40; 
    translationY[index].value = yAxisStarterLocation - 15; 
    prevTranslationX[index].value = 0;
    prevTranslationY[index].value = 0;
    containerTranslationX[index].value = yAxisStarterLocation;
    containerTranslationY[index].value = yAxisStarterLocation; 
    scales[index].value = 1;
    prevScales[index].value = 1;
    rotations[index].value = 0;
      
    for(let i = index; i < numComponents -1; i++) {
      const nextIndex = i + 1; 
      translationX[i].value = translationX[nextIndex].value;
      translationY[i].value = translationY[nextIndex].value;
      prevTranslationX[i].value = prevTranslationX[nextIndex].value;
      prevTranslationY[i].value = prevTranslationY[nextIndex].value;
      containerTranslationX[i].value = containerTranslationX[nextIndex].value;
      containerTranslationY[i].value = containerTranslationY[nextIndex].value; 
      scales[i].value = scales[nextIndex].value;
      prevScales[i].value = prevScales[nextIndex].value;
      rotations[i].value = rotations[nextIndex].value;
    } 
     
    setSelectedIndex(null);
  };

  const handleUpdateText = (index, text) => {
    console.log(index, text.length)
    if (text.length > 180) {
      inputTranslationY[index].value = (200 - text.length) * 0.5; 
    }
    setInputFields((prevFields) => {
      return prevFields.map((field, i) => 
        i === index ? { ...field, text: text } : field
      );
    });
    
    setParagraphMessages((prev) => {
      const update = [...prev];
      update[index] = text;
      return update;
    });

    setText((prev) => {
      const update = [...prev];
      update[index] = text;
      return update;
    })
  }
  
  const handleRemoveTextBox = (index) => {
    console.log(inputTranslationY[index].value)
    if(inputTranslationY[index].value > 45 || inputFields[index].text.length === 0) {
      setInputFields((prevFields) => {return prevFields.filter((field, i) => i !== index)});
      inputTranslationY[index].value = 0;
      previousInputTranslationY[index].value = 0;
    }
  }

  const handleOnFocus = (index) => {
    if (inputFields[index].text.length > 180) { 
      inputTranslationY[index].value = (200 - inputFields[index].text.length) * 0.5; 
    } else {
      inputTranslationY[index].value = 0;
    }
    setClickAwayOpen(true);
    navigationVisibiltyHidden();
    updateCurrentTextboxSelectedIndex(index)
  }

  const handleOnBlur = (index) => {
    inputTranslationY[index].value = previousInputTranslationY[index].value
    setClickAwayOpen(false);
    navigationVisibiltyVisible(); 
    updateCurrentTextboxSelectedIndex(null)
    if(inputFields[index].text.length === 0) {
      handleRemoveTextBox(index);
    }
  }

  const removePhotoPopUpY = useSharedValue(500); 

  useEffect(() => {
    removePhotoPopUpY.value = bShowRemovePhotoPopUp ? withTiming(0, { duration: 300 }) : withTiming(500, { duration: 300 });
  }, [bShowRemovePhotoPopUp]);

  const  removePhotoPopUpAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: removePhotoPopUpY.value }],
  }));

  return (
    <View style={styles.container}>
      {bShowRemovePhotoPopUp && (
        <Animated.View style={[
          {
            position: "absolute",
            zIndex: 10,
            width: 250,
            height: 150,
            flex: 1,
            borderRadius: 8,
            justifyContent: "center",
            backgroundColor: "rgba(228,248,123,1)",
            left: "20%",
            top: "40%",
            elevation: 5,
            borderColor: "black",
            borderWidth: 1
          },
          removePhotoPopUpAnimatedStyle]}>
            <Text style={{
              paddingTop: 15,
             /*  borderBottomWidth: 0.7, */
              fontSize: 18,
              fontWeight: 'bold',
              marginBottom: 20, 
              marginHorizontal: 10,
              color: "black",
              textAlign: "center"
            }}>Discard current?</Text>
            <View style={{flexDirection: "row", justifyContent: "center"}}>
              <TouchableOpacity onPress={() => { onBchangeRemovePhotoPopUp(false, false); removePhotos()}} 
              style={[styles.backButtonPopUpContainer,  {backgroundColor: "rgba(255,132,128,1)", borderRadius: 8, borderColor: "transparent", elevation: 5, color: "black"}]}>
                    <View style={styles.backButtonPopUpButton}>
                      <Text style={styles.backButtonPopUpText}>Sure</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.backButtonPopUpContainer, {backgroundColor: "transparent", borderRadius: 8, borderColor: "transparent", elevation: 0, color: "black"}]}
                  onPress={() => onBchangeRemovePhotoPopUp(false, true)}>
                <View style={styles.backButtonPopUpButton}>
                  <Text style={[styles.backButtonPopUpText, {color: "black"}]}>Cancel</Text>
                </View>
              </TouchableOpacity>
            </View>
        </Animated.View>
      )}
      <View style={{ position: "absolute", zIndex: -1, width: "100%", height: "100%", flex: 1}}>
        <>{renderedStickers}</>
      </View>
        <View style={[styles.textInputContainer, clickAwayOpen ? {zIndex: 7} : {zIndex: 3}]}>
          {inputFields.map((field, index) => (
            <TextInputFieldGesture
              key={index}
              index={field.index}
              inputTranslationY={inputTranslationY}
              previousInputTranslationY={previousInputTranslationY}
              text={field.text}
              inputRefs={inputRefs}
              handleOnFocus={handleOnFocus}
              handleOnBlur={handleOnBlur}
              clickAwayOpen={clickAwayOpen}
              updateClickAwayOpen={clickAwayOpen => setClickAwayOpen(!clickAwayOpen)}
              handleUpdateText={handleUpdateText}
              handleShowTrashCan={() => setIsRemoveMessageVisible(true)}
              handleHideTrashCan={() => setIsRemoveMessageVisible(false)}
              handleRemoveTextBox={handleRemoveTextBox}
              selectedTextboxIndex={selectedTextboxIndex}
              inputHeight={(height) => setInputHeight(height)}
            />
          ))}
        </View>
        {/* setSidePhotoHorizontalLocation */}
        {sidePhotoFormat && (
        <GestureDetector gesture={panLargerSidePhoto}>
          <View
            style={{
              position: "absolute",
              zIndex: 3,
              width: "100%",
              height: "45%",
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.0)",
              ...(sidePhotoHorizontalLocation ? { bottom: 60 } : { top: 0 }),
            }}
          >
          </View>
        </GestureDetector>
        )}
      <View style={{ position: "absolute", zIndex: 2, width: "100%", height: "100%", flex: 1}}>
       {renderFilterContainer} 
        {stickerId.map((item, index) => (
        <StickerGesture 
          translationX={translationX}
          translationY={translationY}
          containerTranslationX={containerTranslationX}
          containerTranslationY={containerTranslationY}
          prevTranslationX={prevTranslationX}
          prevTranslationY={prevTranslationY}
          index={index}
          key={index}
          width={selectedComponents[selectedStickers[index]]?.['width'] ?? 0 }
          height={selectedComponents[selectedStickers[index]]?.['height'] ?? 0}
          handleUpdateSelectedIndex={updateCurrentSelectedIndex}
          scales={scales}
          prevScales={prevScales}
          rotations={rotations}
          handleShowTrashCan={() => setIsRemoveMessageVisible(prev => !prev)}
        /> 
      ))} 
      </View>
      {clickAwayOpen ? (
        <View
          style={{
            flex: 1,
            height: '90%',
            backgroundColor: 'rgba(255, 0, 0, 0.0)',
            width: '100%',
            position: 'absolute',
            zIndex: 3,
          }}>
          <TouchableWithoutFeedback
            onPress={() => [
              setClickAwayOpen(false),
              inputTranslationY[selectedTextboxIndex].value = previousInputTranslationY[selectedTextboxIndex].value,
              setSelectedTextboxIndex(null),
              inputFields[selectedTextboxIndex].text.length === 0 ? 
              handleRemoveTextBox(selectedTextboxIndex) : null,
              /* inputRefs.current[0].blur(), */
              console.log('away pressed'),
              navigationVisibiltyVisible(), 
            ]}>
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}></View>
          </TouchableWithoutFeedback>
        </View>
      ) : !bpaintActive ? (
        <View
          style={{
            position: 'absolute',
            zIndex: 1,
            top: 0,
            height: '100%',
            width: '80%',
          }}></View>
      ) : (
        ''
      )}
      {showFriendList ? 
        <FriendlistModal 
          closeStickerModal={() => toggleFriendList(false)}
          availableRooms={servers.map((server) => Object.values(server)[0])}
          availableRoomsNames={servers.map((server) => Object.keys(server)[0])}
          serverRecentMessage={serverRecentMessage}
          selectSendRequestToUser={(index) => selectSendRequestToUser(index)}
          firstImage={firstImage}
          secondImage={secondImage}
          isFirstMediaVideo={isFirstMediaVideo}
          handleSendReply={(serverName) => handleSendReply(serverName)}
          invitesList={invitesList}
          removeItemFromInviteList={removeItemFromInviteList}
          username={userName}
          servers={servers}
        />
        :
        null
      }
      {sendlistOpenProp && sendlistOpen ? (
        /*                   <Video 
          source={{ uri: `file://${output}` }}
          style={styles.fullScreenVideo}
          repeat={true}
          resizeMode="cover"
        />     */
        /*  <RnImage  style={styles.fullScreenVideo} resizeMode='cover' source={require('./a.png')}/> */
        /*  <RnImage  style={styles.fullScreenVideo} resizeMode='cover'  source={{ uri: `data:image/png;base64,${editedImage}` }}/> */
        /*  <RnImage
  style={styles.fullScreenVideo}
  resizeMode='cover'
  source={{ uri: `file:///data/user/0/com.screenshotapp/cache/image.png` }}
/> 
 */
        <ListOfChats
          availableRooms={servers.map((server) => Object.values(server)[0])}
          availableRoomsNames={servers.map((server) => Object.keys(server)[0])}
          onSendMessage={handleMessageSend}
          onCreateNewPost={(text) => handleCreateNewPost(text)}
          onSetNewProfilePicture={handleSetNewProfilePicture}
          closeRoomSelector={() => setTimeout(() => setSendlistOpen(false), 50)}
          serverRecentMessage={serverRecentMessage}
          changeServerImageServer={changeServerImageServer}
          onChangeServerImage={(serverId) => handleChangeServerImage(serverId)}
          username={userName}
          unfilteredServerNames={servers.map((server) => Object.keys(server)[0])}
          isFirstMediaVideo={isFirstMediaVideo}
          handleSelectCropImage={handleCropPicture}
          isSetAsProfilePictureButtonPressed={isSetAsProfilePictureButtonPressed}
          onChangeIsSetAsProfilePictureButtonPressed={(b) => setIsSetAsProfilePictureButtonPressed(b)}
        />
      ) : (
        
        <View style={styles.containerContent}>
             {/*  {renderAnimatedViewOnTopOfSticker} */}

          {isFirstMediaVideo && (
            <Video
              paused={isPlaying}
              ref={video1Ref}
              source={{uri: `file://${firstImage}`}}
              style={styles.video}
              resizeMode="cover"
              repeat={true}
              playInBackground={true}
              disableFocus={true}
            />
          )}
          {isFirstMediaVideo && (
            <Canvas ref={filterRef} style={styles.canvas}>
{/*               <Image
                  image={img}
                  x={0}
                  y={0}
                  width={Dimensions.get('screen').width + 50}
                  height={screenHeight + 10}
                  fit={"cover"}
                  >
                  <ColorMatrix matrix={currentFilter} />
              </Image> */}
            </Canvas>
          )}
          <Canvas ref={ref} style={[styles.canvas, bpaintActive ? {zIndex: 2} : {zIndex: 0}]} onTouch={touchHandler}>
          {isFirstMediaVideo ? (
            <></>
             /*  <Image
                image={img}
                x={0}
                y={0}
                width={Dimensions.get('screen').width + 50}
                height={screenHeight + 10}
                fit={"cover"}
                >
                <ColorMatrix matrix={currentFilter} />
              </Image> */
            ) : null}
            {mainImage && (
/*               <Image
                x={0}
                y={0}
                width={screenWidth}
                height={screenHeight + 10}
                image={mainImage}
                fit="cover">
                <ColorMatrix matrix={currentFilter} />
              </Image> */
              <Fill>
                {selectedFilter !== 0 && currentShaderFilter !== '' ? (
                  <Shader
                    source={currentShaderFilter}
                    uniforms={{
                      u_resolution: [screenWidth, screenHeight + 10],
                    }}>
                    <ImageShader
                      image={mainImage}
                      fit="cover"
                      rect={{ x: 0, y: 0, width: screenWidth, height: screenHeight + 10 }}
                    />
                  </Shader>
                ) : (
                  <ImageShader
                    image={mainImage}
                    fit="cover"
                    rect={{ x: 0, y: 0, width: screenWidth, height: screenHeight + 10 }}
                  />
                )}
              </Fill>
            )}
            {sideImage && (
              <Group transform={[{translateX: friendImage ? Dimensions.get('screen').width / 6.25 : 0}]}>
                <DiffRect
                  inner={sidePhotoFormat ? LargeInnerBorder : innerBorder}
                  outer={sidePhotoFormat ? LargerOuterBorder : outerBorder}
                  color="rgba(0,0,0,.7)"
                />
                <Mask
                  mask={
                    <Group>
                      <DiffRect
                        inner={sidePhotoFormat ? LargeInner : maskInner2}
                        outer={sidePhotoFormat ? LargeOuter : maskOuter2}
                      />
                    </Group>
                  }>
                  <Image
                    x={sidePhotoFormat ? largerSidePhotoPanXderived : sidePhotoMagnitude === 1 
                      ? (-130)
                      : (-130) * (sidePhotoMagnitude * 0.9)}
                    y={sidePhotoFormat ? largerSidePhotoPanYderived : 40}
                    width={sidePhotoFormat ? 280 * 2 : imageDimensions.width * sidePhotoMagnitude} //192 * m
                    height={sidePhotoFormat ? 320 * 2 : imageDimensions.height * sidePhotoMagnitude} //266.67 * m
                    image={sideImage}
                    fit="cover"
                    transform={[{scaleX: -1}]}
                  />
                </Mask>
              </Group>
            )}
            {friendImage && secondImage && (
             <Group transform={[{translateX: Dimensions.get('screen').width / 2.25}]}>
                <DiffRect
                  inner={innerBorder}
                  outer={outerBorder}
                  color="rgba(0,0,0,.7)"
                />
                <Mask
                  mask={
                    <Group>
                      <DiffRect
                        inner={maskInner2}
                        outer={maskOuter2}
                      />
                    </Group>
                  }>
                  <Image
                    x={(Dimensions.get('screen').width * -1) / 3.1}
                    y={39}
                    width={imageDimensions.width}
                    height={imageDimensions.height}
                    image={friendImage}
                    fit="cover"
                    transform={[{scaleX: -1}]}
                  />
                </Mask>
              </Group>
            )}             
            {paths.map((path, index) => (
              <Path
                key={index}
                path={path}
                color={brushcolor}
                style="stroke"
                strokeWidth={brushMagnitude}
              />
            ))}
            {saveButtonPressed || (sendlistOpenProp && sendlistOpen) ? //saveButtonPressed   /* sendlistOpen, savebuttonpressd saveButtonPressed */
                inputFields.map((field, index) => (
                  <Group key={index}>
                    <Rect
                      key={`rect-${index}`}
                      y={inputTranslationYforSkia[index]}
                      width={Dimensions.get('window').width}
                      height={inputHeight}   
                      color="rgba(0, 0, 0, 0.7)"
                    />
                    <Paragraph
                      key={`paragraph-${index}`}
                      paragraph={paragraphs[index]}
                      x={6}
                      y={inputTranslationYforSkiaParagraph[index]}
                      width={Dimensions.get('window').width - 28}
                    />
                  </Group>
                )) : null
              }
             <Group>
                {selectedComponent.map((component, index) => {
                  const Component = COMPONENT_MAP[component.type];
                  return (
                    <StickerRenderer 
                      key={index}
                      Component={Component}
                      scale={scales[index]}
                      image={imageStickers[index]}
                      translationX={translationX[index]}
                      translationY={translationY[index]}
                      rotation={rotations[index]}
                      type={component.type}
                      weatherInfo={weatherInfo}
                    />
                  );
                })}
              </Group> 
          </Canvas>
          {bStickerModalOpen ? (
            <StickerModal
              closeStickerModal={handleOpenStickerModal}
              addSticker={addSticker}
              addNewStickerImageToCollection={handleStickerImage}
              weatherInfo={weatherInfo}
            />
          ) : null}
          <View style={styles.colorPalette}>
            {bSidePhotoScalerActive ? (
               <View style={[styles.verticalContainer, {height: 200}]}>
                {sidePhotoScaleControls}
              </View>
            ) : (
              bpaintActive ? (
                <View style={[styles.verticalContainer, {height: 450}]}>
                  {editorControls}
                </View>
              ) : (
                <View style={styles.verticalContainer}>{paintControls}</View>
              )
            )}
          </View>
          {IsRemoveMessageVisible && (
            <View style={styles.removeMessageBoxContainer}>
              <FontAwesomeIcon icon={faTrashCan} color={'white'} size={32} />
            </View>
          )}
          {selectedTextboxIndex == null && (
            <>
              {sendButton}
            </>
          )}
          {selectedTextboxIndex == null && (
            <>
              {saveButton}
            </>
        )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
    flexDirection: "row"
  },
  containerContent: {
    flex: 1,
    position: 'relative',
  },
  video: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '110%',
    height: '100%',
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    flex: 1,
  },
  image: {
    borderWidth: 100,
    borderColor: 'black',
    borderRadius: 16,
  },
  filterChangeContainer: {
    height: "90%",
    bottom: 50,
    position: "absolute",
    zIndex: 0,
    width: "100%",
  },
  colorPalette: {
    position: 'absolute',
    top: 45, 
    left: Dimensions.get('window').width - 70,
    right: 0,
    zIndex: 3,
    width: "15%",
    flexDirection: 'column', 
    justifyContent: 'flex-start', 
    alignItems: 'flex-end', 
  },
  button: {
    
    width: 40, //30
    height: 40, //30
    borderRadius: 25, 
    alignItems: 'center',
    justifyContent: 'center',
    margin: 7, 
    marginLeft: 0, //4
  },
  colors: {
    width: 25, 
    height: 25, 
    borderRadius: 25, 
    alignItems: 'center',
    justifyContent: 'center',
    margin: 7, 
    marginLeft: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  sliderContainer: {
    position: 'relative',
    top: 60, 
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{rotate: '-90deg'}], 
  },
  slider: {
    transform: [{ scaleX: 1.5 }, { scaleY: 1.5 }],
    width: 75, 
    height: 40, 
  },
  thumb: {
    width: 30,
    height: 30,
  }, 
  sendbuttonContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20, 
    backgroundColor: 'black',
    borderWidth: 1,
    borderColor: "rgba(233,253,128,1)",
    padding: 15,
    /* borderRadius: 20, */
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
    borderRadius: 12,
    width: 50,
    height: 50
  },
  sendSaveContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20, 
    backgroundColor: 'black',
    borderWidth: 1,
    borderColor: "rgba(258,128,132,1)",
    padding: 15,
    /* borderRadius: 20, */
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
    borderRadius: 12,
    width: 50,
    height: 50
  },
  sendbuttonContainerLeft: {
    position: 'absolute',
    bottom: 20, 
    left: 20, 
    backgroundColor: '#33C4FF',
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sendbutton: {
    color: "white",
    flexDirection: "row",
    alignItems: "center"
  },
  sendbuttontext: {
    color: "white",
  },
  imagePreviewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verticalContainer: {
    right: 20,
    width: 40,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.0)',
    borderRadius: 16,
  },
  touchArea: {
    flex: 1,
  },
  inputContainer: {
    position: 'absolute',
    zIndex: 0, //alunperin kolme
    flex: 1,
  },
  input: {
    position: 'relative',
    borderWidth: 1,
    padding: 0,
    fontSize: 16,
    paddingLeft: 15,
    paddingRight: 15,
    borderWidth: 0,
    width: Dimensions.get('window').width,
    backgroundColor: 'rgba(0,0,0,0.7)',
    top: 1,
    right: 10,
    bottom: 4,
    color: 'white',
    textAlign: 'center',
  },
  removeMessageBoxContainer: {
    position: "absolute",
    width: "100%",
    bottom: 60,
    height: 50,
    alignItems: "center",
    justifyContent: "center"
  },
  fullScreenVideo: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    width: '25%',
    height: '25%',
    top: 45,
    left: 15,
    borderWidth: 0.7,
    borderColor: 'black',
    borderRadius: 16,
    overflow: 'hidden',
  },
  overlayVideo: {
    width: '100%',
    height: '100%',
  },

  textInputContainer: {
    flexDirection: "row",
    alignSelf: "center",
    position: "absolute",
    minHeight: 50, 
    borderRadius: 50,
    paddingTop: 10,
    paddingBottom: 10,
    bottom: "15%",
    width: "100%",
  },
  textInputSelectionContainer: {
    position: 'absolute', 
    top: 10,
    left: 0, 
    right: 0, 
    bottom: 0,
    zIndex: 3,
    height: "120%",
     backgroundColor: 'rgba(255, 0, 0, 0.9)',
  },
  box: {
    position: "absolute",
    borderColor: 'transparent', //yellow
    borderWidth: 5, 
    zIndex: 1,
    borderRadius: 20,
  },
  box1: {
    width: 100,
    height: 100,
    backgroundColor: '#b58df1',
    zIndex: 1,
    borderRadius: 20,
  },
  textInput: {
    /* backgroundColor: "yellow", */
    zIndex: 1,
/*     backgroundColor: '#b58df1', */
    position: "absolute",
  
  },
  backButtonPopUpButton: {
    color: 'white',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonPopUpText: {
    color: 'black',
    fontSize: 14,
  },
  backButtonPopUpContainer: {
    borderWidth: 0.5,
    elevation: 5,
    borderColor: 'black',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    elevation: 3,
    width: 80,
    height: 40,
  }
});

const useForceUpdate = () => {
  const [, setValue] = useState(0);
  return () => setValue(value => ++value);
};

const StickerRenderer = ({ Component, scale, rotation, image, translationX, translationY, type, weatherInfo}) => {

  const transform = useDerivedValue(() => {
    return [
      { translateX: translationX.value }, 
      { translateY: translationY.value + (95 * scale.value)},
      { scale: scale.value}, 
    ]
  });

  return (
    <Group origin={{ x: 60, y: 55 }} transform={transform}>
      {Component && (
        <Component
          image={image}
          rotate={rotation}
          type={type}
          weatherInfo={weatherInfo}
        />
      )}
    </Group>
  );
};

const StickerGesture = ({
  translationX,
  translationY,
  containerTranslationX,
  containerTranslationY,
  prevTranslationX,
  prevTranslationY,
  index,
  width,
  height,
  handleUpdateSelectedIndex,
  scales,
  prevScales,
  rotations,
  handleShowTrashCan
}) => {
  const animatedStickerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: containerTranslationX[index].value},
      { translateY: containerTranslationY[index].value},
      { rotate: `${rotations[index].value}rad` },
      { scale: scales[index].value }, 
    ],
  }));

  const panGesture = Gesture.Pan()
    .onStart(() => {
      prevTranslationX[index].value = translationX[index].value;
      prevTranslationY[index].value = translationY[index].value;
      handleShowTrashCan();
    })
    .onUpdate((event) => {
      //translationX.value = prevTranslationX.value + event.translationX; // update home translate component
      translationX[index].value = prevTranslationX[index].value + event.translationX;
      translationY[index].value = prevTranslationY[index].value + event.translationY;
      containerTranslationX[index].value = prevTranslationX[index].value - 35 + event.translationX;
      containerTranslationY[index].value = prevTranslationY[index].value + 25 + event.translationY; //-70
     // translationY.value = prevTranslationY.value + event.translationY; // update home translate component
    })
    .onEnd((event) => {
      handleShowTrashCan();
      handleUpdateSelectedIndex(index);
    })
    .runOnJS(true);

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
    })
    .onUpdate((event) => {
      if(scales[index].value < 0.5 || scales[index].value > 5) {
        scales[index].value = event.scale;
      }
    })
    .runOnJS(false);

  const rotationGesture = Gesture.Rotation()
    .onUpdate((event) => {
      rotations[index].value = event.rotation;
    })
    .runOnJS(false);

  return (
    <GestureDetector gesture={Gesture.Simultaneous(panGesture, pinchGesture, rotationGesture)}>
      <Animated.View style={[animatedStickerStyle, styles.box, {width: width, height: height, /* bottom: Dimensions.get('screen').height / 1.29, right: Dimensions.get('screen').width * 0.61, */}]} />
    </GestureDetector>
  );
};


const TextInputFieldGesture = ({
  index,
  inputTranslationY,
  previousInputTranslationY,
  text,
  inputRefs,
  handleOnFocus,
  handleOnBlur,
  clickAwayOpen,
  updateClickAwayOpen,
  handleUpdateText,
  handleRemoveTextBox,
  handleShowTrashCan,
  handleHideTrashCan,
  selectedTextboxIndex,
  inputHeight
}) => {

  const animatedInputStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: inputTranslationY[index].value }],
    };
  });

  const panInput = Gesture.Pan()
    .onBegin(() => {
      previousInputTranslationY[index].value = inputTranslationY[index].value;
      handleShowTrashCan();
      if (inputRefs.current[index]) {
        inputRefs.current[index].focus();
      }
    })
    .onChange((event) => {
      inputTranslationY[index].value = event.translationY + previousInputTranslationY[index].value;
    })
    .onEnd(() => {
      handleHideTrashCan();
      handleRemoveTextBox(index)
    })
    .runOnJS(true);

  return (
    <GestureDetector gesture={panInput}>
      <Animated.View style={[animatedInputStyle, styles.textInput]} /* style={[!clickAwayOpen && (animatedInputStyle), styles.textInput]} style={[animatedInputStyle, styles.box]} */>
        {selectedTextboxIndex === null || (selectedTextboxIndex !== null && index === selectedTextboxIndex) ? (
          <>
            <TouchableWithoutFeedback onPress={() => [updateClickAwayOpen(), setTimeout(() => {  inputRefs.current[index].focus() }, 20), handleHideTrashCan()]}>
                <View style={[!clickAwayOpen ? {display: 'flex'} : {display: 'none'}]}>
                  <Text style={[styles.input, {minHeight: 27, paddingTop: 2}]}>{text}</Text>
              </View>
            </TouchableWithoutFeedback>
            {clickAwayOpen && ( 
              <TextInput
                value={text}
                onChangeText={(newText) => handleUpdateText(index, newText)}
                onKeyPress={(e) => {}}
                ref={(el) => (inputRefs.current[index] = el)}
                style={styles.input}
                multiline
                onContentSizeChange={event => {
                  const newHeight = Math.min(40, event.nativeEvent.contentSize.height);
                  inputHeight(newHeight);
                }}
                onFocus={() => handleOnFocus(index)}
                onBlur={() => handleOnBlur(index)}
                placeholder=""
              />
            )}
          </>
        ) : ''}
      
      </Animated.View>
    </GestureDetector>
  );
};

export default PhotoEditor;
