// @ts-nocheck
import io from 'socket.io-client';

let socket;

export const getSocket = (url, options) => {
    if (!socket) {
      socket = io(url, options);
    }
    return socket;
  };