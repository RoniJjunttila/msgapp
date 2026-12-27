// @ts-nocheck
import {StyleSheet, Dimensions} from 'react-native';

/* 
const { theme, setTheme } = useContext(AppContext); */

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingBottom: 210,
  },
  serverIconContainer: {
    display: 'flex',
    width: '100%',
    flex: 1,
    top: 50, /*   top: 55,  alunperin*/
  },
  serverIcon: {
    marginLeft: 5,
  },
  chat: {
    flex: 1,
    /* backgroundColor: 'rgba(40,40,40,1)', */
    /*  backgroundColor: 'rgba(233,253,128,1)',  */
    /*  backgroundColor: "rgba(233,253,128,1)", */
    backgroundColor: 'black',
    width: '100%',
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageList: {
    marginTop: 50,
    paddingHorizontal: 10,

    flex: 1,
    width: '100%',
    overflow: 'hidden',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  iconWrapper: {
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  iconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderColor: '#808080',
    marginTop: 3,
    height: 60,
  },
  iconText: {
    position: 'absolute',
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    top: '47%',
    left: '6%',

    transform: [{translateX: -6}, {translateY: -6}], // Adjust the translation values as needed to center the text
  },
  textLarge: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  textSmall: {
    fontSize: 14,
    color: 'grey',
    alignSelf: 'center',
  },
  textSmallBelowContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '90%',
  },
  textSmallNameContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '90%',
    left: 10,
  },
  textSmallBelow: {
    fontSize: 12,
    bottom: 5,
    color: '#70707070',
  },
  timestampContainerLight: {
    top: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    fontSize: 12,
    color: 'black',
    paddingBottom: 7,
  },
  timestampContainerBlack: {
    top: 5,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    fontSize: 12,
    color: '#80808080',
    paddingBottom: 7,
  },
  unseenTextContainer: {
    top: 25,
    right: 0,
    width: 25,
    height: 25,
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 24,
    backgroundColor: 'rgba(254,128,132,1)',
    elevation: 5,
  },
  unseenText: {
    fontSize: 12,
    color: 'black',
  },
  textSmallName: {
    top: 2,
    fontWeight: '500',
    fontSize: 14,
  },
  newServerText: {
    flexDirection: 'row',
    justifyContent: 'space-between',

    alignItems: 'center',
    position: 'absolute',
    bottom: 0, // If you want it at the bottom edge of the BottomContainer
  },
  newServerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 15,
    width: '100%',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#808080', // Hexadecimal color value for grey
  },
  AddNewServerContainer: {
    position: 'absolute', // Use absolute positioning
    left: 0, // Align to the left edge of the screen
    right: 0, // Align to the right edge of the screen
    bottom: 140, // Align to the bottom edge of the screen
    alignItems: 'center',
  },
  addServer: {
    position: 'absolute',
    fontSize: 32,
    color: 'black',
    fontWeight: 'bold',
    top: '15%',
    left: '6%',
  },
  backButton: {
    left: 0,
    top: 80,
    padding: 10, // Add padding to increase the touchable area
    alignItems: 'flex-start',
    width: '10%', // Ensures the header takes full width
    backgroundColor: 'black',
  },
  fullScreenImageContainer: {
    zIndex: 3,
    position: 'absolute',
    backgroundColor: 'transparent',
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: "black"
  },
  fullScreenImage: {
    flex: 1,
    position: 'absolute',
    width: '102%',
    height: '103%',
  },
  chatRightDrawer: {
    position: 'absolute',
    zIndex: 8,
    width: '80%',
    height: '100%',
    right: 0,
    backgroundColor: 'white',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignContent: 'center',
  },
  searchButton: {
    height: '100%',
    width: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchTextInput: {
    flex: 1,
    marginHorizontal: 10,
    height: '100%',
    color: "black",
    borderWidth: 0,
  },
  searchContainer: {
    top: 55,
    width: '90%',
    position: 'absolute',
    height: 50,
    zIndex: 10,
    backgroundColor: 'rgba(254,128,132,1)',
    color: 'black',
    borderRadius: 30,
    borderColor: 'black',
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
});

export default styles;
