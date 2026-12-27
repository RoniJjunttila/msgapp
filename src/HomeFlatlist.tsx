// @ts-nocheck
import React, { useRef, useState } from 'react';
import { FlatList, Text, View, Dimensions, Button, StyleSheet } from 'react-native';

const data = [
  { key: '1', text: 'Item 1' },
  { key: '2', text: 'Item 2' },
  { key: '3', text: 'Item 3' },
  { key: '4', text: 'Item 4' },
  { key: '5', text: 'Item 5' },
];

const Home = () => {
  const flatListRef = useRef(null); // Create a reference for FlatList
  const [currentIndex, setCurrentIndex] = useState(0); // Track current index

  const windowHeight = Dimensions.get('window').height; // Get screen height

  // Function to scroll to the next item
  const goToNextPage = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < data.length) {
      flatListRef.current.scrollToIndex({ animated: true, index: nextIndex });
      setCurrentIndex(nextIndex); // Update the current index
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Button title="Next Page" onPress={goToNextPage} /> 

      <FlatList
        ref={flatListRef} // Assign reference to FlatList
        data={data}
        renderItem={({ item }) => (
          <View style={[styles.item, { height: windowHeight }]}>
            <Text style={styles.text}>{item.text}</Text>
          </View>
        )}
        keyExtractor={item => item.key}
        pagingEnabled // Enables paging for vertical scrolling
        vertical // This is the default behavior (vertical scrolling)
      />
    </View>
  );
};

const styles = StyleSheet.create({
  item: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    marginVertical: 10, // Optional margin between items
  },
  text: {
    fontSize: 24,
    color: 'black',
  },
});

export default Home;
