import { useRef, useState } from "react";
import classes from "../tempWidget/TempWidget.module.scss";

interface TempWidgetProps {
  blocks: string[];
}

function TempWidget({ blocks }: TempWidgetProps) {
  const [activeId, setActiveId] = useState<number | null>(0);
  // const audioRef = useRef(HTMLAudioElement | null);
  const handleClick = (e: React.MouseEvent<HTMLDivElement>, id: number) => {
    // audioRef.current.currentTime = 0;
    // audioRef.current.play();
    e.stopPropagation();
    setActiveId(id);
    console.log(id);
  };

  return (
    <>
      <div className={classes.crumbs__wrapper}>
        {blocks.map((block, index) => (
          <div
            key={index}
            className={`
          ${classes[`crumbs__${index}`]}
          ${classes.crumbs}
          ${activeId >= index ? classes.active : ""}
        `}
            onClick={(e) => handleClick(e, index)}
          >
            <img src={block} alt="Image" className={classes.crumbs__image} />
          </div>
        ))}
      </div>
      {/* <audio ref={audioRef} src="/public/click.mp3" /> */}
    </>
  );
}

export default TempWidget;
