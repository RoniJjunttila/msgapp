// @ts-nocheck
import React,{ useState, useRef} from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  TextInput,
} from 'react-native-gesture-handler';
import { StyleSheet, Dimensions, View, Button, Text, TouchableWithoutFeedback } from 'react-native';
import StickerGestureHandler from './StickerGestureHandler';

/* rotate edellee hyppää noollaa kun uudelleen säätää */

/* delete */

/* Pitäskö sen olla että jos on yli X niin sit ei filter tms  */

/* multiple stickers */
/* 
const { width, height } = Dimensions.get('screen');

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
} */

export default function Home() {
/*   const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const prevTranslationX = useSharedValue(0);
  const prevTranslationY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const previousScale = useSharedValue(1);
  const pivot = useSharedValue({ x: width / 2, y: height / 2 });
  const previousPivot = useSharedValue({ x: width / 2, y: height   / 2 });
  const isPinching = useSharedValue(false); */
  const isStickerMoveActive = useSharedValue(false);
  const numComponents = 50;

  const inputTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));
  const previousInputTranslationY = Array.from({ length: numComponents }, () => useSharedValue(0));

  const [inputFields, setInputFields] = useState([{ index: 0, text: '' }, { index: 1, text: '' }]); 
  const [textInputFields, setTextInputFields] = useState([]);
  const [text, setText] = useState([]);

  const inputRefs = useRef([]);

/*   const animatedStickerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translationX.value },
      { translateY: translationY.value },
      { rotate: `${rotation.value}rad` },
      { scale: scale.value },
    ],
  }));

  const panSticker = Gesture.Pan()
    .minDistance(1)
    .onStart(() => {
      prevTranslationX.value = translationX.value;
      prevTranslationY.value = translationY.value;
      isStickerMoveActive.value = true;
    })
    .onUpdate((event) => {
      const maxTranslateX = width / 2 - 50;
      const maxTranslateY = height / 2 - 50;

      translationX.value = clamp(
        prevTranslationX.value + event.translationX,
        -maxTranslateX,
        maxTranslateX
      );
      translationY.value = clamp(
        prevTranslationY.value + event.translationY,
        -maxTranslateY,
        maxTranslateY
      );
    })
    .onEnd(() => {
      isStickerMoveActive.value = false;
    })
    .runOnJS(true);

  const pinchInput = Gesture.Pinch()
    .onBegin((event) => {
      isPinching.value = true;
      previousScale.value = scale.value;
      isStickerMoveActive.value = true;
    })
    .onUpdate((event) => {
      const newScale = clamp(previousScale.value * event.scale, 1, 10);
      scale.value = newScale;
    })
    .onEnd(() => {
      isPinching.value = false;
      previousScale.value = scale.value;
      isStickerMoveActive.value = false;
    })
    .runOnJS(true);

  const rotateInput = Gesture.Rotation()
    .onBegin((event) => {
      pivot.value = { x: event.anchorX, y: event.anchorY };
      previousPivot.value = pivot.value;
      isStickerMoveActive.value = true;
    })
    .onChange((event) => {
      if (isPinching.value) {
        rotation.value = event.rotation;
        const deltaPivotX = event.anchorX - previousPivot.value.x;
        const deltaPivotY = event.anchorY - previousPivot.value.y;
        pivot.value = {
          x: pivot.value.x + deltaPivotX,
          y: pivot.value.y + deltaPivotY
        };
      }
    })
    .onEnd(() => {
      isPinching.value = false;
      previousPivot.value = pivot.value;
      isStickerMoveActive.value = false;
    })
    .runOnJS(true);
 */
  const [selectedFilter, setSelectedFilter] = useState(0);
  let startValue;

  const panFilterChange = Gesture.Pan()
    .onBegin((event) => {
      if(!isStickerMoveActive.value) {
        console.log("asdasd")
        startValue = event.translationX
      }
    })
    .onEnd((event) => {
      if(!isStickerMoveActive.value) {
        if (event.translationX < 0) {
          setSelectedFilter(prev => (prev + 1) % 8);
        } else if (event.translationX > 0) {
          setSelectedFilter(prev => (prev - 1 + 8) % 8);
        }
      }
    })
    .runOnJS(true);

    const addTextInputField = () => {
      const newIndex = inputFields.length;
      setInputFields([...inputFields, { index: newIndex, text: '' }]);
    };
  

  return (
    <GestureHandlerRootView style={styles.container}>
   {/*    
      <GestureDetector gesture={Gesture.Simultaneous(panSticker, Gesture.Simultaneous(pinchInput, rotateInput))}>
        <Animated.View style={[animatedStickerStyle, styles.box]}></Animated.View>
      </GestureDetector>
 */}
      <StickerGestureHandler color1={'blue'}/>
      <StickerGestureHandler color1={'yellow'} boxWidth={100} onPivotUpdate={() => console.log('')} onRelease={() => console.log('')}/>

      <GestureDetector gesture={panFilterChange}>
        <Animated.View style={[styles.filterChangeContainer]}>
          <Text>{selectedFilter}</Text>
        </Animated.View>
      </GestureDetector>

      {inputFields.map((field, index) => (
        <TextInputFieldGesture
          key={index}
          index={field.index}
          inputTranslationY={inputTranslationY}
          previousInputTranslationY={previousInputTranslationY}
          text={field.text}
          inputRefs={inputRefs}
        />
      ))}
      
      <View style={styles.buttonContainer}>
        <Button title="Add Input Field" onPress={addTextInputField} />
      </View>

    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChangeContainer: {
    height: "90%",
    bottom: 50,
    backgroundColor: "red",
    position: "absolute",
    zIndex: 0,
    width: "100%",
  },
  box: {
    width: 100,
    height: 100,
    backgroundColor: '#b58df1',
    zIndex: 1,
    borderRadius: 20,
  },
});

const TextInputFieldGesture = ({
  index,
  inputTranslationY,
  previousInputTranslationY,
  text,
  inputRefs,
}) => {

  const [isFocused, setIsFocused] = useState(false);

  const animatedInputStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: inputTranslationY[index].value }],
    };
  });

  const panInput = Gesture.Pan()
    .onBegin(() => {
      previousInputTranslationY[index].value = inputTranslationY[index].value;

      if (inputRefs.current[index]) {
        inputRefs.current[index].focus();
      }
    })
    .onChange((event) => {
      inputTranslationY[index].value =
        event.translationY + previousInputTranslationY[index].value;
    })
    .runOnJS(true);

  return (
    <GestureDetector gesture={panInput}>
      <Animated.View style={[animatedInputStyle, styles.box]}>
        <TouchableWithoutFeedback onPress={() => setIsFocused(true)}>
          <View style={{ flex: 1, backgroundColor: "black" }} />
        </TouchableWithoutFeedback>
          {isFocused && (
            <TextInput
            value={text[index]}
            onChangeText={(newText) => {
            }}
            onKeyPress={(e) => {
            }}
            ref={(el) => (inputRefs.current[index] = el)}
            style={styles.input}
            multiline
            onFocus={() => {
            }}
            onBlur={() => setIsFocused(false)}
            placeholder=""
          />
        )}
      </Animated.View>
    </GestureDetector>
  );
};