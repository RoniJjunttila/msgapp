// @ts-nocheck
import {StyleSheet, Dimensions} from 'react-native';
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    paddingTop: 10, // Optional: Add padding to ensure the content is not against the screen edge
    paddingHorizontal: 15, // Optional: Add horizontal padding
  },
  container: {
    marginTop: 50,
    flex: 1,
    position: 'absolute',
    justifyContent: 'center',
    zIndex: 10,
    alignItems: 'center',
    width: '100%',
    height: Dimensions.get('screen').height - 70,
/*     backgroundColor: 'rgba(233,253,128,1)', */
  },
  TextContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    width: Dimensions.get('window').width * 0.8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    width: '100%',
    textAlign: 'center',
    /* color: '#000', */
    marginBottom: 10,
    marginTop: 80,
  },
  separator: {
    height: 2,
    marginLeft: 15,
    /* backgroundColor: '#000', // Black separator */
    marginBottom: 20,
  },
  currentUsernameContainer: {
    width: '100%',
    marginBottom: 20,
    alignItems: 'flex-start',
    flex: 1,
  },
  currentUsernameText: {
    fontSize: 18,
    color: '#000',
    marginBottom: 5,
  },
  searchForUsers: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    bottom: 10,
  },
  input: {
    position: 'relative',
    height: 50,
    width: 250,
    color: 'black',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 25, // Rounded corners
    backgroundColor: '#F5F5F5', // Light gray background
    paddingHorizontal: 35,
    fontSize: 18,
  },

  userSearchInput: {
    position: 'relative',
    height: 50,
    width: 250,
    color: 'black',
    borderColor: 'gray',
    borderWidth: 1,
    borderTopLeftRadius: 25,
    borderBottomLeftRadius: 25,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 35,
    fontSize: 18,
  },
  button: {
    height: 50,
    backgroundColor: 'rgba(128,182,254,1)', // Teal background #008080
    elevation: 5,
    shadowColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25, // Rounded corners
    marginTop: 75,

    width: 250,
  },
  addFriendButtonButton: {
    height: 40,
    backgroundColor: 'rgba(128,182,254,1)', // Teal background #008080
    elevation: 5,
    shadowColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    width: 50,
    right: 1,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backButton: {
    left: 0,
    top: 60,
    padding: 10,
    alignItems: 'flex-start',
    width: '100%',
  },
  usersContainer: {
    marginTop: 10,
    width: '100%',
    marginBottom: 20,
    // alignItems: 'flex-start',
  },
  usersTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    width: 170,
    color: '#000', // Black text for the title
    marginBottom: 10,
    marginTop: 20,
  },
  singleUser: {
    flexDirection: 'row',
  },
  userSeparator: {
    height: 2,
    marginTop: 15,
    backgroundColor: '#000',
  },
  userContainer: {
    backgroundColor: 'rgba(260,134,138,1)',
    width: 300,
    padding: 10,
    marginRight: 'auto',
    marginLeft: 'auto',
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'center',
  },
  singleItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 50,
    padding: 10,
    borderRadius: 16,
    marginBottom: 5,
    borderBottomWidth: 0.5,
  },
  singleItemText: {
    flex: 1,
    marginRight: 5,
    fontSize: 18,
    color: '#000',
    marginBottom: 5,
  },
  scrollableContainer: {
    marginHorizontal: 50,
    position: 'absolute',
    top: 150,
  },
  KickButton: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(233,253,128,1)',
    elevation: 2,
    borderRadius: 5,
    color: '#FFF',
  },
  searchButton: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(260,134,138,1)',
    elevation: 2,
    borderTopRightRadius: 26,
    borderBottomRightRadius: 26,
    color: '#FFF',
  },
  managementButton: {
    height: 50,
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    marginTop: 25,
    width: 250,
  },
  changeServerImageButton: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    marginTop: 25,
    width: 250,
    backgroundColor: 'rgba(128,182,254,1)',
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  inviteInput: {
    position: 'relative',
    height: 50,
    top: 20,
    width: 250,
    borderColor: 'gray',

    borderWidth: 1,
    borderRadius: 25, // Rounded corners
    backgroundColor: '#F5F5F5', // Light gray background
    paddingHorizontal: 35,
    fontSize: 18,
  },
  serverManagementSelectorContainer: {
    position: 'absolute',
    top: 0,

    alignItems: 'center',
    flexDirection: 'row',
    width: Dimensions.get('window').width * 0.8,
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    bottom: 16,
  },

  suggestionsContainer: {
    maxHeight: 200,
    width: '84%',
    zIndex: 5,
    marginHorizontal: '8%',
    position: 'absolute',
    borderColor: 'white',
    elevation: 2,
    backgroundColor: 'white',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1,
    top: 50,
    flex: 1,
  },
  singleSuggestionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  suggestion: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    paddingVertical: 10,
    //  backgroundColor: 'rgba(233,253,128,1)',
   // backgroundColor: 'rgba(226,245,124,1)',
    // backgroundColor: 'rgba(221,232,124,1)',
    //  backgroundColor: "rgba(254,128,132,1)",

    //  backgroundColor: 'white',
    marginHorizontal: 25,
    
    padding: 5, // jos 15 niin rulluas ,
    borderBottomWidth: 0.7,
  },
  singleSuggestionText: {
    flex: 1,
    fontSize: 16,
    left: 10,
  },
  suggestionsContainer: {
    marginTop: 20,
    width: '100%',
  },
  userContainer: {
    padding: 10,
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  usersInServerStyle: {
    // backgroundColor: 'rgba(255, 99, 71, 1)',
    borderRadius: 10,
    padding: 10,
    width: '100%',
    alignSelf: 'center',
  },
  userTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    justifyContent: 'flex-start',
  },
  userText: {
    fontSize: 18,
    textAlign: 'left',
    left: 15,
    color: "black"
  },
  serverIcon: {
    marginRight: 10,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: 'black',
    width: '100%',
  },
  spacer: {
    height: 200,
  },
  memberItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },

  //   buttonText: {
  // color: 'white',
  // fontSize: 32,
  //},
  deleteButtonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerText: {
    fontSize: 14,
    fontWeight: 'bold',
    width: 170,
    left: 10,
    color: '#000',
    marginTop: 10,
  },
  moderateButton: {
    color: 'white',
    flexDirection: 'row',
    alignItems: 'center',
  },
  moderateButtonText: {
    color: 'black',
    fontSize: 14,
  },

  moderateButtonContainer: {
    backgroundColor: 'rgba(128,182,254,1)',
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
  },
  suggestionHeader: {
    paddingTop: 15,
    borderBottomWidth: 0.7,
    fontSize: 18,
    fontWeight: 'bold',
  },

  addFriendContainer: {
    backgroundColor: 'rgba(128,182,254,1)',
    // borderWidth: 1,
    //borderColor: 'rgba(258,128,132,1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    right: 10,
    width: 60,
    elevation: 2,
    height: 40,
  },

  addFriendButton: {
    color: 'white',
    flexDirection: 'row',
    alignItems: 'center',
  },

  createNewServerButton: {
    //  backgroundColor: '#008080',
    backgroundColor: 'rgba(128,182,254,1)',
    borderWidth: 1,
    // borderColor: 'rgba(258,128,132,1)',
    borderColor: 'rgba(128,182,254,1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    width: 60,
    elevation: 3,
    height: 40,
  },
  createNewServerTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  createNewServerText: {
    color: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignContent: 'center',
  },
  messageTextContainer: {
    width: Dimensions.get('window').width * 0.8,
    color: 'white',
    left: 2,
  },
});

export default styles;
