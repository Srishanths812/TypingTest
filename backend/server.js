import express from "express";
import http from "http";
import cors from "cors";
import { WebSocketServer } from "ws";

const app=express();
app.use(cors());
app.use(express.json());

const words =[
  "journey", "valet", "whisper", "galaxy", "india", "college", "car", "mother", "father",
  "child", "fleeting", "collosal", "monument", "skyscraper", "monkey", "spider", "manpower",
  "animal", "celestial", "planet", "people", "mongoose", "server", "onomotopia", "lamp",
  "is", "a", "anb", "the", "aggressive", "welfare", "laptop", "himalayas", "switch",
  "mermaid", "sister", "love", "marriage", "syllabus", "queue"
];

const server=http.createServer(app);
const wss=new WebSocketServer({server});
let room=[];
let sockets=[];

server.listen(8080,()=>{
    console.log("Listening at port 8080....")
});

wss.on("connection",ws=>{
  if (room.length>=2){
    ws.send(JSON.stringify({type:"RoomFull"}));
    return;
  }
  room.push(ws);
  sockets.push(ws);
  //console.log("Player Entered : ",ws)
  ws.send(JSON.stringify({type:"RoomCount",data:room.length}));
  room.forEach(client=>{
    if (client!==ws){
      client.send(JSON.stringify({type:"Player Joined"}));
  }});

  ws.on("message",msg=>{
    let d;
    try {
      d=JSON.parse(msg);
    }catch(err){
      return;
    }
    console.log(d);
    if (d.type=="gamestart"){
      let test="";
      for (let i=0;i<150;i++){
        test+=words[Math.floor(Math.random()*words.length)]+' ';
      }
      room.forEach(client=>{
        client.send(JSON.stringify({type:"StartTest",data:test}))
      });
    }

    if (d.type=="ProgressUpdate"){
      room.forEach(client=>{
        if (client!==ws)client.send(JSON.stringify({type:"OpponentProgress",data:d.data}));
      });
    }
  });

  ws.on("close",()=>{
    room=room.filter(s=>s!==ws);
    sockets=sockets.filter(s=>s!==ws);
    room.forEach(client=>client.send(JSON.stringify({type:"UpdateRoomCount",data:room.length})));
  });
});