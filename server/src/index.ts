import { Server } from "colyseus";
import { GameRoom } from "./rooms/GameRoom";

const PORT = Number(process.env.PORT) || 2567;

const gameServer = new Server();
gameServer.define("game", GameRoom);
gameServer.listen(PORT);

console.log(`🎮 Game server listening on ws://localhost:${PORT}`);
