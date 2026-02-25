import "./App.css";
import BigWidget from "./components/bigWidget/BigWidget";
import MiniWidget from "./components/miniWidget/MiniWidget";
import TempWidget from "./components/tempWidget/TempWidget";

function App() {
  const blocks = [
    "briefing.png",
    "characterDesign.png",
    "rig.png",
    "background.png",
    "storyboard.png",
    "compositing.png",
    "control.png",
  ];

  return (
    <>
      <BigWidget blocks={blocks}></BigWidget>
      <MiniWidget blocks={blocks}></MiniWidget>
      <TempWidget blocks={blocks}></TempWidget>
    </>
  );
}

export default App;
