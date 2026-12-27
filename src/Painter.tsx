// @ts-nocheck
import React, {useCallback, useEffect, useState} from 'react';
import {StyleSheet, View, TouchableOpacity, Text} from 'react-native';
import {Canvas, Path, Skia, useTouchHandler, Image, useCanvasRef} from '@shopify/react-native-skia';
import Slider from '@react-native-community/slider';
import { Dimensions } from 'react-native';
import base64 from 'base64-js';

//Undo tehä
//poista kuva -> menis kamera päälle tms tässä tapauksessa vois mennä mennä vaa tyhjäksi
//Action palkki -> kato yotta, muistaakseni 4 iconia ja niiden mukaa sit tapahtuu asioita
//selectattu väri ois vähä isompi tms

const PhotoEditor = ({ imageUri }) => {
  const [paths, setPaths] = useState([]);
  const [brushMagnitude, setBrushMagnitude] = useState(2);
  const colors = ['#FF5733', '#33FF57', '#5733FF', '#FFD133', '#33C4FF'];
  const [brushcolor, setBrushcolor] = useState("black");
  const [bpaintActive, setBpaintActive] = useState(true);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  const ref = useCanvasRef();
  let backgroundImage = null;
  if (imageUri) {
    const skImageData = Skia.Data.fromBase64(imageUri);
    backgroundImage = Skia.Image.MakeImageFromEncoded(skImageData);
  }

  const onDrawingStart = useCallback(touchInfo => {
    setPaths(oldPaths => {
      const {x, y} = touchInfo;
      const newPath = Skia.Path.Make();
      newPath.moveTo(x, y);
      return [...oldPaths, newPath];
    });
  }, []);

  const onDrawingActive = useCallback(touchInfo => {
    setPaths(currentPaths => {
      const {x, y} = touchInfo;
      const currentPath = currentPaths[currentPaths.length - 1];
      if (!currentPath) return currentPaths; // Early return if currentPath is undefined
      const lastPoint = currentPath.getLastPt();
      const xMid = (lastPoint.x + x) / 2;
      const yMid = (lastPoint.y + y) / 2;

      currentPath.quadTo(lastPoint.x, lastPoint.y, xMid, yMid);
      return [...currentPaths.slice(0, -1), currentPath];
    });
  }, []);

  const touchHandler = useTouchHandler(
    {
      onStart: onDrawingStart,
      onActive: onDrawingActive,
    },
    [onDrawingStart, onDrawingActive],
  );

  const handleSliderChange = event => {};

  const handlePaiting = () => {};

  const handleColorChange = index => {
    setBrushcolor(colors[index]);
    console.log(brushcolor);
  };

  const callUndo = () => {
    //Reverse paiting
  };

  const turnToBase64 = () => {
    const image = ref.current?.makeImageSnapshot();
    console.log("image")
    if (image) {
      const bytes = image.encodeToBytes();
      const base64String = base64.fromByteArray(bytes);
      //console.log(base64String);
    }
  }

  return (
    <View style={styles.container}>
      <Canvas ref={ref} style={styles.canvas} onTouch={touchHandler}>
      {backgroundImage && (
          <Image
            x={0}
            y={0}
            width={screenWidth}
            height={screenHeight+10}
            image={backgroundImage}
            fit="cover"
          />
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
      </Canvas>
              <View style={styles.colorPalette}>
          {colors.map((color, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleColorChange(index)}
              style={[styles.button, {backgroundColor: color}]}>
              <Text style={styles.buttonText}></Text>
            </TouchableOpacity>
          ))}
          <View style={styles.sliderContainer}>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={5}
              minimumTrackTintColor="#307ecc"
              maximumTrackTintColor="#000000"
              step={1}
              value={brushMagnitude}
              onValueChange={value => setBrushMagnitude(value)}
            />
          </View>
        </View>
        <View style={styles.sendbuttonContainer}>
            <TouchableOpacity style={styles.sendbutton} onPress={() => turnToBase64()}>
              <Text>Send message</Text>
            </TouchableOpacity>
          </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    flexDirection: 'row', // Arrange child views in a row
  },
  canvas: {
    flex: 1,
    width: '100%',
  },
  colorPalette: {
    position: 'absolute',
    top: 20, // Distance from the bottom of the parent view
    left: 0,
    right: 0,
    flexDirection: 'column', // Arrange buttons in a row
    justifyContent: 'flex-start', // Center buttons horizontally
    alignItems: 'flex-end', // Center buttons vertically
  },
  button: {
    width: 25, // Adjust size as needed
    height: 25, // Adjust size as needed
    borderRadius: 25, // Half of the width/height to make it round
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5, // Adjust spacing as needed
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  sliderContainer: {
    position: 'relative', // Position the slider container absolutely within the parent view
    top: 50, // Distance from the top of the parent view
    left: 58, // Distance from the left of the parent view
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-90deg' }], // Rotate the container, affecting its children
  },
  slider: {
    width: 150, // This will be the vertical length of the slider after rotation
    height: 40, // The slider's thickness
  },
  sendbuttonContainer: {
    position: 'absolute',
    bottom: 20, // Adjust this value as needed to lift the button off the very bottom edge for better visibility and touchability
    right: 20, // Adjust according to your design preference
    backgroundColor: "#33C4FF",
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  sendbutton: {

  }
});

export default PhotoEditor;
