// To keep a check on who is online and how messages are sent
// in-memory state (clients Map) and socket helper functions

import { Connection } from "pg";
import { WebSocket } from "ws";

export interface UserPayload{
    userId: number;
    email: string;
    username: string;
}

export interface ConnectedClient extends UserPayload{
    socket: WebSocket;
    isAlive: boolean;
}

export const clients = new Map<number, ConnectedClient>();

export function addClient(client: ConnectedClient){
    const existing = clients.get(client.userId);
    if(existing){
        existing.socket.close(4002, 'Connected from another location');
    }
    clients.set(client.userId, client);
}

export function removeClient(userId: number, socket: WebSocket): boolean{
    if(clients.get(userId)?.socket === socket){
        clients.delete(userId);
        return true;
    }
    return false;
}

export function getClient(userId: number): ConnectedClient | undefined{
    return clients.get(userId);
}
export function getAllClients(): Map<number, ConnectedClient>{
    return clients;

}
export function getOnlineCount(): number{
    return clients.size;
}

export function isUserOnline(userId: number): boolean{
    return clients.has(userId);
}
export function sendJson(socket: WebSocket | undefined, payload: object){
    if (socket && socket.readyState === WebSocket.OPEN){
        socket.send(JSON.stringify(payload));
    }
}

export function broadcastEvent(payload: object, excludeUserId?: number){
    const message= JSON.stringify(payload);
    clients.forEach((client, userId) => {
        if (userId !== excludeUserId && client.socket.readyState === WebSocket.OPEN){
            client.socket.send(message);
        }
    });
}