import { useState } from "react";
import { canUsePhoneTilt, enablePhoneTilt } from "../lib/viewAngle";

const layers = [
  { front: "API", left: "Auth", right: "REST", color: "orange" },
  { front: "Queue", left: "Workers", right: "Redis", color: "lime" },
  { front: "Database", left: "Ledger", right: "PostgreSQL", color: "coral" },
];

const HeroScene = () => {
  const [showTiltButton, setShowTiltButton] = useState(canUsePhoneTilt);

  const handleTilt = () => {
    setShowTiltButton(false);
    enablePhoneTilt();
  };

  return (
    <div className="hero-visual">
      <div className="hero-scene" data-view-angle aria-hidden="true">
        <div className="hero-cube-stack">
          {layers.map(({ front, left, right, color }) => (
            <div className={`hero-cube hero-cube-${color}`} key={front}>
              <span className="cube-top" />
              <span className="cube-left">{left}</span>
              <span className="cube-right">{right}</span>
              <span className="cube-front">{front}</span>
            </div>
          ))}
        </div>
      </div>
      {showTiltButton && (
        <button className="hero-tilt-button" type="button" onClick={handleTilt}>
          Tilt your phone to look around
        </button>
      )}
    </div>
  );
};

export default HeroScene;
