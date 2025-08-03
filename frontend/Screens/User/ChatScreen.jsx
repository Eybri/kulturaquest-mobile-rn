import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import ChatInterface from '../../Components/ChatInterface';
import ChatTypeSelector from '../../Components/ChatTypeSelector';
const ChatScreen = () => {
  const [chatType, setChatType] = useState('artExplanation');
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ChatTypeSelector activeType={chatType} onChangeType={setChatType} />
      <ChatInterface chatType={chatType} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default ChatScreen;