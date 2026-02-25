import { useCallback, useEffect, useRef, useState } from "react";
import classes from "../MiniWidget/MiniWidget.module.scss";

interface MiniWidgetProps {
  blocks: string[];
}

function MiniWidget({ blocks }: MiniWidgetProps) {
  //Отвечает за открытие блоков. Нужен для управления классами opened/closed при анимации. Изначально установлен в 0, что означает, что первый блок открыт
  const [openedId, setOpenedId] = useState<number>(0);
  //Отвечает за текущий активный блок, который отображается на экране. Изначально установлен в 0, что означает, что первый блок открыт
  const [activeId, setActiveId] = useState<number>(0);
  //Отвечает за состояние автоплея. Изначально установлен в false, что означает, что автоплей выключен
  const [isAutoPlay, setIsAutoPlay] = useState(false);

  //Реф для хранения DOM-элементов блоков, чтобы управлять их классами при открытии/закрытии
  const itemsRef = useRef<HTMLDivElement[]>([]);
  //Реф для хранения таймера бездействия, который запускает автоплей после определенного времени бездействия пользователя
  const idleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  //Реф для хранения интервала автоплея, который автоматически переключает блоки через определенные промежутки времени
  const autoIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  //Реф для хранения аудио элемента, который воспроизводит звук при клике на блок. Закомментирован, так как звук не используется в текущей реализации
  // const audioRef = useRef(HTMLAudioElement | null);

  //Реф для хранения текущего активного ID, чтобы иметь доступ к нему внутри функций, которые могут быть вызваны асинхронно (например, в setInterval), и избежать проблем с замыканиями
  const activeIdRef = useRef(activeId);
  //Реф для хранения функции startAutoPlay, чтобы избежать циклической зависимости
  const startAutoPlayRef = useRef<(() => void) | undefined>(undefined);
  //Реф для отслеживания состояния автоплея без вызова setState в эффектах
  const isAutoPlayRef = useRef(false);

  //Синхронизируем ref activeIdRef с состоянием activeId, чтобы всегда иметь доступ к актуальному значению активного блока внутри асинхронных функций
  useEffect(() => {
    activeIdRef.current = activeId; //Синхронизируем ref с state
  }, [activeId]);

  //Функция для активации блока по его ID. Управляет классами блоков для анимации открытия/закрытия и обновляет состояние активного и открытого блока
  const activateBlock = useCallback(
    (id: number) => {
      const prevId = activeIdRef.current;
      itemsRef.current[prevId]?.classList.remove(classes.active);
      if (id > prevId) {
        //Открываем блоки между prevId и id
        for (let i = prevId + 1; i <= id; i++) {
          itemsRef.current[i]?.classList.remove(classes.closed);
          itemsRef.current[i]?.classList.add(classes.opened);
        }
      } else if (id < prevId) {
        if (prevId === blocks.length - 1 && id === 0) {
          //Закрываем все блоки от 0 до prevId включительно
          for (let i = 1; i <= prevId; i++) {
            itemsRef.current[i]?.classList.remove(classes.opened);
            itemsRef.current[i]?.classList.add(classes.closed);
          }
        } else {
          //Обычное закрытие между id и prevId
          for (let i = id + 1; i <= prevId; i++) {
            itemsRef.current[i]?.classList.remove(classes.opened);
            itemsRef.current[i]?.classList.add(classes.closed);
          }
        }
      }
      itemsRef.current[id]?.classList.add(classes.active);
      setOpenedId(id);
      setActiveId(id);
      activeIdRef.current = id;
    },
    [blocks.length],
  );

  //Функция для остановки автоплея, которая очищает интервал и устанавливает состояние автоплея в false
  function stopAutoPlay(): void {
    isAutoPlayRef.current = false;
    setIsAutoPlay(false);
    if (autoIntervalRef.current) {
      clearInterval(autoIntervalRef.current);
      autoIntervalRef.current = null;
    }
  }

  //Функция для запуска автоплея, которая устанавливает интервал для автоматического переключения блоков каждые 4 секунды
  const startAutoPlay = useCallback((): void => {
    isAutoPlayRef.current = true;
    setIsAutoPlay(true);
    autoIntervalRef.current = setInterval(() => {
      const currentId = activeIdRef.current;
      const nextId = currentId >= blocks.length - 1 ? 0 : currentId + 1;
      activateBlock(nextId);
    }, 4000);
  }, [blocks.length, activateBlock]);

  //Функция для сброса таймера бездействия.
  const resetIdleTimer = useCallback((): void => {
    if (idleTimeoutRef.current) {
      clearTimeout(idleTimeoutRef.current);
    }
    stopAutoPlay();
    idleTimeoutRef.current = setTimeout(() => {
      startAutoPlayRef.current?.();
    }, 4000);
  }, []);

  //Синхронизируем ref функции startAutoPlay с самой функцией, чтобы иметь доступ к актуальной версии функции внутри эффектов и колбеков
  useEffect(() => {
    startAutoPlayRef.current = startAutoPlay;
  }, [startAutoPlay]);

  //Устанавливаем первый блок как активный при монтировании компонента
  useEffect(() => {
    const firstEl = itemsRef.current[0];
    if (firstEl) {
      firstEl.classList.add(classes.active);
    }
  }, []);

  //Обрабатываем изменение видимости страницы, чтобы останавливать автоплей при скрытии вкладки и перезапускать таймер бездействия при возвращении на вкладку
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        //Останавливаем автоплей при скрытии вкладки
        stopAutoPlay();
        if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
      } else {
        //Перезапускаем таймер бездействия при возвращении на вкладку
        resetIdleTimer();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [resetIdleTimer]);

  //Запускаем таймер бездействия при монтировании компонента, чтобы автоплей начинался после 4 секунд бездействия
  useEffect(() => {
    if (idleTimeoutRef.current) {
      clearTimeout(idleTimeoutRef.current);
    }
    isAutoPlayRef.current = false;
    if (autoIntervalRef.current) {
      clearInterval(autoIntervalRef.current);
      autoIntervalRef.current = null;
    }
    idleTimeoutRef.current = setTimeout(() => {
      startAutoPlayRef.current?.();
    }, 4000);

    return () => {
      if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
      if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    };
  }, []);

  //Обрабатываем клик по блоку
  const handleClick = (e: React.MouseEvent<HTMLDivElement>, id: number) => {
    // audioRef.current.currentTime = 0;
    // audioRef.current.play();
    e.stopPropagation();
    activateBlock(id);
  };

  //Используем IntersectionObserver для отслеживания видимости виджета на экране и управления автоплеем в зависимости от этого
  useEffect(() => {
    const widgetEl = itemsRef.current[0]?.parentElement; //Родительский контейнер виджета
    if (!widgetEl) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            //Запускаем таймер бездействия при появлении виджета на экране
            resetIdleTimer();
          } else {
            //Останавливаем автоплей при исчезновении виджета с экрана
            stopAutoPlay();
            if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
          }
        });
      },
      { threshold: 0.1 }, //10% видимости достаточно, чтобы считать элемент видимым
    );
    observer.observe(widgetEl);
    return () => {
      observer.disconnect();
    };
  }, [resetIdleTimer]);

  return (
    <>
      <div className={classes.crumbs__wrapper}>
        {blocks.map((block, index) => (
          <div
            key={index}
            ref={(el) => {
              if (el) itemsRef.current[index] = el;
            }}
            className={`
              ${classes.crumbs}
            `}
            onMouseEnter={resetIdleTimer}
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

export default MiniWidget;
