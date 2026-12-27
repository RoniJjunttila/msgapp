// @ts-nocheck
import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, Text, Button, Dimensions } from 'react-native';
import { Canvas, Group, Skia, skiaMatrix, Image } from '@shopify/react-native-skia';
import Animated, { useSharedValue, useAnimatedStyle, useDerivedValue, useAnimatedReaction, runOnJS, useSharedValueEffect} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LocationStickerRealTime } from './Stickers/LocationStickerRealTime';
import { CurrenTimeSticker } from './Stickers/CurrentTimeSticker';
import { HelloSticker } from './Stickers/HelloSticker';
import { ThankYouSticker } from './Stickers/ThankYouSticker';
import { ImageStickerRender } from './Stickers/ImageStickerRender';
import { Weather } from './Stickers/Weather';
import Geolocation from 'react-native-geolocation-service';
import { socket } from '../App';

/* deletestä puuttuu rotation poistaminen */

/* delete ei aina poista oikeeta indexiä?  */

export default function Home() {
  
  const COMPONENTS = {
    LOCATION: 'location',
    TIME: 'time',
    HELLO_STICKER: 'hello_sticker',
    THANKS_STICKER: 'thanks_sticker',
    WEATHER_STICKER: 'weather_sticker'
  };

  const COMPONENT_MAP = {
    [COMPONENTS.LOCATION]: LocationStickerRealTime,
    [COMPONENTS.TIME]: CurrenTimeSticker,
    [COMPONENTS.HELLO_STICKER]: ImageStickerRender,
    [COMPONENTS.THANKS_STICKER]: ImageStickerRender,
    [COMPONENTS.WEATHER_STICKER]: ImageStickerRender
  };

  const selectedComponents = [
    { type: COMPONENTS.LOCATION, x: 100, y: 100, width: 120, height: 70, }, // marginBottom: 1.82, marginRight: 0.73
    { type: COMPONENTS.TIME, x: 50, y: 50, width: 140, height: 70,  }, //marginBottom: 1.82, marginRight: 0.67
    { type: COMPONENTS.HELLO_STICKER, x: 10, y: 50, width: 150, height: 75, }, //marginBottom: 1.82, marginRight: 0.65
    { type: COMPONENTS.THANKS_STICKER, x: 50, y: 50, width: 160, height: 160,  }, // marginBottom: 1.71, marginRight: 0.63 
    { type: COMPONENTS.WEATHER_STICKER, x: 50, y: 50, width: 160, height: 80,  }, // marginBottom: 1.71, marginRight: 0.63 
  ];
  
  const numComponents = 50;
  const [selectedStickers, setSelectedStickers] = useState([]); 
  const [selectedIndex, setSelectedIndex] = useState(null); 
  const [stickerId, setStickerId] = useState([]);
  
  const translationX = Array.from({ length: numComponents }, () => useSharedValue(140));
  const containerTranslationX = Array.from({ length: numComponents }, () => useSharedValue(0));
  const translationY = Array.from({ length: numComponents }, () => useSharedValue(350));
  const containerTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));
  
  const prevTranslationX = Array.from({ length: numComponents }, () => useSharedValue(0));
  const prevTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));
  
  const scale = useSharedValue(1);

  const scales = Array.from({ length: numComponents }, () => useSharedValue(1));
  const rotations =  Array.from({ length: numComponents }, () => useSharedValue(0));

  const componentX = translationX.map((value) => useDerivedValue(() => value.value / scale.value));
  const componentY = translationY.map((value) => useDerivedValue(() => value.value / scale.value));

  const rotation = useSharedValue(0);

  const componentScale = useDerivedValue(() => scale.value);

  const [selectedComponent, setSelectedComponent] = useState([]);
  const [imageStickers, setImageStickers] = useState([]);
  const [ usedStickersRequireSaving, setUsedStickersRequireSaving ] = useState(); 

  const handleStickerImage = (image) => {
    setImageStickers((prev) => {
      const updatedImageStickers = [...prev];
      const newId = stickerId[stickerId.length -1] + 1 || 0; 
      updatedImageStickers[newId] = image; 
      return updatedImageStickers;
    });
    setUsedStickersRequireSaving();
  };

  const [weatherInfo , setWeatherInfo ] = useState();

  const stickersRequireSaving = [
    <HelloSticker key={1} handleStickerImage={handleStickerImage} />,
    <ThankYouSticker key={2} handleStickerImage={handleStickerImage} />,
    <Weather key={3} weatherInfo={weatherInfo} handleStickerImage={handleStickerImage}/>
  ];

  const addSticker = (selectedSticker, imageIndex) => {
    //selectedSticker should be index
    setSelectedStickers(prev => [...prev, selectedSticker]);
    setSelectedComponent((prev) => {
      const update = [...prev];
      update.push(selectedComponents[selectedSticker]);
      return update;
    });

    const newId = stickerId[stickerId.length -1] + 1 || 0; 
    setStickerId(prev => [...prev, newId]); 

  }

  const getCurretStickerImage = (imageIndex) => {
    console.log("image index is ", imageIndex)
    setUsedStickersRequireSaving(stickersRequireSaving[imageIndex]);
  }

  const updateCurrentSelectedIndex = (index) => {
   
    if(translationY[index].value > 550) {
      removeSticker();
    }

    if (selectedIndex === index) {
      return;
    }
    setSelectedIndex(index);
  };

  const removeSticker = () => {
    if (selectedIndex === null) {
      return;
    }

    setStickerId((prev) => {
      const update = [...prev];
      update.splice(selectedIndex, 1);
      return update;
    });

     setSelectedStickers((prev) => {
      const update = [...prev];
      update.splice(selectedIndex, 1);
      return update;
    });
  
    setSelectedComponent((prev) => {
      const update = [...prev];
      update.splice(selectedIndex, 1);
      return update;
    });

    setImageStickers((prev) => {
      const update = [...prev];
      update.splice(selectedIndex, 1); 
      return update;
    });

    if (translationX[selectedIndex] && translationY[selectedIndex]) {
      translationX[selectedIndex].value = 140; 
      translationY[selectedIndex].value = 350; 
    } 

    for(let i = selectedIndex; i < numComponents -1; i++) {
      const nextIndex = i + 1; 
      translationX[i].value = translationX[nextIndex].value;
      translationY[i].value = translationY[nextIndex].value; 
    }
  
    setSelectedIndex(null);
  };


  const getLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log(latitude, longitude)
        socket.emit("getCurrentWeather", latitude, longitude);

        socket.once("getCurrentWeatherResponse", (result) => {
          setWeatherInfo(result);
        })
      },
      (error) => {
        console.log(error.message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  useEffect(() => {
    /*  getLocation();  */
    
  }, []);

  return (
    <>
    {usedStickersRequireSaving}
      <Canvas style={styles.canvas}>
         <Group>
          {selectedComponent.map((component, index) => {
            const Component = COMPONENT_MAP[component.type];
            return (
              <StickerRenderer 
                key={index}
                Component={Component}
                componentX={componentX[index]}
                componentY={componentY[index]} 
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
      <Button title="add sticker" onPress={() => addSticker(1)}/>
      <Button title="add hello" onPress={() => [addSticker(2), getCurretStickerImage(0)]}/>
      <Button title="add thanks" onPress={() => [addSticker(3), getCurretStickerImage(1)]}/>
      <Button title="add weather" onPress={() => [addSticker(4), getCurretStickerImage(2)]}/>
      <Button title="add location" onPress={() => addSticker(0)}/>
      <Button title="remove sticker" onPress={() => removeSticker(1)}/>
      <Button title="scale up" onPress={() => scales[0].value = scales[0].value + 1}/>
      <Button title="scale down" onPress={() => scales[0].value = scales[0].value - 1}/>
      <Button title="rotation" onPress={() => rotations[0].value = rotations[0].value + 0.1}/>
      {stickerId.map((item, index) => (
        <StickerGesture 
          translationX={translationX}
          translationY={translationY}
          containerTranslationX={containerTranslationX}
          containerTranslationY={containerTranslationY}
          rotation={rotation}
          scale={scale}
          prevTranslationX={prevTranslationX}
          prevTranslationY={prevTranslationY}
          index={index}
          key={index}
          width={selectedComponents[selectedStickers[index]]?.['width'] ?? 0 }
          height={selectedComponents[selectedStickers[index]]?.['height'] ?? 0}
          handleUpdateSelectedIndex={updateCurrentSelectedIndex}
          scales={scales}
          rotations={rotations}
        /> 
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: '100%',
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    backgroundColor: 'red',
  },
  box: {
    position: "absolute",
    borderColor: 'yellow',
    borderWidth: 5,
    zIndex: 1,
    borderRadius: 20,
  },
});

const StickerRenderer = ({ Component, componentX, componentY, scale, rotation, image, translationX, translationY, type, weatherInfo}) => {

  const transform = useDerivedValue(() => {
    return [
      { translateX: translationX.value  }, 
      { translateY: translationY.value },
      { scale: scale.value}, 
   
    ]
  });

  /*   { translateX: translationX.value - (scale.value * 20) }, 
      { translateY: translationY.value - (scale.value * 10)}, */
  console.log("weatherInfo ", weatherInfo)
  return (
    <Group  origin={{ x: 60, y: 55 }} transform={transform}>
      {Component && (
        <Component
          x={componentX}
          y={componentY}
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
  rotation,
  scale,
  prevTranslationX,
  prevTranslationY,
  index,
  width,
  height,
  handleUpdateSelectedIndex,
  scales,
  rotations
}) => {
  const animatedStickerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: containerTranslationX[index].value },
      { translateY: containerTranslationY[index].value },
      { rotate: `${rotations[index].value}rad` },
      { scale: scales[index].value },
    ],
  }));
  
/*   
  const onStickerDragEnd = () => {
    handleUpdateSelectedIndex(index);  
  };

  useAnimatedReaction(
    () => {
      return [translationY[index].value];
    },
    (values, previousValues) => {
      const [currentX, currentY] = values;
      const [prevX, prevY] = previousValues || [0, 0];
  
      if (currentX === prevX && currentY === prevY) {
        runOnJS(onStickerDragEnd)();
      }
    }
  ); */

  const panGesture = Gesture.Pan()
    .onStart(() => {
      prevTranslationX[index].value = translationX[index].value;
      prevTranslationY[index].value = translationY[index].value;
    })
    .onUpdate((event) => {
      //translationX.value = prevTranslationX.value + event.translationX; // update home translate component
      translationX[index].value = prevTranslationX[index].value + event.translationX;
      translationY[index].value = prevTranslationY[index].value + event.translationY;
      containerTranslationX[index].value = prevTranslationX[index].value - 140 + event.translationX;
      containerTranslationY[index].value = prevTranslationY[index].value - 330 + event.translationY;
     // translationY.value = prevTranslationY.value + event.translationY; // update home translate component
    })
    .onEnd((event) => {
      handleUpdateSelectedIndex(index)
    })
    .runOnJS(true);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((event) => {
      scale.value = event.scale;
      scale[index].value = event.value;
    })
    .runOnJS(false);

  const rotationGesture = Gesture.Rotation()
    .onUpdate((event) => {
      rotation.value = event.rotation;
      rotations[index].value = event.value;
    })
    .runOnJS(false);

  return (
    <GestureDetector gesture={Gesture.Simultaneous(panGesture, pinchGesture, rotationGesture)}>
      <Animated.View style={[animatedStickerStyle, styles.box, {width: width, height: height, /* bottom: Dimensions.get('screen').height / 1.25, right: Dimensions.get('screen').width * 0.65, */}]} />
    </GestureDetector>
  );
};

export const StickerProps = {
  matrix: null,  
};