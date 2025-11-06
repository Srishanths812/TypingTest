import { useEffect,useState} from "react";

const ws = new WebSocket("ws://localhost:8080");


function App() {
  const [socketConnected,setSocketConnected]=useState('Connected');
  const [playercount,setPlayerCount]=useState("0/2");
  const [words,setWords]=useState("");
  const [typed,setTyped]=useState("");
  const [currentIndex,setCurrentIndex]=useState(0);
  const [opponentIndex,setOpponentIndex]=useState(0);
  const [timer,setTimer]=useState(30);
  const [testStart,setTestStart]=useState(false);
  const [wpm,setWpm]=useState(0);

  useEffect(()=>{
    ws.onopen=()=>{
      setSocketConnected("Connected");
    }
    ws.onerror=()=>{
      setSocketConnected("Disconnected");
    }
    ws.onmessage=e=>{
      const d=JSON.parse(e.data);
      if (d.type==="RoomFull") return alert("Room Full");
      if (d.type==="RoomCount") setPlayerCount(`${d.data}/2`);
      if (d.type==="UpdateRoomCount") setPlayerCount(`${d.data}/2`);
      if (d.type==="Player Joined") setPlayerCount("2/2");
      if (d.type==="StartTest"){
        setWords(d.data);
        setTyped("");
        setCurrentIndex(0);
        setOpponentIndex(0);
        setTestStart(true);
        setTimer(30);
      }
      if (d.type==="OpponentProgress") setOpponentIndex(d.data);
    };
  },[]);
  useEffect(()=>{
    if (testStart){
      const interval=setInterval(()=>{
        setTimer(prev=>{
          if (prev<=1){
            clearInterval(interval);
            return 0;
          }
          return prev-1;
        });
      }, 1000);
      return()=>clearInterval(interval);
    }
  },[testStart]);
  function handleInputChange(e){
    const value=e.target.value;
    setTyped(value);
    setCurrentIndex(value.length);
    ws.send(JSON.stringify({type:"ProgressUpdate",data:value.length}));
  }
  function startTest(){
    ws.send(JSON.stringify({type:"gamestart"}));
  }
  return(
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 font-sans">
      <div className='grid grid-cols-1 gap-5 justify-items-center w-full'>
        <div className="bg-black p-8 rounded-lg shadow-xl w-full max-w-md">
          Time Left : {timer} seconds
          <progress className='w-full' value={timer} max={30}></progress>
          {timer === 0 && <h1>Your WPM: {wpm * 2}</h1>}
        </div>
        <div className="bg-black p-8 rounded-lg shadow-xl w-full max-w-md">
          <h1 className="text-3xl font-bold text-center text-white mb-6">MonkeyType</h1>
          <div className='grid grid-cols-2'>
            <h1 className="text-center text-sm mb-4 text-white">Status: <div className={socketConnected==="Connected" ? 'text-green-400' : 'text-red-400'}>{socketConnected}</div></h1>
            <h1 className="text-center text-sm mb-4 text-white">No.of Players <div>{playercount}</div></h1>
          </div>
          <div className="flex flex-wrap mb-6 h-64 overflow-y-auto border border-white rounded-md p-3 bg-blue-950">
            {words.length > 0 ?
              words.split('').map((char,i) =>{
              let className="";
              if (i===currentIndex) className="underline text-blue-400";
              else if (i<typed.length &&typed[i]===char) className="text-green-400";
              else if (i<typed.length&&typed[i]!==char) className="text-red-400";
              if (i===opponentIndex) className+=" bg-gray-500";

              return (
                <span key={i} className={`rounded ${className}`}>
                  {char===" " ? "\u00A0":char}
                </span>
              );
            })
              : <span className="text-white">Waiting for test to start...</span>}
          </div>
          <div className="flex gap-3">
            <input type="text" value={typed} onChange={handleInputChange} placeholder="Type Here..." className="flex-grow p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={!testStart || timer <= 0} />
          </div>
          {!testStart && playercount === '2/2' && (
            <button className='w-full py-2 mt-3 rounded-md text-black bg-green-400' onClick={startTest}>Start</button>
          )}
        </div>
      </div>
    </div>
  );
}
export default App;

