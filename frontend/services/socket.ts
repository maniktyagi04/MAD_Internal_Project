import { io, type Socket } from "socket.io-client";
import { API_BASE_URL } from "./api";

let lobbySocket: Socket | null = null;
let activeToken: string | null = null;

export function connectLobbySocket(token: string): Socket {
  if (lobbySocket && activeToken === token) {
    if (!lobbySocket.connected) {
      lobbySocket.connect();
    }
    return lobbySocket;
  }

  lobbySocket?.disconnect();
  activeToken = token;
  lobbySocket = io(API_BASE_URL, {
    transports: ["websocket"],
    auth: { token },
    reconnectionDelay: 800,
    reconnectionDelayMax: 2000,
  });

  return lobbySocket;
}

export function getLobbySocket(): Socket | null {
  return lobbySocket;
}

export function disconnectLobbySocket() {
  lobbySocket?.disconnect();
  lobbySocket = null;
  activeToken = null;
}
