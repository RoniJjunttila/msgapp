// @ts-nocheck
import {StyleSheet, Dimensions} from 'react-native';

const styles = StyleSheet.create({
  serverIconContainer: {
    display: 'flex',
    width: '100%',
    flex: 1,
    top: 55,
    elevation: 2,
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 15,
    width: '100%',
    top: 0,
    paddingBottom: 10,
    borderBottomWidth: 1,
    backgroundColor: 'rgba(258, 128, 132,1)',
  },
  yottaText: {
    marginBottom: 5,
    marginRight: 20,
    fontSize: 16,
    color: 'black',
    fontWeight: '700',
  },
  serverIcon: {
    marginLeft: 5,
  },
  chat: {
    flex: 1,
    zIndex: 4,
    width: '100%',
    alignItems: 'center',
  },
  iconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    
    /* borderColor: '#808080',  */
    paddingVertical: 5,
  },
  iconText: {
    position: 'absolute',
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    top: '55%',
    left: '6%',

    transform: [{translateX: -6}, {translateY: -6}],
  },
  textSmall: {
    fontSize: 14,
    color: 'grey',
    alignSelf: 'center',
  },
  textSmallNameContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minWidth: 200,
    left: 10,
  },
  checkMark: {
    alignItems: 'center',
    width: '10%',
    height: 25,
    right: 15,
    position: 'absolute',
  },
  textSmallBelow: {
    fontSize: 14,
    color: 'grey',
  },
  header: {
    position: 'relative',
    top: 50,
    marginTop: 10,
    borderBottomWidth: 0.7,
    fontSize: 18,
    fontWeight: 'bold',
  },
  textSmallName: {
    fontWeight: 'bold',
    color: 'rgba(0,0,0,0.8)',
    top: 1,
    fontSize: 14,
  },
  textSmallMessage: {
    fontSize: 12,
    bottom: 1,
  },
  sendbuttonContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    backgroundColor: '#33C4FF',
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  sendbuttonContainerLeft: {
    position: 'absolute',
    bottom: 20,
    color: 'black',
    left: 20,
    backgroundColor: '#33C4FF',
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createNewPostContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    top: 40,
    height: 60,
    borderBottomWidth: 0.5,
  },

  postCaptionTextInputContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    width: '100%',
    top: 40,
    borderBottomWidth: 0.5,
  },
  postCaptionTextInput: {
    justifyContent: 'center',
    textAlign: 'center',
    width: '90%',
    borderWidth: 0.5,
    borderRadius: 32,
    color: 'black',
    backgroundColor: 'white',
  },
  singleFriendIcon: {
    position: 'absolute',
    bottom: 4,
    left: 5,
  },
  postText: {
    left: 60,
    width: '100%',
    height: '35%',
    textAlignVertical: 'center',
    textAlign: 'left',
  },
  actionIconContainer: {
    position: 'absolute',
    top: 4,
    left: 5,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconContainerCenter: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareIcon: {
    position: 'absolute',
  },
  cameraIcon: {
    position: 'relative',
  },
});

export default styles;
