// @ts-nocheck
import {StyleSheet, Dimensions} from 'react-native';

const styles = StyleSheet.create({
  messageContainer: {
    width: Dimensions.get('window').width * 0.8,
    borderRadius: 6 /* alunperin 16 */,
    padding: 5,
    bottom: 5,
    overflow: 'hidden',
    marginLeft: 5,
  },
  container: {
    height: '100%',
    width: Dimensions.get("window").width * 0.945, /* width: Dimensions.get("window").width * 0.945,*/ /* tai 100% */
    borderColor: "black",
    borderTopWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    top: 1,
  },
  actionParentContainer: {
    flex: 1,
    justifyContent: 'flex-end', 
    alignItems: 'center',
  },
  actionsContainer: {
    position: "relative",
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    backgroundColor: "rgba(0,0,0,1)",
    borderRadius: 16,
    alignItems: 'center',
    bottom: 10,
    width: '100%',
  },
  icon: {
    marginHorizontal: 8,
  },
  reactionEmoji: {
    margin: 8,
    padding: 8,
    backgroundColor: 'rgba(255, 128, 132, 1)',
    elevation: 5,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 50,
  },
  emojiText: {
    color: '#FFD700',
    fontSize: 24,
  },
  errorImage: {
    height: 355.555,
    width: 200,
    left: 10,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1,
    marginBottom: -20,
    borderColor: 'rgba(258,128,132,1)',
    backgroundColor: 'black',
  },
  errorText: {
    color: 'rgba(258,128,132,1)',
    textAlign: 'center',
    top: '45%',
    right: 0,
  },
  messageInfo: {
    fontSize: 12,
    paddingLeft: 10,
    bottom: 5,
    fontWeight: 600,
  },
  messageTimestamp: {
    fontSize: 10,
    color: 'grey',
    fontWeight: 400,
  },
  messageText: {
    fontSize: 14,
    borderColor: 'rgba(258,128,132,1)',
    left: 15,
    width: Dimensions.get('window').width * 0.7,
  },

  messageTextContainer: {
    width: Dimensions.get('window').width * 0.8,
    color: 'white',
    borderLeftWidth: 0.5,
    top: 5,
    left: 2,
  },

  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageUsername: {
    marginBottom: 5,
    color: 'black',
    fontSize: 12,
    left: 10,
    fontWeight: 500
  },

  imageButtonContainer: {
    width: Dimensions.get('window').width * 0.8,
    paddingBottom: 10,
  },
  messageImageContainer: {
    flexDirection: 'column',
    bottom: 5,
    marginBottom: 20,
  },
  messageImage: {
    flexDirection: 'column',
    paddingVertical: 6,
  },
  newImageIcon: {
    marginRight: 10,
  },
  timeInfo: {
    color: 'gray',
    fontSize: 12,
    left: 10,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyContainer: {
    top: '90%',
    justifyContent: 'center',
    alignContent: 'center',
  },
  roll: {
    width: 10,
  },
  videoContainer: {
    top: 3,
    left: 10,
    height: 355.555,
    width: 200,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(258,128,132,1)',
    backgroundColor: 'red',
    overflow: 'hidden',
  },
  video: {
    height: "100%",
    width: "100%",
  },
  image: {
    height: 355.555,
    width: 200,
    borderRadius: 8,
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: 'rgba(258,128,132,1)',
    top: 3,
    left: 10,
  },
  emptyText: {
    color: 'black',
  },
  emptyTextDark: {
    color: 'white',
  },
  bottomSpacer: {
    padding: 10,
    width: 10,
    left: -5,
    top: -12,
  },
  bottomContainerCorners: {
    width: Dimensions.get("window").width * 0.945,
    height: 30,
    borderColor: 'transparent',
    marginBottom: 5,
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  repliedText: {
    fontSize: 12, 
    paddingBottom: 3 
  }
});

export default styles;
