import { useRef, useState } from "react";
import classes from "../bigWidget/BigWidget.module.scss";

interface BigWidgetProps {
  blocks: string[]; 
}

function BigWidget({ blocks } : BigWidgetProps) {
  const [activeId, setActiveId] = useState<number | null>(0);
  const audioRef = useRef(HTMLAudioElement | null);
  const handleClick = (e: React.MouseEvent<HTMLDivElement>, id: number) => {
    audioRef.current.currentTime = 0;
    audioRef.current.play();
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
          ${activeId === index ? classes.active : ""}
        `}
            onClick={(e) => handleClick(e, index)}
          >
            <div className={classes.crumbs__left}>
              <img src={block} alt="Image" className={classes.crumbs__image} />
            </div>
            <div className={classes.crumbs__right}>
              <div className={classes.crumbs__header}>1. Briefing</div>
              <div className={classes.crumbs__text}>
                We dive deep into your project. We study the goals, audience,
                and visual references. As an illustration service provider, we
                create a precise mood board.
              </div>
            </div>
          </div>
        ))}
      </div>
      <audio ref={audioRef} src="/public/click.mp3" />
    </>
  );
}

export default BigWidget;
